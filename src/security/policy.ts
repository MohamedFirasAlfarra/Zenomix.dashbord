/**
 * SICHERHEITS- UND DATENSCHUTZRICHTLINIE
 * -------------------------------------------------------------
 * Zentral konfigurierte Werte nach deutschem/EU-Recht:
 *
 *  - DSGVO Art. 5   Datenminimierung, Speicherbegrenzung
 *  - DSGVO Art. 6/7 Rechtsgrundlage & Einwilligung (GPS-Ortung)
 *  - DSGVO Art. 25  Datenschutz durch Technikgestaltung (privacy by default)
 *  - DSGVO Art. 30  Verzeichnis von Verarbeitungstätigkeiten
 *  - DSGVO Art. 32  Zugriffskontrolle, Protokollierung, Verschlüsselung
 *  - BDSG  § 26     Datenverarbeitung im Beschäftigungsverhältnis
 *  - BetrVG § 87    Mitbestimmung des Betriebsrats bei technischer Überwachung
 *  - ArbZG § 3/4/5  Höchstarbeitszeit, Pausen, Ruhezeit
 *  - DDG   § 5      Impressumspflicht (ehem. TMG)
 *  - GoBD           Aufbewahrungsfristen für Lohnunterlagen
 */

export const SECURITY_POLICY = {
  /** Automatische Abmeldung nach Inaktivität (Art. 32 DSGVO – Zugriffsschutz am Arbeitsplatz) */
  idleTimeoutMs: 15 * 60 * 1000, // 15 Minuten
  /** Vorwarnung, bevor die Sitzung endet */
  idleWarningMs: 2 * 60 * 1000, // 2 Minuten vorher
  /** Absolute Sitzungsdauer, unabhängig von Aktivität */
  absoluteSessionMs: 8 * 60 * 60 * 1000, // 8 Stunden (eine Arbeitsschicht)

  /** Brute-Force-Schutz */
  maxLoginAttempts: 5,
  lockoutMs: 5 * 60 * 1000, // 5 Minuten Sperre

  /** Mindestanforderungen an Passwörter (BSI TR-02102 / Orientierung an NIST SP 800-63B) */
  password: {
    minLength: 12,
    requireUpper: true,
    requireLower: true,
    requireDigit: true,
    requireSymbol: true,
  },

  /** Aufbewahrungsfristen */
  retention: {
    /** Zeiterfassung: 2 Jahre (§ 16 Abs. 2 ArbZG) */
    timeRecordsMonths: 24,
    /** Lohnunterlagen: 6 Jahre (§ 257 HGB / GoBD) */
    payrollMonths: 72,
    /** Bewerberdaten: 6 Monate (AGG-Klagefrist + Puffer) */
    applicantMonths: 6,
    /** Audit-Protokoll: 12 Monate */
    auditLogMonths: 12,
  },

  /** Maximale Einträge im clientseitigen Protokoll (Speicherbegrenzung, Art. 5 DSGVO) */
  auditLogMaxEntries: 500,

  /** GPS-Genauigkeit bewusst gerundet -> Datenminimierung (keine metergenaue Bewegungsprofile) */
  gpsPrecisionDecimals: 3, // ~110 m Raster statt ~1 m
  /** Geofence-Radius in Metern */
  geofenceRadiusMeters: 300,
} as const;

/** Arbeitszeitgesetz-Grenzwerte für die Validierung der Zeiterfassung */
export const ARBZG = {
  /** § 3 ArbZG: werktäglich max. 8 h, ausnahmsweise 10 h */
  maxDailyHoursRegular: 8,
  maxDailyHoursAbsolute: 10,
  /** § 4 ArbZG: > 6 h Arbeit -> mind. 30 min Pause; > 9 h -> mind. 45 min */
  breakThreshold1Hours: 6,
  breakMinutes1: 30,
  breakThreshold2Hours: 9,
  breakMinutes2: 45,
  /** § 5 ArbZG: mind. 11 h ununterbrochene Ruhezeit */
  minRestHours: 11,
  /** § 3 ArbZG: max. 48 h/Woche im Durchschnitt */
  maxWeeklyHours: 48,
} as const;

/**
 * Beitragsbemessungsgrenzen (BBG) – monatlich, West.
 * Ohne diese Deckelung berechnet jede Lohnabrechnung für Gutverdiener zu hohe
 * Sozialabgaben. Das war ein echter Rechenfehler im ursprünglichen Code.
 */
export const SV_BBG_MONTHLY = {
  /** Kranken- & Pflegeversicherung */
  kvPv: 5512.5,
  /** Renten- & Arbeitslosenversicherung */
  rvAlv: 8050,
} as const;

/** Beitragssätze Arbeitnehmeranteil */
export const SV_RATES = {
  kvBase: 0.073, // 7,3 % AN-Anteil
  kvZusatz: 0.0085, // durchschn. Zusatzbeitrag, hälftig getragen
  rv: 0.093, // 9,3 %
  alv: 0.013, // 1,3 %
  pv: 0.018, // 1,8 % AN-Anteil (Grundsatz)
  pvChildlessSurcharge: 0.006, // § 55 SGB XI Zuschlag für Kinderlose ab 23
  soli: 0.055, // 5,5 % auf die Lohnsteuer
  /** Freigrenze Solidaritätszuschlag (jährliche Lohnsteuer), monatlich umgerechnet */
  soliFreigrenzeMonthlyTax: 1530,
} as const;

/**
 * Content-Security-Policy.
 * Wird als <meta http-equiv> in index.html gesetzt; auf dem Produktivserver
 * gehört sie zusätzlich als HTTP-Header konfiguriert (siehe README).
 */
export const CSP_DIRECTIVES = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
].join('; ');
