import type { DataSource } from '../data';
import type { PayrollRecord, UserRole } from '../types';
import { buildPayrollRecord, type PayrollInput } from '../domain/payroll';
import { audit, type AuditContext } from '../security/audit';
import { safeFileName } from '../security/sanitize';

/**
 * ANWENDUNGSSCHICHT – ENTGELTABRECHNUNG
 * =============================================================
 * Rechteprüfung, Protokollierung und Speicherung an einer Stelle.
 *
 * Wichtig: Die Rollenprüfung steht hier im Service, nicht in der
 * Ansicht. Eine Prüfung nur in der Oberfläche schützt die Daten nicht –
 * sie verhindert lediglich, dass Schaltflächen sichtbar sind.
 * Im Produktivbetrieb muss dieselbe Prüfung zusätzlich serverseitig
 * bei jedem API-Aufruf erfolgen (siehe SECURITY.md).
 */

const PAYROLL_ROLES: UserRole[] = ['Admin', 'Buchhalter'];

export class PayrollService {
  constructor(
    private readonly data: DataSource,
    private readonly getAuditContext: () => AuditContext,
  ) {}

  private assertPermission(role: UserRole, action: string): boolean {
    if (PAYROLL_ROLES.includes(role)) return true;
    audit('security.violation', this.getAuditContext(), {
      detail: `${action} ohne Berechtigung versucht (Rolle: ${role}).`,
      severity: 'warn',
    });
    return false;
  }

  async listForMonth(companyId: string, month: string, role: UserRole): Promise<PayrollRecord[]> {
    if (!this.assertPermission(role, 'Einsicht in Entgeltabrechnungen')) return [];

    audit('data.view', this.getAuditContext(), {
      detail: `Entgeltabrechnungen für ${month} eingesehen.`,
      legalBasis: 'Art. 6 Abs. 1 lit. c DSGVO',
    });

    return this.data.payrolls.listByMonth(companyId, month);
  }

  /** Monatslauf für alle aktiven Beschäftigten eines Mandanten. */
  async runMonthly(
    companyId: string,
    month: string,
    role: UserRole,
  ): Promise<{ created: PayrollRecord[]; skipped: number }> {
    if (!this.assertPermission(role, 'Monatslauf der Entgeltabrechnung')) {
      return { created: [], skipped: 0 };
    }

    const employees = await this.data.employees.listByCompany(companyId);
    const existing = await this.data.payrolls.listByMonth(companyId, month);
    const alreadyDone = new Set(existing.map((p) => p.employeeId));

    const created: PayrollRecord[] = [];
    let skipped = 0;

    for (const employee of employees) {
      // Doppelte Abrechnungen für denselben Monat verhindern
      if (alreadyDone.has(employee.id)) {
        skipped++;
        continue;
      }

      const input: PayrollInput = {
        employeeId: employee.id,
        employeeName: `${employee.firstName} ${employee.lastName}`,
        employeeRole: employee.role,
        companyId,
        department: employee.department,
        grossSalary: employee.salary,
        month,
      };

      const record = buildPayrollRecord(input);
      const stored = await this.data.payrolls.create(record as Omit<PayrollRecord, 'id'>);
      created.push(stored);
    }

    audit('payroll.generated', this.getAuditContext(), {
      detail: `Monatslauf ${month}: ${created.length} Abrechnungen erstellt, ${skipped} übersprungen.`,
      legalBasis: 'Art. 6 Abs. 1 lit. c DSGVO',
    });

    return { created, skipped };
  }

  async attachDocument(
    payrollId: string,
    fileName: string,
    role: UserRole,
  ): Promise<PayrollRecord | null> {
    if (!this.assertPermission(role, 'Hinterlegen eines Entgeltnachweises')) return null;

    const safeName = safeFileName(fileName);
    const updated = await this.data.payrolls.update(payrollId, {
      uploadedFileName: safeName,
      status: 'Freigegeben',
    });

    audit('data.update', this.getAuditContext(), {
      subject: payrollId,
      detail: `Entgeltnachweis "${safeName}" hinterlegt.`,
    });

    return updated;
  }
}
