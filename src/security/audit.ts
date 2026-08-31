import { SECURITY_POLICY } from './policy';
import { sanitizeText } from './sanitize';

/**
 * PROTOKOLLIERUNG (AUDIT TRAIL)
 * -------------------------------------------------------------
 * Art. 32 Abs. 1 lit. b DSGVO verlangt, dass Zugriffe auf personenbezogene
 * Daten nachvollziehbar sind. Art. 30 DSGVO verlangt ein Verzeichnis der
 * Verarbeitungstätigkeiten.
 *
 * Hinweis für den Produktivbetrieb: Ein Client-Log ist manipulierbar.
 * Es ist hier als Nachweis-Layer und für die Demo gedacht – die
 * revisionssichere Protokollierung MUSS serverseitig (append-only,
 * z. B. PostgreSQL + Trigger) erfolgen. Siehe README.
 */

export type AuditAction =
  | 'auth.login'
  | 'auth.login_failed'
  | 'auth.logout'
  | 'auth.session_timeout'
  | 'auth.role_switch'
  | 'consent.granted'
  | 'consent.revoked'
  | 'data.view'
  | 'data.create'
  | 'data.update'
  | 'data.delete'
  | 'data.export'
  | 'gps.captured'
  | 'payroll.generated'
  | 'leave.decision'
  | 'security.violation';

export interface AuditEntry {
  id: string;
  timestamp: string; // ISO 8601
  action: AuditAction;
  /** Wer? */
  actorId: string;
  actorName: string;
  actorRole: string;
  /** Welcher Mandant? (Mandantentrennung) */
  tenantId: string;
  /** Worauf? – bewusst nur Referenzen, keine Klardaten (Datenminimierung) */
  subject?: string;
  /** Kurzbeschreibung ohne personenbezogene Details */
  detail: string;
  /** Rechtsgrundlage der Verarbeitung */
  legalBasis?: string;
  severity: 'info' | 'warn' | 'critical';
}

const STORAGE_KEY = 'zenomix.audit.v1';

let listeners: Array<(entries: AuditEntry[]) => void> = [];
let cache: AuditEntry[] | null = null;

const load = (): AuditEntry[] => {
  if (cache) return cache;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    cache = raw ? (JSON.parse(raw) as AuditEntry[]) : [];
  } catch {
    cache = [];
  }
  return cache;
};

const persist = (entries: AuditEntry[]) => {
  cache = entries;
  try {
    // sessionStorage statt localStorage: Protokoll überlebt das Schließen des
    // Browsers nicht -> weniger persistente personenbezogene Daten am Endgerät.
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    /* Speicher voll oder blockiert – Protokoll bleibt im Arbeitsspeicher */
  }
  listeners.forEach((fn) => fn(entries));
};

export interface AuditContext {
  actorId: string;
  actorName: string;
  actorRole: string;
  tenantId: string;
}

export const audit = (
  action: AuditAction,
  ctx: AuditContext,
  options: { subject?: string; detail?: string; legalBasis?: string; severity?: AuditEntry['severity'] } = {},
): void => {
  const entry: AuditEntry = {
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
    action,
    actorId: ctx.actorId,
    actorName: sanitizeText(ctx.actorName, 120),
    actorRole: ctx.actorRole,
    tenantId: ctx.tenantId,
    subject: options.subject ? sanitizeText(options.subject, 120) : undefined,
    detail: sanitizeText(options.detail || DEFAULT_DETAILS[action] || action, 300),
    legalBasis: options.legalBasis || DEFAULT_LEGAL_BASIS[action],
    severity: options.severity || (action.includes('failed') || action === 'security.violation' ? 'warn' : 'info'),
  };

  const next = [entry, ...load()].slice(0, SECURITY_POLICY.auditLogMaxEntries);
  persist(next);
};

export const getAuditLog = (): AuditEntry[] => [...load()];

export const subscribeAudit = (fn: (entries: AuditEntry[]) => void): (() => void) => {
  listeners.push(fn);
  return () => {
    listeners = listeners.filter((l) => l !== fn);
  };
};

export const clearAuditLog = (ctx: AuditContext): void => {
  persist([]);
  audit('data.delete', ctx, { detail: 'Audit-Protokoll wurde durch den Administrator geleert.', severity: 'critical' });
};

/** CSV-Export für den Datenschutzbeauftragten / Auskunftsersuchen nach Art. 15 DSGVO. */
export const exportAuditCsv = (): string => {
  const header = ['Zeitstempel', 'Aktion', 'Akteur', 'Rolle', 'Mandant', 'Betreff', 'Detail', 'Rechtsgrundlage', 'Schweregrad'];
  const rows = load().map((e) => [
    e.timestamp,
    e.action,
    e.actorName,
    e.actorRole,
    e.tenantId,
    e.subject || '',
    e.detail,
    e.legalBasis || '',
    e.severity,
  ]);
  // Formel-Injection in Excel verhindern (führendes =, +, -, @ neutralisieren)
  const cell = (v: string) => {
    const s = /^[=+\-@]/.test(v) ? `'${v}` : v;
    return `"${s.replace(/"/g, '""')}"`;
  };
  return [header, ...rows].map((r) => r.map(cell).join(';')).join('\r\n');
};

const DEFAULT_DETAILS: Partial<Record<AuditAction, string>> = {
  'auth.login': 'Erfolgreiche Anmeldung an der Plattform.',
  'auth.login_failed': 'Fehlgeschlagener Anmeldeversuch.',
  'auth.logout': 'Manuelle Abmeldung.',
  'auth.session_timeout': 'Automatische Abmeldung wegen Inaktivität.',
  'auth.role_switch': 'Rollenwechsel im RBAC-Kontext.',
  'consent.granted': 'Einwilligung erteilt.',
  'consent.revoked': 'Einwilligung widerrufen.',
  'gps.captured': 'Standortdatum zur Arbeitszeitverifikation erfasst (gerundet).',
};

const DEFAULT_LEGAL_BASIS: Partial<Record<AuditAction, string>> = {
  'auth.login': 'Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung)',
  'auth.login_failed': 'Art. 32 DSGVO (Sicherheit der Verarbeitung)',
  'auth.session_timeout': 'Art. 32 DSGVO (Sicherheit der Verarbeitung)',
  'gps.captured': 'Art. 6 Abs. 1 lit. a DSGVO i.V.m. § 26 BDSG (Einwilligung)',
  'payroll.generated': 'Art. 6 Abs. 1 lit. c DSGVO (rechtliche Verpflichtung)',
  'data.view': 'Art. 6 Abs. 1 lit. b DSGVO i.V.m. § 26 BDSG',
  'data.export': 'Art. 15 DSGVO (Auskunftsrecht)',
  'leave.decision': 'Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung)',
};
