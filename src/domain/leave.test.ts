import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  countWorkdays,
  proRataEntitlement,
  overlaps,
  validateLeaveRequest,
  hasBlockingError,
  BURLG,
} from './leave.ts';
import type { LeaveRequest } from '../types.ts';

/**
 * TESTS – URLAUBSRECHT
 * =============================================================
 * Schwerpunkt auf den Regeln, die man leicht übersieht:
 * Krankheit zehrt den Anspruch nicht auf (§ 9 BUrlG), und
 * Werktagszählung überspringt Wochenenden.
 */

const existing = (over: Partial<LeaveRequest> = {}): LeaveRequest =>
  ({
    id: 'leave-1',
    companyId: 'comp-1',
    employeeId: 'emp-1',
    employeeName: 'Test',
    employeeAvatar: '',
    employeeDepartment: 'Test',
    type: 'Urlaub',
    startDate: '2026-09-07',
    endDate: '2026-09-11',
    totalDays: 5,
    reason: '',
    status: 'Genehmigt',
    appliedAt: '2026-08-01',
    ...over,
  }) as LeaveRequest;

const input = (over: Record<string, unknown> = {}) => ({
  startDate: '2026-12-07',
  endDate: '2026-12-11',
  type: 'Urlaub' as const,
  requestedDays: 5,
  remainingDays: 10,
  annualDays: 30,
  existing: [] as LeaveRequest[],
  ...over,
});

describe('Werktagszählung', () => {
  test('eine volle Arbeitswoche ergibt fünf Tage', () => {
    // 2026-09-07 ist ein Montag
    assert.equal(countWorkdays('2026-09-07', '2026-09-11'), 5);
  });

  test('Wochenenden werden übersprungen', () => {
    // Montag bis zum Montag der Folgewoche
    assert.equal(countWorkdays('2026-09-07', '2026-09-14'), 6);
  });

  test('ein reines Wochenende ergibt null Tage', () => {
    assert.equal(countWorkdays('2026-09-12', '2026-09-13'), 0);
  });

  test('ein einzelner Werktag zählt als ein Tag', () => {
    assert.equal(countWorkdays('2026-09-07', '2026-09-07'), 1);
  });

  test('ein Enddatum vor dem Startdatum ergibt null', () => {
    assert.equal(countWorkdays('2026-09-11', '2026-09-07'), 0);
  });
});

describe('Teilurlaub (§ 5 BUrlG)', () => {
  test('ein volles Jahr ergibt den vollen Anspruch', () => {
    assert.equal(proRataEntitlement(30, 12), 30);
  });

  test('ein halbes Jahr ergibt die Hälfte', () => {
    assert.equal(proRataEntitlement(30, 6), 15);
  });

  test('Bruchteile werden auf halbe Tage gerundet', () => {
    assert.equal(proRataEntitlement(30, 5), 12.5);
  });

  test('mehr als zwölf Monate erhöhen den Anspruch nicht', () => {
    assert.equal(proRataEntitlement(30, 18), 30);
  });
});

describe('Zeitraumüberschneidung', () => {
  test('vollständige Überlappung wird erkannt', () => {
    assert.equal(overlaps('2026-09-07', '2026-09-11', '2026-09-08', '2026-09-09'), true);
  });

  test('teilweise Überlappung wird erkannt', () => {
    assert.equal(overlaps('2026-09-07', '2026-09-11', '2026-09-10', '2026-09-15'), true);
  });

  test('getrennte Zeiträume überlappen nicht', () => {
    assert.equal(overlaps('2026-09-07', '2026-09-11', '2026-09-14', '2026-09-18'), false);
  });
});

describe('Antragsprüfung', () => {
  test('ein regulärer Antrag mit ausreichendem Rest ist beanstandungsfrei', () => {
    assert.deepEqual(validateLeaveRequest(input()), []);
  });

  test('zu wenig Resturlaub blockiert den Antrag', () => {
    const findings = validateLeaveRequest(input({ requestedDays: 12, remainingDays: 5 }));
    const finding = findings.find((f) => f.code === 'INSUFFICIENT_BALANCE');
    if (!finding) throw new Error('Erwarteter Befund fehlt');
    assert.equal(finding.severity, 'error');
    assert.equal(hasBlockingError(findings), true);
  });

  test(
    'Krankheit zehrt den Urlaubsanspruch nicht auf (§ 9 BUrlG) — ' +
      'diese Regel fehlte in der Vorversion vollständig',
    () => {
      const findings = validateLeaveRequest(
        input({ type: 'Krankheit', requestedDays: 20, remainingDays: 2 }),
      );
      assert.ok(!findings.some((f) => f.code === 'INSUFFICIENT_BALANCE'));
    },
  );

  test('ein Enddatum vor dem Start bricht die Prüfung ab', () => {
    const findings = validateLeaveRequest(
      input({ startDate: '2026-12-11', endDate: '2026-12-07' }),
    );
    assert.equal(findings.length, 1);
    assert.equal(findings[0].code, 'END_BEFORE_START');
  });

  test('Überschneidung mit einem bestehenden Antrag blockiert', () => {
    const findings = validateLeaveRequest(
      input({
        startDate: '2026-09-08',
        endDate: '2026-09-09',
        existing: [existing()],
      }),
    );
    assert.ok(findings.some((f) => f.code === 'OVERLAPS_EXISTING'));
  });

  test('ein abgelehnter Antrag blockiert nicht', () => {
    const findings = validateLeaveRequest(
      input({
        startDate: '2026-09-08',
        endDate: '2026-09-09',
        existing: [existing({ status: 'Abgelehnt' })],
      }),
    );
    assert.ok(!findings.some((f) => f.code === 'OVERLAPS_EXISTING'));
  });

  test('ein Jahresanspruch unter dem gesetzlichen Minimum wird gemeldet', () => {
    const findings = validateLeaveRequest(input({ annualDays: 18 }));
    const finding = findings.find((f) => f.code === 'BELOW_STATUTORY_MINIMUM');
    if (!finding) throw new Error('Erwarteter Befund fehlt');
    assert.equal(finding.severity, 'warning', 'nur Hinweis, kein Blocker');
    assert.equal(finding.params.minimum, BURLG.minimumDaysFiveDayWeek);
  });

  test('unerfüllte Wartezeit erzeugt einen Hinweis mit Teilanspruch', () => {
    const findings = validateLeaveRequest(input({ monthsEmployed: 3 }));
    const finding = findings.find((f) => f.code === 'WAITING_PERIOD');
    if (!finding) throw new Error('Erwarteter Befund fehlt');
    assert.equal(finding.severity, 'warning');
    assert.equal(finding.params.proRata, proRataEntitlement(30, 3));
  });

  test('Hinweise allein blockieren einen Antrag nicht', () => {
    const findings = validateLeaveRequest(input({ annualDays: 18, monthsEmployed: 3 }));
    assert.ok(findings.length > 0);
    assert.equal(hasBlockingError(findings), false);
  });
});
