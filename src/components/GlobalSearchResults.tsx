import React, { useMemo, useEffect, useRef } from 'react';
import { Users, FileText, CheckSquare, Compass, CornerDownLeft, SearchX } from './icons';
import { useApp } from '../context/AppContext';
import { useRouter } from '../router';
import { navRoutesForRole } from '../routes';

/**
 * GLOBALE SUCHE
 * -------------------------------------------------------------
 * Das Suchfeld in der Kopfzeile schrieb bisher nur in den Zustand –
 * ausgewertet wurde `searchQuery` an keiner einzigen Stelle. Die Suche
 * war also reine Dekoration.
 *
 * Jetzt: durchsucht Mitarbeitende, Dokumente, Aufgaben und Bereiche des
 * aktiven Mandanten. Die Ergebnisse berücksichtigen die Rolle – wer keinen
 * Zugriff auf einen Bereich hat, findet dessen Inhalte auch nicht.
 */

interface SearchHit {
  id: string;
  label: string;
  sub: string;
  group: string;
  icon: React.ComponentType<{ className?: string }>;
  route: string;
}

export const GlobalSearchResults: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { searchQuery, setSearchQuery, employees, documents, tasks, activeCompany, currentRole, t } =
    useApp();
  const { navigate } = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  const query = searchQuery.trim().toLowerCase();

  const allowedRoutes = useMemo(() => navRoutesForRole(currentRole), [currentRole]);
  const allowedIds = useMemo(() => new Set(allowedRoutes.map((r) => r.id)), [allowedRoutes]);

  const hits = useMemo<SearchHit[]>(() => {
    if (query.length < 2) return [];
    const results: SearchHit[] = [];
    const matches = (...fields: (string | undefined)[]) =>
      fields.some((f) => f?.toLowerCase().includes(query));

    if (allowedIds.has('employees')) {
      employees
        .filter((e) => e.companyId === activeCompany.id)
        .filter((e) => matches(`${e.firstName} ${e.lastName}`, e.email, e.position, e.department))
        .slice(0, 5)
        .forEach((e) =>
          results.push({
            id: `emp-${e.id}`,
            label: `${e.firstName} ${e.lastName}`,
            sub: `${e.position} · ${e.department}`,
            group: t('searchGroupEmployees'),
            icon: Users,
            route: 'employees',
          }),
        );
    }

    if (allowedIds.has('documents')) {
      documents
        .filter((d) => d.companyId === activeCompany.id)
        .filter((d) => matches(d.title, d.category, d.employeeName, d.tags.join(' ')))
        .slice(0, 4)
        .forEach((d) =>
          results.push({
            id: `doc-${d.id}`,
            label: d.title,
            sub: `${d.category}${d.employeeName ? ` · ${d.employeeName}` : ''}`,
            group: t('searchGroupDocuments'),
            icon: FileText,
            route: 'documents',
          }),
        );
    }

    if (allowedIds.has('projectsTasks')) {
      tasks
        .filter((tk) => tk.companyId === activeCompany.id)
        .filter((tk) => matches(tk.title, tk.description, tk.assigneeName, tk.projectName))
        .slice(0, 4)
        .forEach((tk) =>
          results.push({
            id: `task-${tk.id}`,
            label: tk.title,
            sub: `${tk.priority} · ${tk.assigneeName}`,
            group: t('searchGroupTasks'),
            icon: CheckSquare,
            route: 'projectsTasks',
          }),
        );
    }

    allowedRoutes
      .filter((r) => t(r.labelKey).toLowerCase().includes(query) || r.path.includes(query))
      .slice(0, 4)
      .forEach((r) =>
        results.push({
          id: `route-${r.id}`,
          label: t(r.labelKey),
          sub: r.path,
          group: t('searchGroupSections'),
          icon: Compass,
          route: r.id,
        }),
      );

    return results;
  }, [query, employees, documents, tasks, activeCompany.id, allowedIds, allowedRoutes, t]);

  // Esc schließt die Ergebnisliste
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (query.length < 2) return null;

  const open = (hit: SearchHit) => {
    navigate(hit.route);
    setSearchQuery('');
    onClose();
  };

  const grouped = hits.reduce<Record<string, SearchHit[]>>((acc, hit) => {
    (acc[hit.group] ||= []).push(hit);
    return acc;
  }, {});

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} aria-hidden="true" />
      <div
        ref={containerRef}
        role="listbox"
        aria-label={t('search')}
        className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[70dvh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-lg scrollbar-thin sm:right-auto sm:w-[26rem]"
      >
        {hits.length === 0 ? (
          <div className="flex flex-col items-center gap-2 p-6 text-center">
            <SearchX className="h-7 w-7 text-slate-300" />
            <p className="text-xs font-semibold text-slate-700">{t('searchNoResults')}</p>
            <p className="text-[11px] text-slate-500">{t('searchScopeHint')}</p>
          </div>
        ) : (
          Object.entries(grouped).map(([group, items]) => (
            <div key={group} className="mb-1 last:mb-0">
              <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {group}
              </div>
              {items.map((hit) => {
                const Icon = hit.icon;
                return (
                  <button
                    key={hit.id}
                    role="option"
                    aria-selected="false"
                    onClick={() => open(hit)}
                    className="group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-slate-100 min-w-0"
                  >
                    <span className="shrink-0 rounded-lg bg-slate-100 p-1.5 text-slate-500 group-hover:bg-white">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-slate-800">
                        {hit.label}
                      </span>
                      <span className="block truncate text-[11px] text-slate-500">{hit.sub}</span>
                    </span>
                    <CornerDownLeft className="h-3 w-3 shrink-0 text-slate-300 group-hover:text-slate-500" />
                  </button>
                );
              })}
            </div>
          ))
        )}
      </div>
    </>
  );
};
