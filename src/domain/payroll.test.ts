import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBreakdown,
  calcSolidaritySurcharge,
  cappedBase,
  BBG_KV_PV_MONTHLY,
  BBG_RV_ALV_MONTHLY,
  RATES,
  round2,
  type PayrollInput,
} from './payroll.ts';

/**
 * TESTS – ENTGELTABRECHNUNG
 * =============================================================
 * Diese Tests decken genau die Fehler ab, die in der ursprünglichen
 * Fassung tatsächlich vorhanden waren. Ein Test, der nur bestätigt,
 * dass 2 + 2 = 4 ist, hätte keinen davon gefunden.
 *
 * Ausführen:  node --test --experimental-strip-types src/domain/*.test.ts
 */

const baseInput = (gross: number, extra: Partial<PayrollInput> = {}): PayrollInput => ({
  employeeId: 'emp-1',
  employeeName: 'Test Person',
  employeeRole: 'Mitarbeiter',
  companyId: 'comp-1',
  department: 'Test',
  grossSalary: gross,
  month: '2026-08',
  ...extra,
});

describe('Beitragsbemessungsgrenzen', () => {
  test('unterhalb der Grenze wird das volle Brutto herangezogen', () => {
    assert.equal(cappedBase(4000, BBG_KV_PV_MONTHLY), 4000);
  });

  test('oberhalb der Grenze wird gedeckelt', () => {
    assert.equal(cappedBase(9000, BBG_KV_PV_MONTHLY), BBG_KV_PV_MONTHLY);
    assert.equal(cappedBase(9000, BBG_RV_ALV_MONTHLY), BBG_RV_ALV_MONTHLY);
  });

  test(
    'Kranken- und Pflegeversicherung steigen oberhalb der BBG nicht weiter — ' +
      'das war der ursprüngliche Rechenfehler',
    () => {
      const atLimit = calculateBreakdown(baseInput(BBG_KV_PV_MONTHLY));
      const wellAbove = calculateBreakdown(baseInput(12000));

      assert.equal(atLimit.healthInsurance, wellAbove.healthInsurance);
      assert.equal(atLimit.careInsurance, wellAbove.careInsurance);
    },
  );

  test('Renten- und Arbeitslosenversicherung haben eine eigene, höhere Grenze', () => {
    const below = calculateBreakdown(baseInput(6000));
    const above = calculateBreakdown(baseInput(12000));

    // KV/PV bereits gedeckelt, RV/ALV noch nicht
    assert.equal(below.healthInsurance, above.healthInsurance);
    assert.ok(above.pensionInsurance > below.pensionInsurance);

    assert.equal(above.pensionInsurance, round2(BBG_RV_ALV_MONTHLY * RATES.rv));
  });
});

describe('Solidaritätszuschlag', () => {
  test('unterhalb der Freigrenze fällt kein Zuschlag an', () => {
    assert.equal(calcSolidaritySurcharge(1000), 0);
    assert.equal(calcSolidaritySurcharge(1530), 0);
  });

  test('knapp über der Freigrenze greift die Milderungszone, nicht der volle Satz', () => {
    const tax = 1600;
    const result = calcSolidaritySurcharge(tax);
    assert.ok(result > 0);
    // Milderung (119 % des Überhangs) liegt hier unter 5,5 % der Lohnsteuer
    assert.ok(result < tax * 0.055);
  });

  test('bei hoher Lohnsteuer gilt der volle Satz von 5,5 %', () => {
    const tax = 5000;
    assert.equal(calcSolidaritySurcharge(tax), round2(tax * 0.055));
  });

  test('der Zuschlag hängt an der Lohnsteuer, nicht am Bruttogehalt', () => {
    // Ursprünglich war die Bedingung `gross > 5500` – fachlich falsch.
    const gross6000 = calculateBreakdown(baseInput(6000));
    assert.equal(gross6000.solidaritySurcharge, calcSolidaritySurcharge(gross6000.wageTax));
  });
});

describe('Pflegeversicherung', () => {
  test('Kinderlose zahlen den Zuschlag nach § 55 Abs. 3 SGB XI', () => {
    const withChildren = calculateBreakdown(baseInput(4000, { childless: false }));
    const childless = calculateBreakdown(baseInput(4000, { childless: true }));

    assert.ok(childless.careInsurance > withChildren.careInsurance);
    assert.equal(
      round2(childless.careInsurance - withChildren.careInsurance),
      round2(4000 * RATES.pvChildless),
    );
  });

  test('der Kinderlosen-Zuschlag belastet nicht den Arbeitgeber', () => {
    const withChildren = calculateBreakdown(baseInput(4000, { childless: false }));
    const childless = calculateBreakdown(baseInput(4000, { childless: true }));

    assert.equal(childless.employerContributions, withChildren.employerContributions);
  });
});

describe('Gesamtrechnung', () => {
  test('Netto = Brutto minus Summe der Abzüge', () => {
    const b = calculateBreakdown(baseInput(4200));
    assert.equal(b.netSalary, round2(b.grossTotal - b.totalDeductions));
  });

  test('die Abzugssumme entspricht der Summe der Einzelposten', () => {
    const b = calculateBreakdown(baseInput(4200, { churchTaxRate: 0.09 }));
    const sum = round2(
      b.wageTax +
        b.solidaritySurcharge +
        b.churchTax +
        b.healthInsurance +
        b.careInsurance +
        b.pensionInsurance +
        b.unemploymentInsurance,
    );
    assert.equal(b.totalDeductions, sum);
  });

  test('Boni erhöhen das beitragspflichtige Brutto', () => {
    const withoutBonus = calculateBreakdown(baseInput(3000));
    const withBonus = calculateBreakdown(baseInput(3000, { bonuses: 500 }));

    assert.equal(withBonus.grossTotal, 3500);
    assert.ok(withBonus.pensionInsurance > withoutBonus.pensionInsurance);
  });

  test('Kirchensteuer bemisst sich an der Lohnsteuer', () => {
    const b = calculateBreakdown(baseInput(4000, { churchTaxRate: 0.09 }));
    assert.equal(b.churchTax, round2(b.wageTax * 0.09));
  });

  test('ohne Kirchensteuerpflicht fällt keine an', () => {
    assert.equal(calculateBreakdown(baseInput(4000)).churchTax, 0);
  });

  test('das Netto bleibt positiv und unter dem Brutto', () => {
    for (const gross of [1200, 2500, 3900, 5800, 8200, 15000]) {
      const b = calculateBreakdown(baseInput(gross));
      assert.ok(b.netSalary > 0, `Netto nicht positiv bei ${gross}`);
      assert.ok(b.netSalary < b.grossTotal, `Netto nicht kleiner als Brutto bei ${gross}`);
    }
  });

  test('alle Beträge sind auf zwei Nachkommastellen gerundet', () => {
    const b = calculateBreakdown(baseInput(4321.77));
    for (const [key, value] of Object.entries(b)) {
      assert.equal(value, round2(value), `${key} ist nicht auf 2 Stellen gerundet`);
    }
  });
});
