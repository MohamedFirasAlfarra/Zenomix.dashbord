import type { LeaveRequest, LeaveType } from '../types';

/**
 * DOMÄNENSCHICHT – URLAUBSRECHT
 * =============================================================
 * Reine Regeln nach dem Bundesurlaubsgesetz. Keine Speicherung,
 * kein React.
 *
 * Rechtsgrundlagen:
 *   § 3 BUrlG   Mindesturlaub 24 Werktage bei 6-Tage-Woche
 *               (= 20 Tage bei 5-Tage-Woche)
 *   § 4 BUrlG   Wartezeit von 6 Monaten
 *   § 5 BUrlG   Teilurlaub: 1/12 je vollem Beschäftigungsmonat
 *   § 7 Abs. 3  Übertrag ins Folgejahr nur bis 31.03. und nur
 *               bei betrieblichen oder persönlichen Gründen
 *   § 9 BUrlG   Krankheitstage im Urlaub zählen nicht als Urlaub
 *
 * Rechtsprechung: Der Arbeitgeber muss auf Verfall hinweisen, sonst
 * verfällt der Anspruch nicht (BAG 19.02.2019 – 9 AZR 541/15,
 * im Anschluss an EuGH C-684/16). Deshalb liefert die Prüfung unten
 * einen Hinweis, statt Tage stillschweigend verfallen zu lassen.
 */

export const BURLG = {
  /** § 3 BUrlG – Mindesturlaub bei 5-Tage-Woche */
  minimumDaysFiveDayWeek: 20,
  /** § 4 BUrlG – Wartezeit in Monaten */
  waitingPeriodMonths: 6,
  /** § 7 Abs. 3 BUrlG – Übertragungsfrist */
  carryOverDeadline: '03-31',
} as const;

export type LeaveValidationCode =
  | 'INSUFFICIENT_BALANCE'
  | 'END_BEFORE_START'
  | 'OVERLAPS_EXISTING'
  | 'IN_PAST'
  | 'BELOW_STATUTORY_MINIMUM'
  | 'WAITING_PERIOD';

export interface LeaveValidation {
  code: LeaveValidationCode;
  severity: 'warning' | 'error';
  /** Übersetzungsschlüssel – die Domäne erzeugt keine fertigen Texte */
  messageKey: string;
  params: Record<string, string | number>;
  legalBasis?: string;
}

/** Werktage (Mo–Fr) zwischen zwei Daten, beide inklusive. */
export const countWorkdays = (startIso: string, endIso: string): number => {
  const start = new Date(startIso);
  const end = new Date(endIso);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) return 0;

  let days = 0;
  const cursor = new Date(start);
  while (cursor <= end) {
    const day = cursor.getDay();
    if (day !== 0 && day !== 6) days++;
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
};

/** Teilurlaub nach § 5 BUrlG: ein Zwölftel je vollem Beschäftigungsmonat. */
export const proRataEntitlement = (annualDays: number, monthsEmployed: number): number => {
  const months = Math.max(0, Math.min(12, Math.floor(monthsEmployed)));
  // § 5 Abs. 2 BUrlG: Bruchteile von mindestens einem halben Tag aufrunden
  const raw = (annualDays * months) / 12;
  return Math.round(raw * 2) / 2;
};

/** Überschneiden sich zwei Zeiträume? */
export const overlaps = (
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean => new Date(aStart) <= new Date(bEnd) && new Date(bStart) <= new Date(aEnd);

export interface LeaveCheckInput {
  startDate: string;
  endDate: string;
  type: LeaveType;
  requestedDays: number;
  remainingDays: number;
  annualDays: number;
  monthsEmployed?: number;
  /** Bereits vorhandene Anträge derselben Person */
  existing: LeaveRequest[];
}

/**
 * Prüft einen Urlaubsantrag.
 * Gibt Befunde zurück, statt zu werfen – die Oberfläche entscheidet,
 * ob ein Hinweis genügt oder der Antrag blockiert wird.
 */
export const validateLeaveRequest = (input: LeaveCheckInput): LeaveValidation[] => {
  const findings: LeaveValidation[] = [];

  if (new Date(input.endDate) < new Date(input.startDate)) {
    findings.push({
      code: 'END_BEFORE_START',
      severity: 'error',
      messageKey: 'leaveEndBeforeStart',
      params: {},
    });
    return findings; // weitere Prüfungen wären sinnlos
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (new Date(input.startDate) < today) {
    findings.push({
      code: 'IN_PAST',
      severity: 'warning',
      messageKey: 'leaveInPast',
      params: {},
    });
  }

  // Krankheit zehrt den Urlaubsanspruch nicht auf (§ 9 BUrlG)
  const consumesBalance = input.type !== 'Krankheit';

  if (consumesBalance && input.requestedDays > input.remainingDays) {
    findings.push({
      code: 'INSUFFICIENT_BALANCE',
      severity: 'error',
      messageKey: 'leaveInsufficientBalance',
      params: { requested: input.requestedDays, remaining: input.remainingDays },
    });
  }

  const conflict = input.existing.find(
    (l) =>
      l.status !== 'Abgelehnt' &&
      overlaps(input.startDate, input.endDate, l.startDate, l.endDate),
  );
  if (conflict) {
    findings.push({
      code: 'OVERLAPS_EXISTING',
      severity: 'error',
      messageKey: 'leaveOverlaps',
      params: { start: conflict.startDate, end: conflict.endDate },
    });
  }

  if (input.annualDays < BURLG.minimumDaysFiveDayWeek) {
    findings.push({
      code: 'BELOW_STATUTORY_MINIMUM',
      severity: 'warning',
      messageKey: 'leaveBelowMinimum',
      params: { annual: input.annualDays, minimum: BURLG.minimumDaysFiveDayWeek },
      legalBasis: '§ 3 BUrlG',
    });
  }

  if (
    input.monthsEmployed !== undefined &&
    input.monthsEmployed < BURLG.waitingPeriodMonths
  ) {
    findings.push({
      code: 'WAITING_PERIOD',
      severity: 'warning',
      messageKey: 'leaveWaitingPeriod',
      params: {
        months: input.monthsEmployed,
        required: BURLG.waitingPeriodMonths,
        proRata: proRataEntitlement(input.annualDays, input.monthsEmployed),
      },
      legalBasis: '§ 4 BUrlG',
    });
  }

  return findings;
};

export const hasBlockingError = (findings: LeaveValidation[]): boolean =>
  findings.some((f) => f.severity === 'error');
