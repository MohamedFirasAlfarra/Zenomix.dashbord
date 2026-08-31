import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  checkShift,
  checkRestPeriod,
  requiredBreakMinutes,
  overtimeHours,
  ARBZG_LIMITS,
} from './worktime.ts';

/**
 * TESTS – ARBEITSZEITRECHT
 * =============================================================
 * Die Grenzwerte stammen aus dem Gesetz, nicht aus einer
 * Produktentscheidung. Ein stiller Rechenfehler hier führt zu
 * Bußgeldern nach § 22 ArbZG – deshalb sind die Grenzfälle
 * (genau 6 h, genau 9 h, genau 10 h) einzeln abgedeckt.
 */

describe('Pflichtpausen (§ 4 ArbZG)', () => {
  test('bis einschließlich 6 Stunden ist keine Pause vorgeschrieben', () => {
    assert.equal(requiredBreakMinutes(5), 0);
    assert.equal(requiredBreakMinutes(6), 0, 'genau 6 h löst noch keine Pflicht aus');
  });

  test('über 6 Stunden sind mindestens 30 Minuten fällig', () => {
    assert.equal(requiredBreakMinutes(6.5), 30);
    assert.equal(requiredBreakMinutes(9), 30, 'genau 9 h bleibt in der ersten Stufe');
  });

  test('über 9 Stunden sind mindestens 45 Minuten fällig', () => {
    assert.equal(requiredBreakMinutes(9.5), 45);
    assert.equal(requiredBreakMinutes(12), 45);
  });
});

describe('Schichtprüfung', () => {
  test('eine reguläre Schicht mit ausreichender Pause ist beanstandungsfrei', () => {
    assert.deepEqual(checkShift(8, 30), []);
  });

  test('über 8 Stunden erzeugt einen Hinweis, keinen Verstoß', () => {
    const [violation] = checkShift(9, 30);
    assert.equal(violation.code, 'DAILY_REGULAR_EXCEEDED');
    assert.equal(violation.severity, 'warning');
  });

  test('über 10 Stunden ist ein Verstoß', () => {
    const violation = checkShift(11, 45).find((v) => v.code === 'DAILY_MAX_EXCEEDED');
    if (!violation) throw new Error('Erwarteter Befund fehlt');
    assert.equal(violation.severity, 'breach');
    assert.equal(violation.legalBasis, '§ 3 ArbZG');
  });

  test('genau 10 Stunden ist noch zulässig', () => {
    const codes = checkShift(ARBZG_LIMITS.maxDailyHoursAbsolute, 45).map((v) => v.code);
    assert.ok(!codes.includes('DAILY_MAX_EXCEEDED'));
  });

  test('zu kurze Pause wird als Verstoß gemeldet', () => {
    const violation = checkShift(7, 15).find((v) => v.code === 'BREAK_TOO_SHORT_6H');
    if (!violation) throw new Error('Erwarteter Befund fehlt');
    assert.equal(violation.params.required, 30);
    assert.equal(violation.params.actual, 15);
  });

  test('fehlende Pause bei über 9 Stunden verweist auf die höhere Stufe', () => {
    const violation = checkShift(10, 30).find((v) => v.code === 'BREAK_TOO_SHORT_9H');
    if (!violation) throw new Error('Erwarteter Befund fehlt');
    assert.equal(violation.params.required, 45);
  });

  test('mehrere Verstöße werden gleichzeitig gemeldet', () => {
    const codes = checkShift(11, 0).map((v) => v.code);
    assert.ok(codes.includes('DAILY_MAX_EXCEEDED'));
    assert.ok(codes.includes('BREAK_TOO_SHORT_9H'));
  });

  test('Meldungen enthalten Schlüssel und Parameter, keine fertigen Texte', () => {
    const [violation] = checkShift(11, 45);
    assert.match(violation.messageKey, /^arbzg/);
    assert.equal(typeof violation.params, 'object');
  });
});

describe('Ruhezeit (§ 5 ArbZG)', () => {
  test('elf Stunden Abstand sind zulässig', () => {
    assert.deepEqual(
      checkRestPeriod('2026-08-24T18:00:00', '2026-08-25T05:00:00'),
      [],
    );
  });

  test('weniger als elf Stunden ist ein Verstoß', () => {
    const [violation] = checkRestPeriod('2026-08-24T22:00:00', '2026-08-25T05:00:00');
    assert.equal(violation.code, 'REST_PERIOD_TOO_SHORT');
    assert.equal(violation.params.hours, 7);
  });

  test('unvollständige Angaben behaupten keinen Verstoß', () => {
    assert.deepEqual(checkRestPeriod(undefined, '2026-08-25T05:00:00'), []);
    assert.deepEqual(checkRestPeriod('2026-08-24T22:00:00', undefined), []);
  });

  test('ungültige Datumsangaben führen nicht zu Falschmeldungen', () => {
    assert.deepEqual(checkRestPeriod('kein-datum', '2026-08-25T05:00:00'), []);
  });
});

describe('Überstunden', () => {
  test('bis zur Regelarbeitszeit fallen keine an', () => {
    assert.equal(overtimeHours(8), 0);
    assert.equal(overtimeHours(7.5), 0);
  });

  test('darüber wird die Differenz auf zwei Stellen gerundet', () => {
    assert.equal(overtimeHours(9.25), 1.25);
    assert.equal(overtimeHours(10), 2);
  });
});
