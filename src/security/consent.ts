/**
 * EINWILLIGUNGSVERWALTUNG (Art. 6 Abs. 1 lit. a, Art. 7 DSGVO)
 * -------------------------------------------------------------
 * Wichtige Punkte, die eine DSGVO-konforme Einwilligung erfüllen muss:
 *  - freiwillig, informiert, für den konkreten Zweck (keine Pauschal-Zustimmung)
 *  - "Ablehnen" muss genauso einfach sein wie "Akzeptieren" (kein Dark Pattern)
 *  - jederzeit widerrufbar, ohne Nachteil
 *  - Nachweisbar: Zeitpunkt + Version der Erklärung werden gespeichert
 *
 * Für Beschäftigte gilt zusätzlich § 26 Abs. 2 BDSG: Freiwilligkeit ist im
 * Arbeitsverhältnis besonders zu prüfen. Die GPS-Erfassung ist deshalb
 * standardmäßig AUS und rein optional (Privacy by Default, Art. 25 DSGVO).
 */

export type ConsentPurpose =
  | 'essential' // technisch notwendig – keine Einwilligung erforderlich
  | 'gpsTracking' // Standorterfassung bei der Stempeluhr
  | 'analytics' // Nutzungsstatistiken
  | 'aiProcessing'; // Verarbeitung durch KI-Assistenten

export interface ConsentRecord {
  version: string;
  decidedAt: string | null;
  purposes: Record<ConsentPurpose, boolean>;
}

/** Bei inhaltlichen Änderungen der Datenschutzerklärung hochzählen -> erneute Abfrage. */
export const CONSENT_VERSION = '2026-08-1';

const STORAGE_KEY = 'zenomix.consent';

export const DEFAULT_CONSENT: ConsentRecord = {
  version: CONSENT_VERSION,
  decidedAt: null,
  purposes: {
    essential: true, // Art. 6 Abs. 1 lit. b/f – keine Einwilligung nötig
    gpsTracking: false, // Privacy by Default
    analytics: false,
    aiProcessing: false,
  },
};

export const loadConsent = (): ConsentRecord => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CONSENT, purposes: { ...DEFAULT_CONSENT.purposes } };
    const parsed = JSON.parse(raw) as ConsentRecord;
    // Neue Version der Erklärung -> Einwilligung erneut einholen
    if (parsed.version !== CONSENT_VERSION) {
      return { ...DEFAULT_CONSENT, purposes: { ...DEFAULT_CONSENT.purposes } };
    }
    return {
      version: parsed.version,
      decidedAt: parsed.decidedAt ?? null,
      purposes: { ...DEFAULT_CONSENT.purposes, ...parsed.purposes, essential: true },
    };
  } catch {
    return { ...DEFAULT_CONSENT, purposes: { ...DEFAULT_CONSENT.purposes } };
  }
};

export const saveConsent = (purposes: Partial<Record<ConsentPurpose, boolean>>): ConsentRecord => {
  const record: ConsentRecord = {
    version: CONSENT_VERSION,
    decidedAt: new Date().toISOString(),
    purposes: { ...DEFAULT_CONSENT.purposes, ...purposes, essential: true },
  };
  try {
    // Die Einwilligung selbst darf/muss gespeichert werden (Nachweispflicht Art. 7 Abs. 1)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {
    /* Speicher blockiert – Einwilligung gilt dann nur für die Sitzung */
  }
  return record;
};

/** Widerruf nach Art. 7 Abs. 3 DSGVO – muss so einfach sein wie die Erteilung. */
export const revokeConsent = (): ConsentRecord => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignorieren */
  }
  return { ...DEFAULT_CONSENT, purposes: { ...DEFAULT_CONSENT.purposes } };
};

export const needsConsentDecision = (record: ConsentRecord): boolean => record.decidedAt === null;
