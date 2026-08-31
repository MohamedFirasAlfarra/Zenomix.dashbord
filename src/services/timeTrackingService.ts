import type { DataSource } from '../data';
import type { TimeRecord, GPSCoordinate } from '../types';
import { checkShift, checkRestPeriod, overtimeHours, type Violation } from '../domain/worktime';
import { coarsenCoordinate, distanceMeters } from '../security/privacy';
import { audit, type AuditContext } from '../security/audit';
import { SECURITY_POLICY } from '../security/policy';

/**
 * ANWENDUNGSSCHICHT – ZEITERFASSUNG
 * =============================================================
 * Ein Service bildet einen fachlichen Anwendungsfall ab und bringt
 * dabei drei Dinge zusammen:
 *
 *   Domäne   – die Regeln (worktime.ts): was ist erlaubt?
 *   Daten    – die Persistenz (Repository): wo liegt es?
 *   Sicherheit – Protokollierung und Einwilligung
 *
 * Bewusst ohne React-Bezug: kein useState, kein Hook. Dadurch bleibt
 * der Anwendungsfall unabhängig von der Oberfläche testbar und kann
 * beim Umzug auf ein Backend nahezu unverändert auf den Server wandern.
 *
 * Vorher steckte all das verteilt im 1000-zeiligen AppContext, wo
 * Zustandsverwaltung, Regeln und Speicherung nicht zu trennen waren.
 */

export interface ClockInParams {
  employeeId: string;
  employeeName: string;
  companyId: string;
  /** Liegt eine Einwilligung zur Standorterfassung vor? (Art. 6 Abs. 1 lit. a DSGVO) */
  gpsConsent: boolean;
  /** Bezugspunkt für die Geofence-Prüfung */
  geofence?: { latitude: number; longitude: number; radiusMeters?: number };
  notes?: string;
}

export interface ClockInResult {
  record: TimeRecord;
  gps: GPSCoordinate | null;
  geofenceStatus: 'unbekannt' | 'innerhalb' | 'ausserhalb';
  violations: Violation[];
}

export interface ClockOutResult {
  record: TimeRecord | null;
  violations: Violation[];
  workedHours: number;
  overtime: number;
}

export class TimeTrackingService {
  constructor(
    private readonly data: DataSource,
    private readonly getAuditContext: () => AuditContext,
  ) {}

  /**
   * Standort ermitteln – nur mit Einwilligung, immer gerundet.
   * Schlägt die Ermittlung fehl, wird das ehrlich als "kein Standort"
   * zurückgegeben. Ein stillschweigender Rückfall auf die Firmenadresse
   * wäre eine Falschangabe im Arbeitszeitnachweis.
   */
  private async resolvePosition(consent: boolean): Promise<GPSCoordinate | null> {
    if (!consent) return null;
    if (typeof navigator === 'undefined' || !navigator.geolocation) return null;

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          resolve({
            latitude: coarsenCoordinate(pos.coords.latitude),
            longitude: coarsenCoordinate(pos.coords.longitude),
            accuracy: Math.round(pos.coords.accuracy),
            address: 'Standortraster ~110 m',
            verified: true,
          }),
        () => resolve(null),
        { timeout: 8000, enableHighAccuracy: false, maximumAge: 60_000 },
      );
    });
  }

  private evaluateGeofence(
    gps: GPSCoordinate | null,
    geofence?: ClockInParams['geofence'],
  ): 'unbekannt' | 'innerhalb' | 'ausserhalb' {
    if (!gps || !geofence) return 'unbekannt';
    const radius = geofence.radiusMeters ?? SECURITY_POLICY.geofenceRadiusMeters;
    return distanceMeters(gps, geofence) <= radius ? 'innerhalb' : 'ausserhalb';
  }

  async clockIn(params: ClockInParams): Promise<ClockInResult> {
    // Doppeltes Einstempeln verhindern – sonst entstehen überlappende
    // Datensätze, die jede Auswertung unbrauchbar machen.
    const open = await this.data.timeRecords.findOpenRecord(params.employeeId);
    if (open) {
      return {
        record: open,
        gps: null,
        geofenceStatus: 'unbekannt',
        violations: [],
      };
    }

    const gps = await this.resolvePosition(params.gpsConsent);
    const geofenceStatus = this.evaluateGeofence(gps, params.geofence);

    const now = new Date();
    const record = await this.data.timeRecords.create({
      companyId: params.companyId,
      employeeId: params.employeeId,
      employeeName: params.employeeName,
      date: now.toISOString().split('T')[0],
      clockIn: now.toTimeString().slice(0, 8),
      // clockOut bleibt undefiniert, solange die Schicht läuft
      breakMinutes: 0,
      totalHours: 0,
      overtimeHours: 0,
      status: 'Eingestempelt',
      gpsClockIn: gps || undefined,
      notes: params.notes,
    } as Omit<TimeRecord, 'id'>);

    // Ruhezeit gegen die letzte abgeschlossene Schicht prüfen (§ 5 ArbZG)
    const previous = await this.data.timeRecords.listByEmployee(params.employeeId, { limit: 2 });
    const lastClosed = previous.items.find((r) => r.clockOut && r.id !== record.id);
    const violations = checkRestPeriod(
      lastClosed ? `${lastClosed.date}T${lastClosed.clockOut}` : undefined,
      `${record.date}T${record.clockIn}`,
    );

    audit('gps.captured', this.getAuditContext(), {
      subject: record.id,
      detail: gps
        ? `Einstempeln mit gerundetem Standort (Geofence: ${geofenceStatus}).`
        : 'Einstempeln ohne Standorterfassung.',
    });

    return { record, gps, geofenceStatus, violations };
  }

  async clockOut(
    employeeId: string,
    workedSeconds: number,
    gpsConsent: boolean,
  ): Promise<ClockOutResult> {
    const open = await this.data.timeRecords.findOpenRecord(employeeId);
    if (!open) {
      return { record: null, violations: [], workedHours: 0, overtime: 0 };
    }

    const gps = await this.resolvePosition(gpsConsent);
    const workedHours = Math.round((workedSeconds / 3600) * 100) / 100;
    const overtime = overtimeHours(workedHours);

    const now = new Date();
    const record = await this.data.timeRecords.update(open.id, {
      clockOut: now.toTimeString().slice(0, 8),
      totalHours: workedHours,
      overtimeHours: overtime,
      status: 'Ausgestempelt',
      gpsClockOut: gps || undefined,
    });

    const violations = checkShift(workedHours, open.breakMinutes);

    audit('data.update', this.getAuditContext(), {
      subject: open.id,
      detail: `Ausgestempelt: ${workedHours} h erfasst${
        violations.length ? ` (${violations.length} ArbZG-Hinweis(e))` : ''
      }.`,
      severity: violations.some((v) => v.severity === 'breach') ? 'warn' : 'info',
    });

    return { record, violations, workedHours, overtime };
  }

  /** Pausendauer auf den offenen Datensatz buchen (§ 4 ArbZG). */
  async addBreak(employeeId: string, minutes: number): Promise<TimeRecord | null> {
    const open = await this.data.timeRecords.findOpenRecord(employeeId);
    if (!open || minutes <= 0) return open;
    return this.data.timeRecords.update(open.id, {
      breakMinutes: open.breakMinutes + Math.round(minutes),
    });
  }

  /**
   * Löschlauf nach Ablauf der Aufbewahrungsfrist (§ 16 Abs. 2 ArbZG).
   * Gehört im Produktivbetrieb als geplanter Serverauftrag umgesetzt.
   */
  async purgeExpiredRecords(): Promise<number> {
    const cutoff = new Date();
    cutoff.setMonth(cutoff.getMonth() - SECURITY_POLICY.retention.timeRecordsMonths);
    const deleted = await this.data.timeRecords.purgeOlderThan(cutoff.toISOString());

    if (deleted > 0) {
      audit('data.delete', this.getAuditContext(), {
        detail: `${deleted} Zeiterfassungsdatensätze nach Ablauf der Aufbewahrungsfrist gelöscht.`,
        legalBasis: '§ 16 Abs. 2 ArbZG',
      });
    }
    return deleted;
  }
}
