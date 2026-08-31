import React from 'react';
import { AlertTriangle, RotateCcw, X, WifiOff } from './icons';
import { useApp } from '../context/AppContext';

/**
 * LADE- UND FEHLERANZEIGEN
 * =============================================================
 * Solange die Daten aus dem Arbeitsspeicher kommen, sind diese
 * Zustände praktisch nie sichtbar. Sie werden trotzdem jetzt gebaut:
 * sobald ein Backend dahinter liegt, schlagen Anfragen fehl, und eine
 * leere Tabelle ohne Hinweis ist bei Personaldaten die gefährlichste
 * aller Fehlanzeigen – sie sieht aus wie "keine Daten vorhanden".
 */

/**
 * Ganzseitiger 3D-Ladebildschirm.
 * Wird beim ersten Laden (kein activeCompany) und bei Backend-Anfragen
 * (isLoading) angezeigt. CSS-Animationen liegen in index.css unter
 * dem Abschnitt "ZENOMIX 3D-LOADER".
 */
export const LoadingSkeleton: React.FC = () => (
  <div
    className="znx-loader-overlay"
    role="status"
    aria-busy="true"
    aria-label="Wird geladen"
  >
    <span className="sr-only">Wird geladen…</span>

    {/* Wanderndes Hintergrundgitter */}
    <div className="znx-mesh" aria-hidden="true" />

    <div className="znx-loader-center">
      {/* 3D-Bühne mit Gyroskopringe und Partikeln */}
      <div className="znx-loader-stage" aria-hidden="true">
        {/* Umgebungslicht-Halo */}
        <div className="znx-glow-ring" />

        {/* Drei Ringe auf je einer anderen Rotationsachse */}
        <div className="znx-ring znx-ring-1" />
        <div className="znx-ring znx-ring-2" />
        <div className="znx-ring znx-ring-3" />

        {/* Vier umlaufende Leuchtpartikel */}
        <div className="znx-particle znx-p1" />
        <div className="znx-particle znx-p2" />
        <div className="znx-particle znx-p3" />
        <div className="znx-particle znx-p4" />

        {/* Bildmarke – schwebend im Mittelpunkt */}
        <div className="znx-logo-wrap">
          <img
            src="/brand/logo-mark.png"
            className="znx-logo-img"
            /* Rein dekorativ – die sr-only-Beschriftung des Containers
               beschreibt den Zustand bereits ausreichend. */
            alt=""
          />
        </div>
      </div>

      {/* Markenname mit animierten Auslassungspunkten */}
      <p className="znx-loader-text">
        Zenomix
        <span className="znx-dots">
          <span>.</span>
          <span>.</span>
          <span>.</span>
        </span>
      </p>

      {/* Wandernder Fortschrittsbalken */}
      <div className="znx-progress-track" aria-hidden="true">
        <div className="znx-progress-bar" />
      </div>
    </div>
  </div>
);

/** Ganzseitiger Fehler: die Bestände konnten nicht geladen werden. */
export const LoadErrorPanel: React.FC = () => {
  const { loadError, retryLoad, t } = useApp();
  if (!loadError) return null;

  return (
    <div className="flex min-h-[50vh] items-center justify-center" role="alert">
      <div className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-xs sm:p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <WifiOff className="h-6 w-6" />
        </div>

        <h2 className="text-base font-bold text-slate-900">{t('loadErrorTitle')}</h2>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">{t('loadErrorBody')}</p>

        <details className="mt-4 text-left">
          <summary className="cursor-pointer text-[11px] font-semibold text-slate-500 hover:text-slate-700">
            {t('errorDetails')}
          </summary>
          <pre className="mt-2 max-h-28 overflow-auto rounded-lg bg-slate-50 p-3 text-[10px] leading-relaxed text-slate-600">
            {loadError}
          </pre>
        </details>

        <button onClick={retryLoad} className="btn btn-primary mt-5 w-full">
          <RotateCcw className="h-3.5 w-3.5" />
          {t('errorRetry')}
        </button>
      </div>
    </div>
  );
};

/**
 * Schmaler Hinweis für fehlgeschlagene Schreibvorgänge.
 * Bewusst nicht blockierend: der übrige Bestand ist weiterhin nutzbar,
 * nur die eine Aktion ist nicht durchgegangen.
 */
export const ActionErrorToast: React.FC = () => {
  const { actionError, clearActionError, t } = useApp();
  if (!actionError) return null;

  return (
    <div
      role="alert"
      className="fixed inset-x-0 bottom-0 z-[65] p-3 sm:bottom-4 sm:left-auto sm:right-4 sm:max-w-sm sm:p-0"
    >
      <div className="flex items-start gap-2.5 rounded-2xl border border-rose-300 bg-white p-3.5 shadow-lg safe-bottom">
        <span className="mt-0.5 shrink-0 rounded-lg bg-rose-50 p-1.5 text-rose-600">
          <AlertTriangle className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-slate-900">{t('actionErrorTitle')}</p>
          <p className="mt-0.5 break-words text-[11px] leading-relaxed text-slate-600">
            {actionError}
          </p>
        </div>
        <button
          onClick={clearActionError}
          className="compact-touch shrink-0 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          aria-label={t('close')}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
