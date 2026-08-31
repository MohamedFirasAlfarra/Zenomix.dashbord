import type { DataSource } from '../data';
import type {
  Employee,
  LeaveRequest,
  NotificationItem,
  DocumentRecord,
  ShiftRecord,
  TaskItem,
  ChatMessage,
  UserRole,
  TaskStatus,
} from '../types';
import {
  validateLeaveRequest,
  hasBlockingError,
  countWorkdays,
  type LeaveValidation,
} from '../domain/leave';
import { audit, type AuditContext } from '../security/audit';
import { sanitizeText, safeFileName } from '../security/sanitize';

/**
 * ANWENDUNGSSCHICHT – ÜBRIGE FACHDIENSTE
 * =============================================================
 * Jeder Dienst kapselt einen Fachbereich und bringt Rechteprüfung,
 * Eingabebereinigung, Protokollierung und Persistenz zusammen.
 *
 * Bewusst in einer Datei zusammengefasst: Diese Dienste sind schlank.
 * Sobald einer davon nennenswert wächst (voraussichtlich zuerst der
 * Schichtdienst), gehört er in eine eigene Datei.
 */

// ===============================================================
// MITARBEITENDE
// ===============================================================

const EMPLOYEE_WRITE_ROLES: UserRole[] = ['Admin', 'Manager'];
const EMPLOYEE_DELETE_ROLES: UserRole[] = ['Admin'];

export class EmployeeService {
  constructor(
    private readonly data: DataSource,
    private readonly getAuditContext: () => AuditContext,
  ) {}

  private deny(action: string, role: UserRole): false {
    audit('security.violation', this.getAuditContext(), {
      detail: `${action} ohne Berechtigung versucht (Rolle: ${role}).`,
      severity: 'warn',
    });
    return false;
  }

  list(companyId: string): Promise<Employee[]> {
    return this.data.employees.listByCompany(companyId);
  }

  /** Freitextfelder bereinigen, bevor sie in den Bestand wandern. */
  private sanitize(input: Partial<Employee>): Partial<Employee> {
    const out: Partial<Employee> = { ...input };
    if (out.firstName) out.firstName = sanitizeText(out.firstName, 80);
    if (out.lastName) out.lastName = sanitizeText(out.lastName, 80);
    if (out.email) out.email = sanitizeText(out.email, 254);
    if (out.position) out.position = sanitizeText(out.position, 120);
    if (out.department) out.department = sanitizeText(out.department, 120);
    if (out.address) out.address = sanitizeText(out.address, 200);
    return out;
  }

  async create(input: Omit<Employee, 'id'>, role: UserRole): Promise<Employee | null> {
    if (!EMPLOYEE_WRITE_ROLES.includes(role)) {
      this.deny('Anlegen eines Mitarbeiterdatensatzes', role);
      return null;
    }

    const created = await this.data.employees.create({
      ...input,
      ...this.sanitize(input),
    } as Omit<Employee, 'id'>);

    audit('data.create', this.getAuditContext(), {
      subject: created.id,
      detail: 'Neuer Mitarbeiterdatensatz angelegt.',
      legalBasis: '§ 26 Abs. 1 BDSG',
    });
    return created;
  }

  async update(id: string, patch: Partial<Employee>, role: UserRole): Promise<Employee | null> {
    if (!EMPLOYEE_WRITE_ROLES.includes(role)) {
      this.deny('Ändern eines Mitarbeiterdatensatzes', role);
      return null;
    }

    const updated = await this.data.employees.update(id, this.sanitize(patch));
    audit('data.update', this.getAuditContext(), {
      subject: id,
      detail: `Mitarbeiterdatensatz geändert (Felder: ${Object.keys(patch).join(', ')}).`,
    });
    return updated;
  }

  /**
   * Löschen ist nur Administratoren erlaubt.
   *
   * Hinweis: Ein echtes Löschen ist erst nach Ablauf der handels- und
   * steuerrechtlichen Aufbewahrungsfristen zulässig (§ 257 HGB, § 147 AO).
   * Im Produktivsystem gehört hier eine Sperrung statt einer physischen
   * Löschung hin.
   */
  async remove(id: string, role: UserRole): Promise<boolean> {
    if (!EMPLOYEE_DELETE_ROLES.includes(role)) {
      return this.deny('Löschen eines Mitarbeiterdatensatzes', role);
    }

    const ok = await this.data.employees.remove(id);
    if (ok) {
      audit('data.delete', this.getAuditContext(), {
        subject: id,
        detail: 'Mitarbeiterdatensatz gelöscht.',
        severity: 'critical',
      });
    }
    return ok;
  }
}

// ===============================================================
// URLAUB
// ===============================================================

const LEAVE_DECISION_ROLES: UserRole[] = ['Admin', 'Manager'];

export interface LeaveApplication {
  employeeId: string;
  employeeName: string;
  employeeAvatar: string;
  employeeDepartment: string;
  companyId: string;
  type: LeaveRequest['type'];
  startDate: string;
  endDate: string;
  reason?: string;
  remainingDays: number;
  annualDays: number;
}

export interface LeaveApplyResult {
  request: LeaveRequest | null;
  findings: LeaveValidation[];
}

export class LeaveService {
  constructor(
    private readonly data: DataSource,
    private readonly getAuditContext: () => AuditContext,
  ) {}

  list(companyId: string): Promise<LeaveRequest[]> {
    return this.data.leaves.listByCompany(companyId);
  }

  /**
   * Antrag stellen.
   *
   * Die employeeId stammt immer aus der Sitzung, niemals aus dem Formular –
   * sonst ließen sich Anträge im Namen anderer Beschäftigter stellen.
   */
  async apply(input: LeaveApplication): Promise<LeaveApplyResult> {
    const existing = await this.data.leaves.listByEmployee(input.employeeId);
    const requestedDays = countWorkdays(input.startDate, input.endDate);

    const findings = validateLeaveRequest({
      startDate: input.startDate,
      endDate: input.endDate,
      type: input.type,
      requestedDays,
      remainingDays: input.remainingDays,
      annualDays: input.annualDays,
      existing,
    });

    if (hasBlockingError(findings)) {
      return { request: null, findings };
    }

    const request = await this.data.leaves.create({
      companyId: input.companyId,
      employeeId: input.employeeId,
      employeeName: input.employeeName,
      employeeAvatar: input.employeeAvatar,
      employeeDepartment: input.employeeDepartment,
      type: input.type,
      startDate: input.startDate,
      endDate: input.endDate,
      totalDays: requestedDays,
      reason: sanitizeText(input.reason || '', 500),
      status: 'Ausstehend',
      appliedAt: new Date().toISOString().split('T')[0],
    } as Omit<LeaveRequest, 'id'>);

    audit('data.create', this.getAuditContext(), {
      subject: request.id,
      detail: `Urlaubsantrag über ${requestedDays} Tage gestellt.`,
      legalBasis: 'Art. 6 Abs. 1 lit. b DSGVO',
    });

    return { request, findings };
  }

  /** Genehmigen oder ablehnen – nur Führungsrollen. */
  async decide(
    id: string,
    status: 'Genehmigt' | 'Abgelehnt',
    role: UserRole,
    approverName: string,
    reason?: string,
  ): Promise<LeaveRequest | null> {
    if (!LEAVE_DECISION_ROLES.includes(role)) {
      audit('security.violation', this.getAuditContext(), {
        subject: id,
        detail: `Entscheidung über Urlaubsantrag ohne Berechtigung (Rolle: ${role}).`,
        severity: 'warn',
      });
      return null;
    }

    const updated = await this.data.leaves.update(id, {
      status,
      approvedBy: approverName,
      rejectionReason: status === 'Abgelehnt' ? sanitizeText(reason || '', 300) : undefined,
    });

    audit('leave.decision', this.getAuditContext(), {
      subject: id,
      detail: `Urlaubsantrag ${status.toLowerCase()}.`,
    });

    return updated;
  }
}

// ===============================================================
// BENACHRICHTIGUNGEN
// ===============================================================

export class NotificationService {
  constructor(private readonly data: DataSource) {}

  list(companyId: string): Promise<NotificationItem[]> {
    return this.data.notifications.listByCompany(companyId);
  }

  /** Erzeugt eine Benachrichtigung aus Übersetzungsschlüsseln, nicht aus Text. */
  push(input: {
    companyId: string;
    titleKey: string;
    descriptionKey: string;
    titleParams?: Record<string, string | number>;
    descriptionParams?: Record<string, string | number>;
    type: NotificationItem['type'];
    linkTab: string;
  }): Promise<NotificationItem> {
    return this.data.notifications.create({
      ...input,
      timestamp: new Date().toISOString(),
      read: false,
    } as Omit<NotificationItem, 'id'>);
  }

  markRead(id: string): Promise<void> {
    return this.data.notifications.markRead(id);
  }

  markAllRead(companyId: string): Promise<void> {
    return this.data.notifications.markAllRead(companyId);
  }
}

// ===============================================================
// DOKUMENTE, SCHICHTEN, AUFGABEN, CHAT
// ===============================================================

export class ContentService {
  constructor(
    private readonly data: DataSource,
    private readonly getAuditContext: () => AuditContext,
  ) {}

  // -- Dokumente --
  listDocuments(companyId: string): Promise<DocumentRecord[]> {
    return this.data.documents.listByCompany(companyId);
  }

  async uploadDocument(
    input: Omit<DocumentRecord, 'id' | 'uploadDate'>,
  ): Promise<DocumentRecord> {
    const created = await this.data.documents.create({
      ...input,
      title: sanitizeText(input.title, 200),
      fileName: safeFileName(input.fileName),
      uploadDate: new Date().toISOString().split('T')[0],
    } as Omit<DocumentRecord, 'id'>);

    audit('data.create', this.getAuditContext(), {
      subject: created.id,
      detail: `Dokument "${created.title}" (${created.category}) hinterlegt.`,
    });
    return created;
  }

  // -- Schichten --
  listShifts(companyId: string): Promise<ShiftRecord[]> {
    return this.data.shifts.listByCompany(companyId);
  }

  addShift(input: Omit<ShiftRecord, 'id'>): Promise<ShiftRecord> {
    return this.data.shifts.create(input);
  }

  // -- Projekte & Aufgaben --
  listProjects(companyId: string) {
    return this.data.projects.listByCompany(companyId);
  }

  listTasks(companyId: string): Promise<TaskItem[]> {
    return this.data.tasks.listByCompany(companyId);
  }

  addTask(input: Omit<TaskItem, 'id'>): Promise<TaskItem> {
    return this.data.tasks.create({
      ...input,
      title: sanitizeText(input.title, 200),
      description: sanitizeText(input.description || '', 2000),
    } as Omit<TaskItem, 'id'>);
  }

  updateTaskStatus(id: string, status: TaskStatus): Promise<TaskItem | null> {
    return this.data.tasks.update(id, { status });
  }

  async toggleChecklistItem(taskId: string, checkId: string): Promise<TaskItem | null> {
    const task = await this.data.tasks.findById(taskId);
    if (!task?.checklist) return task;

    return this.data.tasks.update(taskId, {
      checklist: task.checklist.map((c) =>
        c.id === checkId ? { ...c, completed: !c.completed } : c,
      ),
    });
  }

  // -- Chat --
  listChannels(companyId: string) {
    return this.data.chat.listChannels(companyId);
  }

  /**
   * Nachricht senden.
   * Der Inhalt wird bereinigt: entfernt Steuerzeichen und bidirektionale
   * Override-Zeichen, die im arabischen Kontext den Textfluss manipulieren
   * könnten (Trojan-Source).
   */
  async sendMessage(input: Omit<ChatMessage, 'id'>): Promise<ChatMessage | null> {
    const content = sanitizeText(input.content, 4000);
    if (!content) return null;
    return this.data.chat.sendMessage({ ...input, content });
  }
}
