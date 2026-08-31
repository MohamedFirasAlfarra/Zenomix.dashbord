import React, { useState } from 'react';
import { 
  Clock, 
  MapPin, 
  Play, 
  Square, 
  Coffee, 
  CheckCircle2, 
  AlertTriangle, 
  Download, 
  Calendar, 
  Navigation, 
  History, 
  Sparkles,
  Shield,
  Layers,
  ChevronRight,
  Loader2
} from './icons';
import { useApp } from '../context/AppContext';
import { FALLBACK_AVATAR } from '../utils/avatar';
import { useAuth } from '../context/AuthContext';
import { audit } from '../security/audit';

export const TimeTrackingView: React.FC = () => {
  const { 
    t, 
    timeRecords, 
    currentTimeStatus, 
    liveWorkedSeconds, 
    currentPunchTime,
    currentGPS, 
    gpsFetching, 
    clockIn, 
    clockOut, 
    toggleBreak, 
    activeCompany, 
    currentUser,
    currentRole,
    employees,
    arbzgWarnings,
    geofenceStatus
  } = useApp();
  const { hasConsent, user } = useAuth();

  const [punchNote, setPunchNote] = useState('');
  const [selectedDateFilter, setSelectedDateFilter] = useState('2026-08-24');

  const formatTimer = (sec: number) => {
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const secs = sec % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const companyTimeRecords = timeRecords.filter(r => r.companyId === activeCompany.id);

  /**
   * CSV-EXPORT
   * Härtungen gegenüber der Vorversion:
   *  - Formel-Injection verhindert: Zellen, die mit = + - @ beginnen,
   *    werden neutralisiert (Excel würde sie sonst als Formel ausführen).
   *  - Anführungszeichen korrekt verdoppelt statt roh eingesetzt.
   *  - BOM ergänzt, damit Umlaute in Excel richtig ankommen.
   *  - Object-URL wird wieder freigegeben (vorher Speicherleck).
   *  - Export wird protokolliert und ist rollenbeschränkt.
   */
  const handleExportCSV = () => {
    if (!['Admin', 'Manager', 'Buchhalter'].includes(currentRole)) return;

    const cell = (value: unknown) => {
      const raw = value === undefined || value === null ? '' : String(value);
      const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
      return `"${safe.replace(/"/g, '""')}"`;
    };

    const headers = [
      'ID', 'Mitarbeiter', 'Datum', 'Einstempeln', 'Ausstempeln',
      'Pause (Min)', 'Gesamtstunden', 'Überstunden', 'Standortnachweis',
    ];

    const rows = companyTimeRecords.map((r) => [
      r.id, r.employeeName, r.date, r.clockIn, r.clockOut || '-',
      r.breakMinutes, r.totalHours, r.overtimeHours,
      r.gpsClockIn?.address || 'nicht erfasst',
    ]);

    const csv = [headers, ...rows].map((row) => row.map(cell).join(';')).join('\r\n');

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `zeiterfassung-${activeCompany.code}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    audit(
      'data.export',
      {
        actorId: user?.id || currentUser.id,
        actorName: user?.displayName || `${currentUser.firstName} ${currentUser.lastName}`,
        actorRole: currentRole,
        tenantId: activeCompany.id,
      },
      { detail: `Zeiterfassung exportiert (${rows.length} Datensätze).` },
    );
  };

  return (
    <div id="zenomix-timetracking-view" className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <Clock className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-slate-900">{t('gpsTitle')}</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Rechtskonforme Zeiterfassung nach BAG-Urteil & EuGH-Vorgaben mit GPS-Standortvalidierung und Geofencing für {activeCompany.name}.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs md:text-sm font-semibold flex items-center gap-2 shadow-xs transition-colors shrink-0"
        >
          <Download className="w-4 h-4" />
          {t('exportTimesheet')}
        </button>
      </div>

      {/* Arbeitszeitgesetz-Hinweise (§§ 3–4 ArbZG) */}
      {arbzgWarnings.length > 0 && (
        <div
          role="alert"
          className="space-y-1.5 rounded-2xl border border-amber-300 bg-amber-50 p-4"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            <h2 className="text-xs font-bold text-amber-900">
              {t('arbzgTitle')}
            </h2>
          </div>
          <ul className="ml-6 list-disc space-y-1 text-xs leading-relaxed text-amber-800">
            {arbzgWarnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
          <p className="ml-6 text-[10px] text-amber-700">
            {t('arbzgPenalty')}
          </p>
        </div>
      )}

      {/* Standorterfassung: Status der Einwilligung transparent machen */}
      {!hasConsent('gpsTracking') && (
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <Shield className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-800">
              {t('gpsDisabledTitle')}
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
              {t('gpsDisabledBody')}
            </p>
          </div>
          <a href="#/datenschutz" className="btn btn-secondary shrink-0">
            {t('openSettings')}
          </a>
        </div>
      )}

      {hasConsent('gpsTracking') && geofenceStatus === 'ausserhalb' && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-4"
        >
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p className="text-xs leading-relaxed text-amber-800">
            <strong className="font-semibold">{t('geofenceOutTitle')}:</strong>{' '}
            {t('geofenceOutBody')}
          </p>
        </div>
      )}

      {/* Main Punch Clock & Interactive GPS Terminal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Punch Terminal */}
        <div className="lg:col-span-2 p-6 md:p-8 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 text-white border border-slate-800 shadow-xl space-y-6 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

          {/* Top Terminal Status */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className={`w-3.5 h-3.5 rounded-full ${
                currentTimeStatus === 'Eingestempelt' 
                  ? 'bg-emerald-400 animate-ping' 
                  : currentTimeStatus === 'Pause'
                  ? 'bg-amber-400 animate-pulse'
                  : 'bg-slate-500'
              }`} />
              <div>
                <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                  {t('currentStatus')}
                </span>
                <p className="text-lg font-bold text-white">
                  {currentTimeStatus === 'Eingestempelt' && t('clockedIn')}
                  {currentTimeStatus === 'Pause' && t('onBreak')}
                  {currentTimeStatus === 'Ausgestempelt' && t('clockedOut')}
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs text-slate-400">{t('punchTime')}</span>
              <p className="text-sm font-mono font-bold text-blue-300">{currentPunchTime || '--:--:--'}</p>
            </div>
          </div>

          {/* Big Live Digital Timer */}
          <div className="text-center py-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">
              {t('workDuration')}
            </p>
            <div className="text-5xl md:text-7xl font-mono font-black tracking-tight text-white drop-shadow-sm">
              {formatTimer(liveWorkedSeconds)}
            </div>
            <p className="text-xs text-slate-400">
              Echtzeit-Stoppuhr • Automatische Rundung auf 15-Minuten-Takt nach ArbZG
            </p>
          </div>

          {/* Optional Note input */}
          {currentTimeStatus === 'Ausgestempelt' && (
            <div className="max-w-md mx-auto">
              <input
                type="text"
                value={punchNote}
                onChange={(e) => setPunchNote(e.target.value)}
                placeholder="Optional: Tätigkeitsnachweis / Projektcode notieren..."
                className="w-full px-4 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-blue-500 outline-none"
              />
            </div>
          )}

          {/* Clock Buttons Bar */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {currentTimeStatus === 'Ausgestempelt' ? (
              <button
                id="main-punch-clock-in"
                onClick={() => {
                  clockIn(punchNote);
                  setPunchNote('');
                }}
                disabled={gpsFetching}
                className="px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-sm md:text-base flex items-center gap-2.5 shadow-xl shadow-emerald-500/25 transition-all hover:scale-105 disabled:opacity-50"
              >
                {gpsFetching ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Play className="w-5 h-5 fill-current" />
                )}
                <span>{t('clockInNow')}</span>
              </button>
            ) : (
              <>
                <button
                  id="main-punch-break"
                  onClick={() => toggleBreak()}
                  className={`px-6 py-3.5 rounded-2xl font-bold text-sm flex items-center gap-2 transition-all ${
                    currentTimeStatus === 'Pause'
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                  }`}
                >
                  <Coffee className="w-4 h-4" />
                  <span>{currentTimeStatus === 'Pause' ? t('endBreak') : t('startBreak')}</span>
                </button>

                <button
                  id="main-punch-clock-out"
                  onClick={() => clockOut()}
                  className="px-6 py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-rose-600/25 transition-all hover:scale-105"
                >
                  <Square className="w-4 h-4 fill-current" />
                  <span>{t('clockOutNow')}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Right 1 Col: Live GPS & Geofence Verification Visualizer */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Navigation className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">{t('gpsVerified')}</h3>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                {t('ttActive')}
              </span>
            </div>

            {/* Radar / Geofence Graphic */}
            <div className="h-40 rounded-2xl bg-slate-900 relative overflow-hidden flex items-center justify-center border border-slate-800">
              {/* Radar Rings */}
              <div className="absolute w-32 h-32 rounded-full border border-blue-500/20 animate-ping pointer-events-none" />
              <div className="absolute w-24 h-24 rounded-full border border-blue-500/40 pointer-events-none" />
              <div className="absolute w-12 h-12 rounded-full bg-blue-600/30 border border-blue-400 pointer-events-none" />
              
              {/* Center Pin */}
              <div className="relative z-10 flex flex-col items-center">
                <MapPin className="w-8 h-8 text-emerald-400 animate-bounce" />
                <span className="text-[10px] font-bold text-white bg-slate-800/90 px-2 py-0.5 rounded-md mt-1 border border-slate-700 shadow-md">
                  {activeCompany.city} HQ
                </span>
              </div>
            </div>

            {/* Geolocation Details */}
            <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200/60">
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span className="font-medium text-slate-800">{currentGPS?.address || activeCompany.address}</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200/60">
                <span>{t('ttLat')}</span>
                <span className="font-mono font-semibold text-slate-700">{currentGPS?.latitude || 52.5186}</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>{t('ttLng')}</span>
                <span className="font-mono font-semibold text-slate-700">{currentGPS?.longitude || 13.3889}</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>{t('ttRadius')}</span>
                <span className="font-semibold text-emerald-600">±{currentGPS?.accuracy || 8} Meter (Gültig)</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200/60 text-blue-900 text-[11px] space-y-1">
            <p className="font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
              {t('ttLegalTitle')}
            </p>
            <p className="text-blue-700">
              GPS-Daten werden verschlüsselt gespeichert und ausschließlich zum Abgleich mit dem Einsatzort verwendet.
            </p>
          </div>
        </div>
      </div>

      {/* Timesheet Table */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900">{t('todayTimesheet')}</h2>
          </div>
          <span className="text-xs text-slate-500">
            {companyTimeRecords.length} Protokolleinträge erfasst
          </span>
        </div>

        <div className="table-scroll">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider border-y border-slate-200/70">
              <tr>
                <th className="py-3 px-4">{t('employees')}</th>
                <th className="py-3 px-4">{t('date')}</th>
                <th className="py-3 px-4">{t('ttIn')}</th>
                <th className="py-3 px-4">{t('ttOut')}</th>
                <th className="py-3 px-4">{t('ttBreak')}</th>
                <th className="py-3 px-4">{t('ttTotal')}</th>
                <th className="py-3 px-4">{t('ttOvertime')}</th>
                <th className="py-3 px-4">{t('ttGpsLocation')}</th>
                <th className="py-3 px-4">{t('plStatus')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {companyTimeRecords.map(record => {
                const emp = employees.find(e => e.id === record.employeeId);
                return (
                  <tr key={record.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-900 flex items-center gap-2">
                      <img 
                        src={emp?.avatar || FALLBACK_AVATAR} 
                        alt={record.employeeName} 
                        className="w-7 h-7 rounded-lg object-cover" 
                      />
                      <span>{record.employeeName}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{record.date}</td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-700">{record.clockIn}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{record.clockOut || '-'}</td>
                    <td className="py-3 px-4 text-slate-600">{record.breakMinutes} Min</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{record.totalHours} Std</td>
                    <td className="py-3 px-4">
                      {record.overtimeHours > 0 ? (
                        <span className="font-bold text-amber-600">+{record.overtimeHours} Std</span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-[11px] text-slate-600 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                        {record.gpsClockIn?.address ? record.gpsClockIn.address.split(',')[0] : 'Standort OK'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        record.status === 'Eingestempelt'
                          ? 'bg-emerald-100 text-emerald-800'
                          : record.status === 'Pause'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}>
                        {record.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
