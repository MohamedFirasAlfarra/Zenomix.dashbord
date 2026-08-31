import React, {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from 'react';
import {
  ROUTES,
  DEFAULT_ROUTE,
  RouteId,
  RouteDefinition,
  getRouteById,
  getRouteByPath,
  resolveRouteId,
} from '../routes';

/**
 * LEICHTGEWICHTIGER HASH-ROUTER (0 Abhängigkeiten)
 * -------------------------------------------------------------
 * Bewusst hash-basiert (#/mitarbeiter) statt History-API, weil das Projekt
 * als statische Seite (GitHub Pages / IONOS / nginx ohne Rewrite-Regeln)
 * ausgeliefert wird. Deep-Links wie zenomix.de/#/gehaltsabrechnung
 * funktionieren dort ohne Server-Konfiguration und ohne 404 beim Reload.
 *
 * Features: Deep-Linking, Browser Zurück/Vor, Query-Parameter,
 * Titel-Synchronisation, 404-Erkennung, Scroll-Reset.
 */

interface RouterState {
  /** Aktuell aufgelöste Route (nie undefined – Fallback = Dashboard) */
  route: RouteDefinition;
  routeId: RouteId;
  /** Roher Pfad aus der URL */
  path: string;
  /** Query-Parameter, z.B. #/mitarbeiter?id=emp-4 */
  query: URLSearchParams;
  /** true, wenn der URL-Pfad zu keiner Route passt */
  isNotFound: boolean;
  navigate: (target: RouteId | string, options?: NavigateOptions) => void;
  back: () => void;
  buildHref: (target: RouteId | string, query?: Record<string, string>) => string;
}

export interface NavigateOptions {
  /** Query-Parameter anhängen */
  query?: Record<string, string>;
  /** History-Eintrag ersetzen statt hinzufügen */
  replace?: boolean;
}

const RouterContext = createContext<RouterState | undefined>(undefined);

const readHash = (): { path: string; query: URLSearchParams } => {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [rawPath, rawQuery] = raw.split('?');
  const path = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
  return {
    path: path === '/' ? '' : path.replace(/\/+$/, '') || '',
    query: new URLSearchParams(rawQuery || ''),
  };
};

export const RouterProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [location, setLocation] = useState(() => readHash());

  useEffect(() => {
    const onHashChange = () => {
      setLocation(readHash());
      // Beim Routenwechsel nach oben scrollen (sonst behält Mobile die alte Scroll-Position)
      const scroller = document.getElementById('zenomix-scroll-container');
      if (scroller) scroller.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      else window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Leere URL -> Standardroute setzen, damit die Adresszeile immer sprechend ist
  useEffect(() => {
    if (!window.location.hash || window.location.hash === '#' || window.location.hash === '#/') {
      const def = getRouteById(DEFAULT_ROUTE);
      if (def) window.location.replace(`#${def.path}`);
    }
  }, []);

  const matched = useMemo(() => {
    if (!location.path) return { def: getRouteById(DEFAULT_ROUTE)!, notFound: false };
    const direct = getRouteByPath(location.path);
    if (direct) return { def: direct, notFound: false };
    // Zweitversuch: evtl. wurde eine ID statt eines Pfades in die URL geschrieben
    const asId = location.path.replace(/^\//, '');
    const viaId = getRouteById(asId);
    if (viaId) return { def: viaId, notFound: false };
    return { def: getRouteById(DEFAULT_ROUTE)!, notFound: true };
  }, [location.path]);

  const buildHref = useCallback((target: RouteId | string, query?: Record<string, string>) => {
    const id = resolveRouteId(target);
    const def = getRouteById(id);
    const qs = query && Object.keys(query).length ? `?${new URLSearchParams(query).toString()}` : '';
    return `#${def ? def.path : '/dashboard'}${qs}`;
  }, []);

  const navigate = useCallback(
    (target: RouteId | string, options?: NavigateOptions) => {
      const href = buildHref(target, options?.query);
      if (options?.replace) {
        window.location.replace(href);
      } else if (window.location.hash !== href) {
        window.location.hash = href.slice(1);
      } else {
        // Gleiche Route erneut angeklickt -> trotzdem nach oben scrollen
        const scroller = document.getElementById('zenomix-scroll-container');
        if (scroller) scroller.scrollTo({ top: 0 });
      }
    },
    [buildHref],
  );

  const back = useCallback(() => window.history.back(), []);

  // Dokumenttitel synchron halten (gut für Browser-Verlauf & Barrierefreiheit)
  useEffect(() => {
    const label = matched.def.id.charAt(0).toUpperCase() + matched.def.id.slice(1);
    document.title = `Zenomix · ${label}`;
  }, [matched.def]);

  const value = useMemo<RouterState>(
    () => ({
      route: matched.def,
      routeId: matched.def.id,
      path: location.path,
      query: location.query,
      isNotFound: matched.notFound,
      navigate,
      back,
      buildHref,
    }),
    [matched, location, navigate, back, buildHref],
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
};

export const useRouter = (): RouterState => {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter muss innerhalb von <RouterProvider> verwendet werden.');
  return ctx;
};

/**
 * Echter <a>-Link statt <button onClick>.
 * Vorteil: Mittelklick / "In neuem Tab öffnen" / Screenreader funktionieren korrekt.
 */
export const Link: React.FC<{
  to: RouteId | string;
  query?: Record<string, string>;
  className?: string;
  title?: string;
  id?: string;
  onNavigate?: () => void;
  children: ReactNode;
}> = ({ to, query, className, title, id, onNavigate, children }) => {
  const { buildHref, navigate } = useRouter();
  return (
    <a
      id={id}
      href={buildHref(to, query)}
      title={title}
      className={className}
      onClick={(e) => {
        // Modifier-Klicks dem Browser überlassen (neuer Tab etc.)
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        navigate(to, { query });
        onNavigate?.();
      }}
    >
      {children}
    </a>
  );
};

export { ROUTES };
