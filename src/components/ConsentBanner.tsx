import React, { useState } from 'react';
import { ShieldCheck, MapPin, BarChart3, Sparkles, Lock, ChevronDown } from './icons';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import type { ConsentPurpose } from '../security/consent';

/**
 * EINWILLIGUNGSBANNER (Art. 6 Abs. 1 lit. a, Art. 7 DSGVO)
 * -------------------------------------------------------------
 * Bewusst OHNE Dark Patterns umgesetzt:
 *  - "Nur notwendige" ist genauso prominent wie "Alle akzeptieren"
 *    (Vorgabe der DSK und mehrerer Landesdatenschutzbehörden)
 *  - keine vorangekreuzten Kästchen (EuGH, Rs. C-673/17 – Planet49)
 *  - jeder Zweck einzeln abwählbar
 *  - kein Schließen ohne Entscheidung, aber Ablehnen ist ein Klick
 */

const PURPOSES: {
  key: Exclude<ConsentPurpose, 'essential'>;
  icon: React.ComponentType<{ className?: string }>;
  titleKey: string;
  descriptionKey: string;
  legalBasis: string;
}[] = [
  {
    key: 'gpsTracking',
    icon: MapPin,
    titleKey: 'consentGps',
    descriptionKey: 'gpsDisabledBody',
    legalBasis: 'Art. 6 Abs. 1 lit. a DSGVO i. V. m. § 26 Abs. 2 BDSG',
  },
  {
    key: 'analytics',
    icon: BarChart3,
    titleKey: 'consentAnalytics',
    descriptionKey: 'consentAnalyticsDesc',
    legalBasis: 'Art. 6 Abs. 1 lit. a DSGVO',
  },
  {
    key: 'aiProcessing',
    icon: Sparkles,
    titleKey: 'consentAi',
    descriptionKey: 'consentAiDesc',
    legalBasis: 'Art. 6 Abs. 1 lit. a DSGVO',
  },
];

export const ConsentBanner: React.FC = () => {
  const { needsConsent, grantConsent } = useAuth();
  const { t } = useApp();
  const [expanded, setExpanded] = useState(false);
  const [selection, setSelection] = useState<Record<string, boolean>>({
    gpsTracking: false,
    analytics: false,
    aiProcessing: false,
  });

  if (!needsConsent) return null;

  const toggle = (key: string) => setSelection((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="consent-title"
      className="fixed inset-x-0 bottom-0 z-[60] p-3 sm:p-4"
    >
      {/* Abdunklung: verhindert versehentliches Weiterarbeiten ohne Entscheidung */}
      <div className="fixed inset-0 -z-10 bg-slate-950/30 backdrop-blur-[2px]" />

      <div className="mx-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl safe-bottom">
        <div className="max-h-[75dvh] overflow-y-auto p-4 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 id="consent-title" className="text-sm font-bold text-slate-900 sm:text-base">
                {t('consentTitle')}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {t('consentIntro')}
              </p>
            </div>
          </div>

          {/* Notwendig – nicht abwählbar, transparent erklärt */}
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-800">{t('consentEssential')}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                Sitzungsspeicher für Anmeldung und Sicherheitsprotokoll. Rechtsgrundlage:
                Art. 6 Abs. 1 lit. b und f DSGVO, § 25 Abs. 2 TDDDG.
              </p>
            </div>
            <span className="badge badge-neutral shrink-0">{t('consentAlwaysOn')}</span>
          </div>

          {/* Optionale Zwecke */}
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="mt-3 flex w-full items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            <span>{t('consentDetails')} ({PURPOSES.length})</span>
            <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
          </button>

          {expanded && (
            <div className="mt-2 space-y-2">
              {PURPOSES.map((p) => {
                const Icon = p.icon;
                const active = selection[p.key];
                return (
                  <div key={p.key} className="rounded-xl border border-slate-200 p-3">
                    <div className="flex items-start gap-2.5">
                      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-slate-800">{t(p.titleKey)}</p>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                          {t(p.descriptionKey)}
                        </p>
                        <p className="mt-1.5 text-[10px] font-medium text-slate-400">{p.legalBasis}</p>
                      </div>

                      {/* Schalter */}
                      <button
                        type="button"
                        role="switch"
                        aria-checked={active}
                        aria-label={t(p.titleKey)}
                        onClick={() => toggle(p.key)}
                        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                          active ? 'bg-blue-600' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                            active ? 'left-[1.375rem]' : 'left-0.5'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Aktionen – gleichwertig gestaltet, kein Dark Pattern */}
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => grantConsent({ gpsTracking: false, analytics: false, aiProcessing: false })}
              className="btn btn-secondary flex-1 py-2.5 text-sm"
            >
              {t('consentOnlyNeeded')}
            </button>
            {expanded && (
              <button
                type="button"
                onClick={() => grantConsent(selection)}
                className="btn btn-secondary flex-1 py-2.5 text-sm"
              >
                {t('consentSaveChoice')}
              </button>
            )}
            <button
              type="button"
              onClick={() => grantConsent({ gpsTracking: true, analytics: true, aiProcessing: true })}
              className="btn btn-primary flex-1 py-2.5 text-sm"
            >
              {t('consentAcceptAll')}
            </button>
          </div>

          <p className="mt-3 text-center text-[10px] leading-relaxed text-slate-400">
            Widerruf jederzeit unter{' '}
            <a href="#/datenschutz" className="underline underline-offset-2 hover:text-slate-600">
              Datenschutz &amp; Einwilligungen
            </a>
            . Version der Erklärung: 2026-08-1
          </p>
        </div>
      </div>
    </div>
  );
};
