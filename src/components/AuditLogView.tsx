import React, { useEffect, useMemo, useState } from 'react';
import {
  ScrollText,
  Download,
  Search,
  Trash2,
  ShieldAlert,
  Info,
  AlertTriangle,
  Filter,
} from './icons';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import {
  AuditEntry,
  getAuditLog,
  subscribeAudit,
  exportAuditCsv,
  clearAuditLog,
} from '../security/audit';

/**
 * ZUGRIFFSPROTOKOLL
 * -------------------------------------------------------------
 * Macht die Protokollierung nach Art. 32 Abs. 1 lit. b DSGVO sichtbar
 * und exportierbar (u. a. für Auskunftsersuchen nach Art. 15 DSGVO
 * und für den betrieblichen Datenschutzbeauftragten).
 */

const SEVERITY_STYLE: Record<AuditEntry['severity'], { badge: string; icon: React.ComponentType<{ className?: string }> }> = {
  info: { badge: 'badge-neutral', icon: Info },
  warn: { badge: 'badge-pending', icon: AlertTriangle },
  critical: { badge: 'badge-danger', icon: ShieldAlert },
};

export const AuditLogView: React.FC = () => {
  const { activeCompany, t,
    fmtDate
  } = useApp();
  const { user } = useAuth();
  const [entries, setEntries] = useState<AuditEntry[]>(() => getAuditLog());
  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState<'all' | AuditEntry['severity']>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => subscribeAudit(setEntries), []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((e) => {
      const matchesSeverity = severity === 'all' || e.severity === severity;
      const matchesSearch =
        !q ||
        e.action.toLowerCase().includes(q) ||
        e.actorName.toLowerCase().includes(q) ||
        e.detail.toLowerCase().includes(q);
      return matchesSeverity && matchesSearch;
    });
  }, [entries, search, severity]);

  const stats = useMemo(
    () => ({
      total: entries.length,
      warn: entries.filter((e) => e.severity === 'warn').length,
      critical: entries.filter((e) => e.severity === 'critical').length,
    }),
    [entries],
  );

  const handleExport = () => {
    const csv = exportAuditCsv();
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zenomix-protokoll-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    clearAuditLog({
      actorId: user?.id || 'unknown',
      actorName: user?.displayName || 'unknown',
      actorRole: user?.role || '-',
      tenantId: activeCompany.id,
    });
    setConfirmClear(false);
  };

  return (
    <div className="space-y-5 view-enter">
      {/* Kopf */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span className="rounded-xl border border-blue-100 bg-blue-50 p-2 text-blue-600">
                <ScrollText className="h-5 w-5" />
              </span>
              <h1 className="fluid-title font-bold tracking-tight text-slate-900">
                {t('auditLog')}
              </h1>
            </div>
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-500">
              {t('auditSubtitle')}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            <button onClick={handleExport} className="btn btn-secondary">
              <Download className="h-3.5 w-3.5" />
              {t('csvExport')}
            </button>
            <button onClick={() => setConfirmClear(true)} className="btn btn-danger">
              <Trash2 className="h-3.5 w-3.5" />
              {t('auditClear')}
            </button>
          </div>
        </div>

        {/* Kennzahlen */}
        <div className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-3">
          {[
            { label: t('auditTotal'), value: stats.total, tone: 'text-slate-900' },
            { label: t('auditWarnings'), value: stats.warn, tone: 'text-amber-600' },
            { label: t('auditCritical'), value: stats.critical, tone: 'text-rose-600' },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className={`text-lg font-bold tabular-nums sm:text-2xl ${s.tone}`}>{s.value}</p>
              <p className="mt-0.5 text-[10px] font-medium leading-tight text-slate-500 sm:text-[11px]">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Filter */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('auditSearch')}
            className="field-input pl-9"
          />
        </div>
        <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1">
          <Filter className="ml-1.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
          {(['all', 'info', 'warn', 'critical'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSeverity(s)}
              className={`compact-touch rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                severity === s ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {s === 'all' ? t('auditAll') : s === 'info' ? t('auditInfo') : s === 'warn' ? t('auditWarnings') : t('auditCritical')}
            </button>
          ))}
        </div>
      </div>

      {/* Einträge */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <ScrollText className="mx-auto h-9 w-9 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">{t('auditEmpty')}</p>
          <p className="mt-1 text-xs text-slate-500">
            Einträge entstehen bei Anmeldungen, Datenzugriffen und Einwilligungsänderungen.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((e) => {
            const style = SEVERITY_STYLE[e.severity];
            const Icon = style.icon;
            return (
              <div
                key={e.id}
                className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs transition-colors hover:border-slate-300 sm:p-4"
              >
                <div className="flex flex-wrap items-start gap-2.5">
                  <span
                    className={`mt-0.5 shrink-0 rounded-lg p-1.5 ${
                      e.severity === 'critical'
                        ? 'bg-rose-50 text-rose-600'
                        : e.severity === 'warn'
                        ? 'bg-amber-50 text-amber-600'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                        {e.action}
                      </code>
                      <span className={`badge ${style.badge}`}>{e.severity}</span>
                    </div>

                    <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{e.detail}</p>

                    {e.legalBasis && (
                      <p className="mt-1 text-[10px] text-slate-400">{e.legalBasis}</p>
                    )}

                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500">
                      <span className="font-medium text-slate-600">{e.actorName}</span>
                      <span>{t('role_')}: {e.actorRole}</span>
                      <span>{t('tenantLabel')}: {e.tenantId}</span>
                      <time dateTime={e.timestamp} className="font-mono">
                        {fmtDate(e.timestamp, true)}
                      </time>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bestätigungsdialog */}
      {confirmClear && (
        <div className="modal-backdrop" onClick={() => setConfirmClear(false)}>
          <div className="modal-panel modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start gap-3">
              <span className="rounded-xl bg-rose-50 p-2 text-rose-600">
                <ShieldAlert className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Protokoll wirklich leeren?</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Das Löschen von Sicherheitsprotokollen sollte im Produktivbetrieb nur nach
                  Ablauf der Aufbewahrungsfrist und dokumentiert erfolgen. Der Löschvorgang
                  selbst wird protokolliert.
                </p>
              </div>
            </div>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <button onClick={() => setConfirmClear(false)} className="btn btn-secondary flex-1">
                Abbrechen
              </button>
              <button onClick={handleClear} className="btn btn-danger flex-1">
                Endgültig leeren
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
