import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
  ReactNode,
} from 'react';
import { SECURITY_POLICY } from '../security/policy';
import { audit, AuditContext } from '../security/audit';
import {
  ConsentRecord,
  ConsentPurpose,
  loadConsent,
  saveConsent,
  revokeConsent,
  needsConsentDecision,
} from '../security/consent';
import { sanitizeText, isValidEmail } from '../security/sanitize';
import type { UserRole } from '../types';

/**
 * AUTHENTIFIZIERUNG & SITZUNGSVERWALTUNG
 * -------------------------------------------------------------
 * ⚠️ WICHTIGER HINWEIS ZUR PRODUKTIVNUTZUNG
 * Dies ist eine CLIENTSEITIGE Demo-Authentifizierung. Sie schützt die
 * Oberfläche, aber NICHT die Daten – jeder Client-Code ist manipulierbar.
 *
 * Für den Echtbetrieb zwingend erforderlich (siehe SECURITY.md):
 *  - Server-seitige Authentifizierung (OIDC/OAuth2, z. B. Keycloak in der EU)
 *  - Passwort-Hashing mit Argon2id, niemals im Frontend
 *  - httpOnly + Secure + SameSite=Strict Session-Cookies statt Storage
 *  - Autorisierung bei JEDEM API-Aufruf erneut prüfen (nicht nur im UI)
 *  - 2FA/MFA gemäß BSI-Grundschutz ORP.4
 */

export interface SessionUser {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: SessionUser | null;
  login: (email: string, password: string, role: UserRole) => Promise<{ ok: boolean; error?: string }>;
  logout: (reason?: 'manual' | 'timeout') => void;
  switchRole: (role: UserRole) => void;

  /** Brute-Force-Status */
  failedAttempts: number;
  lockedUntil: number | null;
  isLocked: boolean;

  /** Sitzung */
  secondsUntilTimeout: number | null;
  showIdleWarning: boolean;
  extendSession: () => void;

  /** Einwilligungen */
  consent: ConsentRecord;
  needsConsent: boolean;
  grantConsent: (purposes: Partial<Record<ConsentPurpose, boolean>>) => void;
  withdrawConsent: () => void;
  hasConsent: (purpose: ConsentPurpose) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const SESSION_KEY = 'zenomix.session';
const LOCKOUT_KEY = 'zenomix.lockout';

/**
 * Demo-Zugänge. In Produktion existiert so etwas NICHT im Client-Bundle.
 * Das Passwort ist absichtlich identisch und offen dokumentiert, damit klar
 * ist: das hier ist eine Attrappe, kein Geheimnis.
 */
const DEMO_PASSWORD = 'Zenomix#Demo2026';

const DEMO_USERS: Record<UserRole, { id: string; email: string; displayName: string }> = {
  Admin: { id: 'emp-1', email: 'admin@zenomix.de', displayName: 'Dr. Thomas Weber' },
  Manager: { id: 'emp-2', email: 'manager@zenomix.de', displayName: 'Sarah Becker' },
  Buchhalter: { id: 'emp-3', email: 'buchhaltung@zenomix.de', displayName: 'Elena Rostova' },
  Mitarbeiter: { id: 'emp-4', email: 'mitarbeiter@zenomix.de', displayName: 'Lukas Meyer' },
};

export const DEMO_CREDENTIALS = { password: DEMO_PASSWORD, users: DEMO_USERS };

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<SessionUser | null>(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { user: SessionUser; startedAt: number };
      // Absolute Sitzungsdauer prüfen
      if (Date.now() - parsed.startedAt > SECURITY_POLICY.absoluteSessionMs) {
        sessionStorage.removeItem(SESSION_KEY);
        return null;
      }
      return parsed.user;
    } catch {
      return null;
    }
  });

  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(() => {
    const raw = localStorage.getItem(LOCKOUT_KEY);
    const until = raw ? Number(raw) : 0;
    return until > Date.now() ? until : null;
  });

  const [consent, setConsent] = useState<ConsentRecord>(() => loadConsent());
  const [showIdleWarning, setShowIdleWarning] = useState(false);
  const [secondsUntilTimeout, setSecondsUntilTimeout] = useState<number | null>(null);

  const lastActivityRef = useRef<number>(Date.now());

  const auditCtx = useCallback(
    (): AuditContext => ({
      actorId: user?.id || 'anonymous',
      actorName: user?.displayName || 'Nicht angemeldet',
      actorRole: user?.role || '-',
      tenantId: 'comp-1',
    }),
    [user],
  );

  const logout = useCallback(
    (reason: 'manual' | 'timeout' = 'manual') => {
      audit(reason === 'timeout' ? 'auth.session_timeout' : 'auth.logout', auditCtx());
      try {
        sessionStorage.removeItem(SESSION_KEY);
      } catch {
        /* ignorieren */
      }
      setUser(null);
      setShowIdleWarning(false);
      setSecondsUntilTimeout(null);
    },
    [auditCtx],
  );

  /**
   * Inaktivitäts-Timer.
   * Ein unbeaufsichtigter Arbeitsplatz mit offener Personalakte ist eine der
   * häufigsten Ursachen für meldepflichtige Datenpannen (Art. 33 DSGVO).
   */
  useEffect(() => {
    if (!user) return;

    const markActive = () => {
      lastActivityRef.current = Date.now();
      setShowIdleWarning(false);
    };

    const events: Array<keyof WindowEventMap> = ['mousedown', 'keydown', 'touchstart', 'scroll', 'focus'];
    events.forEach((ev) => window.addEventListener(ev, markActive, { passive: true }));

    const interval = window.setInterval(() => {
      const idleFor = Date.now() - lastActivityRef.current;
      const remaining = SECURITY_POLICY.idleTimeoutMs - idleFor;

      if (remaining <= 0) {
        logout('timeout');
        return;
      }
      if (remaining <= SECURITY_POLICY.idleWarningMs) {
        setShowIdleWarning(true);
        setSecondsUntilTimeout(Math.ceil(remaining / 1000));
      } else {
        setSecondsUntilTimeout(null);
      }
    }, 1000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, markActive));
      window.clearInterval(interval);
    };
  }, [user, logout]);

  // Sperre automatisch ablaufen lassen
  useEffect(() => {
    if (!lockedUntil) return;
    const remaining = lockedUntil - Date.now();
    if (remaining <= 0) {
      setLockedUntil(null);
      setFailedAttempts(0);
      localStorage.removeItem(LOCKOUT_KEY);
      return;
    }
    const timer = window.setTimeout(() => {
      setLockedUntil(null);
      setFailedAttempts(0);
      localStorage.removeItem(LOCKOUT_KEY);
    }, remaining);
    return () => window.clearTimeout(timer);
  }, [lockedUntil]);

  const login = useCallback(
    async (emailRaw: string, password: string, role: UserRole): Promise<{ ok: boolean; error?: string }> => {
      const email = sanitizeText(emailRaw, 254).toLowerCase();

      if (lockedUntil && lockedUntil > Date.now()) {
        const mins = Math.ceil((lockedUntil - Date.now()) / 60000);
        return { ok: false, error: `Konto vorübergehend gesperrt. Bitte in ${mins} Minute(n) erneut versuchen.` };
      }

      if (!isValidEmail(email)) {
        return { ok: false, error: 'Bitte eine gültige E-Mail-Adresse eingeben.' };
      }

      // Künstliche Verzögerung: erschwert Timing-Angriffe und automatisiertes Raten
      await new Promise((r) => setTimeout(r, 400));

      const profile = DEMO_USERS[role];
      const emailMatches = email === profile.email;
      const passwordMatches = password === DEMO_PASSWORD;

      if (!emailMatches || !passwordMatches) {
        const attempts = failedAttempts + 1;
        setFailedAttempts(attempts);
        audit('auth.login_failed', { actorId: 'anonymous', actorName: email, actorRole: role, tenantId: 'comp-1' }, {
          detail: `Fehlgeschlagener Anmeldeversuch (${attempts}/${SECURITY_POLICY.maxLoginAttempts}).`,
          severity: 'warn',
        });

        if (attempts >= SECURITY_POLICY.maxLoginAttempts) {
          const until = Date.now() + SECURITY_POLICY.lockoutMs;
          setLockedUntil(until);
          localStorage.setItem(LOCKOUT_KEY, String(until));
          audit('security.violation', { actorId: 'anonymous', actorName: email, actorRole: role, tenantId: 'comp-1' }, {
            detail: 'Konto nach zu vielen Fehlversuchen gesperrt (Brute-Force-Schutz).',
            severity: 'critical',
          });
          return { ok: false, error: 'Zu viele Fehlversuche. Konto für 5 Minuten gesperrt.' };
        }

        // Bewusst generische Meldung: verrät nicht, ob die E-Mail existiert
        return {
          ok: false,
          error: `Anmeldedaten ungültig. Noch ${SECURITY_POLICY.maxLoginAttempts - attempts} Versuch(e).`,
        };
      }

      const session: SessionUser = {
        id: profile.id,
        email: profile.email,
        displayName: profile.displayName,
        role,
      };

      try {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({ user: session, startedAt: Date.now() }));
      } catch {
        /* ignorieren */
      }

      setUser(session);
      setFailedAttempts(0);
      lastActivityRef.current = Date.now();

      audit('auth.login', {
        actorId: session.id,
        actorName: session.displayName,
        actorRole: session.role,
        tenantId: 'comp-1',
      });

      return { ok: true };
    },
    [failedAttempts, lockedUntil],
  );

  const switchRole = useCallback(
    (role: UserRole) => {
      if (!user) return;
      const profile = DEMO_USERS[role];
      const next: SessionUser = { ...profile, role };
      setUser(next);
      try {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({ user: next, startedAt: Date.now() }));
      } catch {
        /* ignorieren */
      }
      audit('auth.role_switch', auditCtx(), { detail: `Rollenwechsel zu "${role}" (RBAC-Demo).` });
    },
    [user, auditCtx],
  );

  const extendSession = useCallback(() => {
    lastActivityRef.current = Date.now();
    setShowIdleWarning(false);
    setSecondsUntilTimeout(null);
  }, []);

  const grantConsent = useCallback(
    (purposes: Partial<Record<ConsentPurpose, boolean>>) => {
      const record = saveConsent(purposes);
      setConsent(record);
      const granted = Object.entries(record.purposes)
        .filter(([, v]) => v)
        .map(([k]) => k)
        .join(', ');
      audit('consent.granted', auditCtx(), { detail: `Einwilligung erteilt für: ${granted}.` });
    },
    [auditCtx],
  );

  const withdrawConsent = useCallback(() => {
    const record = revokeConsent();
    setConsent(record);
    audit('consent.revoked', auditCtx(), {
      detail: 'Einwilligung widerrufen (Art. 7 Abs. 3 DSGVO).',
      severity: 'warn',
    });
  }, [auditCtx]);

  const hasConsent = useCallback((purpose: ConsentPurpose) => consent.purposes[purpose] === true, [consent]);

  const value = useMemo<AuthContextType>(
    () => ({
      isAuthenticated: user !== null,
      user,
      login,
      logout,
      switchRole,
      failedAttempts,
      lockedUntil,
      isLocked: lockedUntil !== null && lockedUntil > Date.now(),
      secondsUntilTimeout,
      showIdleWarning,
      extendSession,
      consent,
      needsConsent: needsConsentDecision(consent),
      grantConsent,
      withdrawConsent,
      hasConsent,
    }),
    [
      user,
      login,
      logout,
      switchRole,
      failedAttempts,
      lockedUntil,
      secondsUntilTimeout,
      showIdleWarning,
      extendSession,
      consent,
      grantConsent,
      withdrawConsent,
      hasConsent,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth muss innerhalb von <AuthProvider> verwendet werden.');
  return ctx;
};
