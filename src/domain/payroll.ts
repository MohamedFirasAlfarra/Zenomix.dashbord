import type { PayrollRecord } from '../types';

/**
 * DOMÄNENSCHICHT – ENTGELTABRECHNUNG
 * =============================================================
 * Reine Geschäftslogik: keine React-Abhängigkeit, kein Zugriff auf
 * Speicher oder Netzwerk, keine Seiteneffekte. Gleiche Eingabe ergibt
 * immer die gleiche Ausgabe.
 *
 * Warum das wichtig ist:
 *  - Diese Regeln sind rechtlich relevant und müssen einzeln prüfbar sein.
 *    In der Vorversion steckten sie in mockData.ts zwischen Demodaten –
 *    dort waren sie weder auffindbar noch testbar.
 *  - Beim Wechsel auf ein Backend wandert diese Datei unverändert auf den
 *    Server. Berechnungen dürfen niemals nur im Browser stattfinden.
 *
 * ⚠️ NÄHERUNGSMODELL. Eine rechtsverbindliche Abrechnung erfordert ein
 *    nach § 28b SGB IV zertifiziertes Verfahren (ITSG) mit den amtlichen
 *    Programmablaufplänen des BMF. Siehe SECURITY.md, Abschnitt 2.4.
 */

// ---------------------------------------------------------------
// Beitragsbemessungsgrenzen (monatlich, Rechtskreis West)
// ---------------------------------------------------------------
export const BBG_KV_PV_MONTHLY = 5512.5;
export const BBG_RV_ALV_MONTHLY = 8050;

// ---------------------------------------------------------------
// Beitragssätze – Arbeitnehmeranteil
// ---------------------------------------------------------------
export const RATES = {
  kvBase: 0.073,
  kvZusatz: 0.0085,
  pv: 0.018,
  pvChildless: 0.006, // § 55 Abs. 3 SGB XI
  rv: 0.093,
  alv: 0.013,
} as const;

/** Umlagen – trägt allein der Arbeitgeber */
export const EMPLOYER_LEVIES = {
  u1: 0.011,
  u2: 0.0044,
  insolvenz: 0.0015,
} as const;

export const SOLI = {
  rate: 0.055,
  /** Freigrenze bezogen auf die monatliche Lohnsteuer (§ 3 SolzG) */
  freigrenzeMonthly: 1530,
  milderungFactor: 0.119,
} as const;

export const round2 = (value: number): number => Math.round(value * 100) / 100;

/** Beitragspflichtiges Entgelt = min(Brutto, Bemessungsgrenze) */
export const cappedBase = (gross: number, limit: number): number => Math.min(gross, limit);

export interface PayrollInput {
  employeeId: string;
  employeeName: string;
  employeeRole: string;
  companyId: string;
  department: string;
  grossSalary: number;
  month: string; // 'YYYY-MM'
  /** Kinderlos und mindestens 23 Jahre alt */
  childless?: boolean;
  /** 0.08 in BY/BW, sonst 0.09; 0 wenn nicht kirchensteuerpflichtig */
  churchTaxRate?: number;
  bonuses?: number;
  otherDeductions?: number;
}

export interface PayrollBreakdown {
  grossTotal: number;
  wageTax: number;
  solidaritySurcharge: number;
  churchTax: number;
  healthInsurance: number;
  careInsurance: number;
  pensionInsurance: number;
  unemploymentInsurance: number;
  totalDeductions: number;
  netSalary: number;
  employerContributions: number;
}

/** Lohnsteuer – grobe Näherung, ersetzt keinen Programmablaufplan. */
export const estimateWageTax = (grossTotal: number): number => round2(grossTotal * 0.185);

/** Solidaritätszuschlag mit Freigrenze und Milderungszone. */
export const calcSolidaritySurcharge = (wageTax: number): number => {
  if (wageTax <= SOLI.freigrenzeMonthly) return 0;
  const full = wageTax * SOLI.rate;
  const milderung = (wageTax - SOLI.freigrenzeMonthly) * SOLI.milderungFactor;
  return round2(Math.min(full, milderung));
};

/** Kernberechnung – gibt nur Zahlen zurück, keinen Datensatz. */
export const calculateBreakdown = (input: PayrollInput): PayrollBreakdown => {
  const {
    grossSalary,
    bonuses = 0,
    otherDeductions = 0,
    childless = false,
    churchTaxRate = 0,
  } = input;

  const grossTotal = round2(grossSalary + bonuses);

  const wageTax = estimateWageTax(grossTotal);
  const solidaritySurcharge = calcSolidaritySurcharge(wageTax);
  const churchTax = round2(wageTax * churchTaxRate);

  const baseKvPv = cappedBase(grossTotal, BBG_KV_PV_MONTHLY);
  const baseRvAlv = cappedBase(grossTotal, BBG_RV_ALV_MONTHLY);

  const healthInsurance = round2(baseKvPv * (RATES.kvBase + RATES.kvZusatz));
  const careInsurance = round2(baseKvPv * (RATES.pv + (childless ? RATES.pvChildless : 0)));
  const pensionInsurance = round2(baseRvAlv * RATES.rv);
  const unemploymentInsurance = round2(baseRvAlv * RATES.alv);

  const totalDeductions = round2(
    wageTax +
      solidaritySurcharge +
      churchTax +
      healthInsurance +
      careInsurance +
      pensionInsurance +
      unemploymentInsurance +
      otherDeductions,
  );

  // Arbeitgeberanteil: paritätisch, aber ohne den Kinderlosen-Zuschlag
  const employerContributions = round2(
    baseKvPv * (RATES.kvBase + RATES.kvZusatz) +
      baseKvPv * RATES.pv +
      baseRvAlv * RATES.rv +
      baseRvAlv * RATES.alv +
      grossTotal * (EMPLOYER_LEVIES.u1 + EMPLOYER_LEVIES.u2 + EMPLOYER_LEVIES.insolvenz),
  );

  return {
    grossTotal,
    wageTax,
    solidaritySurcharge,
    churchTax,
    healthInsurance,
    careInsurance,
    pensionInsurance,
    unemploymentInsurance,
    totalDeductions,
    netSalary: round2(grossTotal - totalDeductions),
    employerContributions,
  };
};

/** Baut aus der Berechnung einen vollständigen Abrechnungsdatensatz. */
export const buildPayrollRecord = (input: PayrollInput): PayrollRecord => {
  const b = calculateBreakdown(input);

  return {
    id: `pay-${input.employeeId}-${input.month}`,
    companyId: input.companyId,
    employeeId: input.employeeId,
    employeeName: input.employeeName,
    employeeRole: input.employeeRole,
    department: input.department,
    month: input.month,
    year: Number(input.month.split('-')[0]) || new Date().getFullYear(),
    grossSalary: b.grossTotal,
    netSalary: b.netSalary,
    wageTax: b.wageTax,
    solidaritySurcharge: b.solidaritySurcharge,
    churchTax: b.churchTax,
    healthInsurance: b.healthInsurance,
    pensionInsurance: b.pensionInsurance,
    careInsurance: b.careInsurance,
    unemploymentInsurance: b.unemploymentInsurance,
    employerContributions: b.employerContributions,
    bonuses: input.bonuses ?? 0,
    deductions: input.otherDeductions ?? 0,
    status: 'Freigegeben',
    paymentDate: `${input.month}-28`,
    payoutMethod: 'SEPA-Überweisung (IBAN)',
    pdfGenerated: true,
  };
};
