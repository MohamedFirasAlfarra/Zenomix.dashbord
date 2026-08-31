import type { TimeRecord } from '../types';

/**
 * DOMÄNENSCHICHT – ARBEITSZEITRECHT
 * =============================================================
 * Prüfregeln nach dem Arbeitszeitgesetz. Reine Funktionen ohne
 * Seiteneffekte, damit sie sich einzeln testen lassen – bei
 * rechtlich relevanten Regeln ist das keine Kür.
 *
 * Rechtsgrundlagen:
 *   § 3 ArbZG  werktäglich max. 8 h, ausnahmsweise 10 h
 *              (Ausgleich auf 8 h im Schnitt binnen 6 Monaten)
 *   § 4 ArbZG  > 6 h → mind. 30 min Pause; > 9 h → mind. 45 min
 *   § 5 ArbZG  mind. 11 h ununterbrochene Ruhezeit
 *   § 16 ArbZG Aufzeichnungspflicht, Aufbewahrung 2 Jahre
 *   § 22 ArbZG Bußgeld bis 30.000 €
 */

export const ARBZG_LIMITS = {
  maxDailyHoursRegular: 8,
  maxDailyHoursAbsolute: 10,
  breakThreshold1Hours: 6,
  breakMinutes1: 30,
  breakThreshold2Hours: 9,
  breakMinutes2: 45,
  minRestHours: 11,
  maxWeeklyAverageHours: 48,
} as const;

export type ViolationCode =
  | 'DAILY_MAX_EXCEEDED'
  | 'DAILY_REGULAR_EXCEEDED'
  | 'BREAK_TOO_SHORT_6H'
  | 'BREAK_TOO_SHORT_9H'
  | 'REST_PERIOD_TOO_SHORT'
  | 'WEEKLY_AVERAGE_EXCEEDED';

export interface Violation {
  code: ViolationCode;
  severity: 'warning' | 'breach';
  /** Übersetzungsschlüssel – die Domäne liefert keine fertigen Texte */
  messageKey: string;
  params: Record<string, string | number>;
  legalBasis: string;
}

/** Pflichtpause in Minuten für eine gegebene Arbeitsdauer (§ 4 ArbZG). */
export const requiredBreakMinutes = (workedHours: number): number => {
  if (workedHours > ARBZG_LIMITS.breakThreshold2Hours) return ARBZG_LIMITS.breakMinutes2;
  if (workedHours > ARBZG_LIMITS.breakThreshold1Hours) return ARBZG_LIMITS.breakMinutes1;
  return 0;
};

/** Prüft eine einzelne Schicht. */
export const checkShift = (workedHours: number, breakMinutes: number): Violation[] => {
  const violations: Violation[] = [];
  const hours = Math.round(workedHours * 100) / 100;

  if (hours > ARBZG_LIMITS.maxDailyHoursAbsolute) {
    violations.push({
      code: 'DAILY_MAX_EXCEEDED',
      severity: 'breach',
      messageKey: 'arbzgDailyMaxExceeded',
      params: { hours, limit: ARBZG_LIMITS.maxDailyHoursAbsolute },
      legalBasis: '§ 3 ArbZG',
    });
  } else if (hours > ARBZG_LIMITS.maxDailyHoursRegular) {
    violations.push({
      code: 'DAILY_REGULAR_EXCEEDED',
      severity: 'warning',
      messageKey: 'arbzgDailyRegularExceeded',
      params: { hours, limit: ARBZG_LIMITS.maxDailyHoursRegular },
      legalBasis: '§ 3 ArbZG',
    });
  }

  const required = requiredBreakMinutes(hours);
  if (required > 0 && breakMinutes < required) {
    violations.push({
      code: hours > ARBZG_LIMITS.breakThreshold2Hours ? 'BREAK_TOO_SHORT_9H' : 'BREAK_TOO_SHORT_6H',
      severity: 'breach',
      messageKey: 'arbzgBreakTooShort',
      params: { required, actual: breakMinutes },
      legalBasis: '§ 4 ArbZG',
    });
  }

  return violations;
};

/**
 * Ruhezeit zwischen zwei Schichten (§ 5 ArbZG).
 * Erwartet ISO-Zeitpunkte; unvollständige Datensätze werden übersprungen,
 * statt eine Verletzung zu behaupten, die nicht belegt ist.
 */
export const checkRestPeriod = (
  previousClockOut: string | undefined,
  nextClockIn: string | undefined,
): Violation[] => {
  if (!previousClockOut || !nextClockIn) return [];

  const end = new Date(previousClockOut).getTime();
  const start = new Date(nextClockIn).getTime();
  if (Number.isNaN(end) || Number.isNaN(start) || start <= end) return [];

  const restHours = (start - end) / 3_600_000;
  if (restHours >= ARBZG_LIMITS.minRestHours) return [];

  return [
    {
      code: 'REST_PERIOD_TOO_SHORT',
      severity: 'breach',
      messageKey: 'arbzgRestTooShort',
      params: { hours: Math.round(restHours * 10) / 10, required: ARBZG_LIMITS.minRestHours },
      legalBasis: '§ 5 ArbZG',
    },
  ];
};

/** Wochendurchschnitt über den angegebenen Zeitraum (§ 3 ArbZG). */
export const checkWeeklyAverage = (records: TimeRecord[], weeks = 24): Violation[] => {
  if (records.length === 0 || weeks <= 0) return [];

  const totalHours = records.reduce((sum, r) => sum + (r.totalHours || 0), 0);
  const average = totalHours / weeks;

  if (average <= ARBZG_LIMITS.maxWeeklyAverageHours) return [];

  return [
    {
      code: 'WEEKLY_AVERAGE_EXCEEDED',
      severity: 'breach',
      messageKey: 'arbzgWeeklyExceeded',
      params: {
        average: Math.round(average * 10) / 10,
        limit: ARBZG_LIMITS.maxWeeklyAverageHours,
      },
      legalBasis: '§ 3 ArbZG',
    },
  ];
};

/** Überstunden über der Regelarbeitszeit. */
export const overtimeHours = (workedHours: number): number =>
  workedHours > ARBZG_LIMITS.maxDailyHoursRegular
    ? Math.round((workedHours - ARBZG_LIMITS.maxDailyHoursRegular) * 100) / 100
    : 0;
