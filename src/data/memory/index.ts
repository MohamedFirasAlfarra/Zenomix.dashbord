import type {
  Company,
  Employee,
  TimeRecord,
  LeaveRequest,
  PayrollRecord,
  Project,
  TaskItem,
  ChatChannel,
  ChatMessage,
  ShiftRecord,
  DocumentRecord,
  NotificationItem,
} from '../../types';
import type {
  DataSource,
  Page,
  QueryOptions,
  CompanyRepository,
  EmployeeRepository,
  TimeRecordRepository,
  LeaveRepository,
  PayrollRepository,
  ProjectRepository,
  TaskRepository,
  ChatRepository,
  ShiftRepository,
  DocumentRepository,
  NotificationRepository,
} from '../contracts';
import {
  initialCompanies,
  initialEmployees,
  initialTimeRecords,
  initialLeaveRequests,
  initialPayrolls,
  initialProjects,
  initialTasks,
  initialChannels,
  initialMessages,
  initialShifts,
  initialDocuments,
  initialNotifications,
} from '../../mockData';

/**
 * DATENSCHICHT – SPEICHER-IMPLEMENTIERUNG
 * =============================================================
 * Erfüllt die Verträge aus contracts.ts mit Daten im Arbeitsspeicher.
 *
 * Zweck: Die Anwendung läuft ohne Backend, während die Ansichten bereits
 * gegen die endgültige Schnittstelle programmiert sind. Beim Umstieg auf
 * PostgreSQL wird ausschließlich diese Datei durch eine HTTP-Variante
 * ersetzt – Domänenlogik, Services und Komponenten bleiben unberührt.
 *
 * ⚠️ Daten leben nur im Browser und sind beim Neuladen weg. Das ist
 *    beabsichtigt: eine scheinbare Persistenz über localStorage würde
 *    verdecken, dass hier noch kein echter Speicher existiert – und
 *    Beschäftigtendaten gehören ohnehin nicht unverschlüsselt ins
 *    Endgerät (Art. 32 DSGVO).
 */

/** Simuliert Netzwerklatenz, damit Ladezustände realistisch getestet werden. */
const LATENCY_MS = 0;
const delay = <T>(value: T): Promise<T> =>
  LATENCY_MS > 0
    ? new Promise((resolve) => setTimeout(() => resolve(value), LATENCY_MS))
    : Promise.resolve(value);

const clone = <T>(value: T): T =>
  typeof structuredClone === 'function' ? structuredClone(value) : JSON.parse(JSON.stringify(value));

const newId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** Generische Basis für einfache, mandantengebundene Bestände. */
class MemoryRepository<T extends { id: string; companyId?: string }> {
  protected items: T[];

  constructor(seed: T[], protected idPrefix: string) {
    this.items = clone(seed);
  }

  async listByCompany(companyId: string): Promise<T[]> {
    return delay(this.items.filter((i) => i.companyId === companyId).map(clone));
  }

  async findById(id: string): Promise<T | null> {
    const found = this.items.find((i) => i.id === id);
    return delay(found ? clone(found) : null);
  }

  async create(data: Omit<T, 'id'>): Promise<T> {
    const created = { ...(data as T), id: newId(this.idPrefix) };
    this.items = [created, ...this.items];
    return delay(clone(created));
  }

  async update(id: string, patch: Partial<T>): Promise<T | null> {
    const index = this.items.findIndex((i) => i.id === id);
    if (index < 0) return delay(null);
    const updated = { ...this.items[index], ...patch, id };
    this.items = this.items.map((i, n) => (n === index ? updated : i));
    return delay(clone(updated));
  }

  async remove(id: string): Promise<boolean> {
    const before = this.items.length;
    this.items = this.items.filter((i) => i.id !== id);
    return delay(this.items.length < before);
  }

  /** Hilfsfunktion für seitenweise Ergebnisse. */
  protected paginate(source: T[], options: QueryOptions = {}): Page<T> {
    const offset = options.offset ?? 0;
    const limit = options.limit ?? 25;
    return {
      items: source.slice(offset, offset + limit).map(clone),
      total: source.length,
      offset,
      limit,
    };
  }
}

// ---------------------------------------------------------------

class MemoryCompanyRepository implements CompanyRepository {
  private items: Company[] = clone(initialCompanies);

  async list() {
    return delay(this.items.map(clone));
  }
  async findById(id: string) {
    const found = this.items.find((c) => c.id === id);
    return delay(found ? clone(found) : null);
  }
  async create(data: Omit<Company, 'id'>) {
    const created = { ...data, id: newId('comp') } as Company;
    this.items = [...this.items, created];
    return delay(clone(created));
  }
  async update(id: string, patch: Partial<Company>) {
    const index = this.items.findIndex((c) => c.id === id);
    if (index < 0) return delay(null);
    const updated = { ...this.items[index], ...patch, id };
    this.items = this.items.map((c, n) => (n === index ? updated : c));
    return delay(clone(updated));
  }
}

class MemoryEmployeeRepository
  extends MemoryRepository<Employee>
  implements EmployeeRepository
{
  constructor() {
    super(initialEmployees, 'emp');
  }

  async search(companyId: string, options: QueryOptions = {}): Promise<Page<Employee>> {
    let source = this.items.filter((e) => e.companyId === companyId);

    const term = options.search?.trim().toLowerCase();
    if (term) {
      source = source.filter((e) =>
        [e.firstName, e.lastName, e.email, e.position, e.department].some((field) =>
          field?.toLowerCase().includes(term),
        ),
      );
    }

    if (options.sortBy) {
      const key = options.sortBy as keyof Employee;
      const dir = options.sortDir === 'desc' ? -1 : 1;
      source = [...source].sort((a, b) =>
        String(a[key] ?? '').localeCompare(String(b[key] ?? ''), 'de') * dir,
      );
    }

    return delay(this.paginate(source, options));
  }

  async countByCompany(companyId: string): Promise<number> {
    return delay(this.items.filter((e) => e.companyId === companyId).length);
  }
}

class MemoryTimeRecordRepository
  extends MemoryRepository<TimeRecord>
  implements TimeRecordRepository
{
  constructor() {
    super(initialTimeRecords, 'time');
  }

  async listByPeriod(companyId: string, fromIso: string, toIso: string) {
    const from = new Date(fromIso).getTime();
    const to = new Date(toIso).getTime();
    return delay(
      this.items
        .filter((r) => r.companyId === companyId)
        .filter((r) => {
          const d = new Date(r.date).getTime();
          return !Number.isNaN(d) && d >= from && d <= to;
        })
        .map(clone),
    );
  }

  async listByEmployee(employeeId: string, options: QueryOptions = {}) {
    const source = this.items.filter((r) => r.employeeId === employeeId);
    return delay(this.paginate(source, options));
  }

  async findOpenRecord(employeeId: string) {
    const found = this.items.find(
      (r) => r.employeeId === employeeId && r.status !== 'Ausgestempelt',
    );
    return delay(found ? clone(found) : null);
  }

  async purgeOlderThan(isoDate: string) {
    const cutoff = new Date(isoDate).getTime();
    const before = this.items.length;
    this.items = this.items.filter((r) => new Date(r.date).getTime() >= cutoff);
    return delay(before - this.items.length);
  }
}

class MemoryLeaveRepository extends MemoryRepository<LeaveRequest> implements LeaveRepository {
  constructor() {
    super(initialLeaveRequests, 'leave');
  }
  async listByEmployee(employeeId: string) {
    return delay(this.items.filter((l) => l.employeeId === employeeId).map(clone));
  }
  async listPending(companyId: string) {
    return delay(
      this.items.filter((l) => l.companyId === companyId && l.status === 'Ausstehend').map(clone),
    );
  }
}

class MemoryPayrollRepository extends MemoryRepository<PayrollRecord> implements PayrollRepository {
  constructor() {
    super(initialPayrolls, 'pay');
  }
  async listByMonth(companyId: string, month: string) {
    return delay(
      this.items.filter((p) => p.companyId === companyId && p.month === month).map(clone),
    );
  }
  async listByEmployee(employeeId: string) {
    return delay(this.items.filter((p) => p.employeeId === employeeId).map(clone));
  }
}

class MemoryProjectRepository extends MemoryRepository<Project> implements ProjectRepository {
  constructor() {
    super(initialProjects, 'proj');
  }
}

class MemoryTaskRepository extends MemoryRepository<TaskItem> implements TaskRepository {
  constructor() {
    super(initialTasks, 'task');
  }
  async listByProject(projectId: string) {
    return delay(this.items.filter((t) => t.projectId === projectId).map(clone));
  }
}

class MemoryChatRepository implements ChatRepository {
  private channels: ChatChannel[] = clone(initialChannels);
  private messages: ChatMessage[] = clone(initialMessages);

  async listChannels(companyId: string) {
    return delay(this.channels.filter((c) => c.companyId === companyId).map(clone));
  }

  async listMessages(channelId: string, options: QueryOptions = {}) {
    const source = this.messages.filter((m) => m.channelId === channelId);
    const offset = options.offset ?? 0;
    const limit = options.limit ?? 50;
    return delay({
      items: source.slice(offset, offset + limit).map(clone),
      total: source.length,
      offset,
      limit,
    });
  }

  async listDirectMessages(userId: string, otherUserId: string) {
    return delay(
      this.messages
        .filter(
          (m) =>
            (m.senderId === userId && m.directRecipientId === otherUserId) ||
            (m.senderId === otherUserId && m.directRecipientId === userId),
        )
        .map(clone),
    );
  }

  async sendMessage(data: Omit<ChatMessage, 'id'>) {
    const created = { ...data, id: newId('msg') } as ChatMessage;
    this.messages = [...this.messages, created];
    return delay(clone(created));
  }
}

class MemoryShiftRepository extends MemoryRepository<ShiftRecord> implements ShiftRepository {
  constructor() {
    super(initialShifts, 'shift');
  }
  async listByWeek(companyId: string, weekStartIso: string) {
    const start = new Date(weekStartIso).getTime();
    const end = start + 7 * 86_400_000;
    return delay(
      this.items
        .filter((s) => s.companyId === companyId)
        .filter((s) => {
          const d = new Date(s.date).getTime();
          return !Number.isNaN(d) && d >= start && d < end;
        })
        .map(clone),
    );
  }
}

class MemoryDocumentRepository
  extends MemoryRepository<DocumentRecord>
  implements DocumentRepository
{
  constructor() {
    super(initialDocuments, 'doc');
  }
  async listByEmployee(employeeId: string) {
    return delay(this.items.filter((d) => d.employeeId === employeeId).map(clone));
  }
}

class MemoryNotificationRepository
  extends MemoryRepository<NotificationItem>
  implements NotificationRepository
{
  constructor() {
    super(initialNotifications, 'notif');
  }
  async markRead(id: string) {
    this.items = this.items.map((n) => (n.id === id ? { ...n, read: true } : n));
    await delay(null);
  }
  async markAllRead(companyId: string) {
    this.items = this.items.map((n) => (n.companyId === companyId ? { ...n, read: true } : n));
    await delay(null);
  }
  async countUnread(companyId: string) {
    return delay(this.items.filter((n) => n.companyId === companyId && !n.read).length);
  }
}

/** Fertig verdrahtete Speicher-Datenquelle. */
export const createMemoryDataSource = (): DataSource => ({
  companies: new MemoryCompanyRepository(),
  employees: new MemoryEmployeeRepository(),
  timeRecords: new MemoryTimeRecordRepository(),
  leaves: new MemoryLeaveRepository(),
  payrolls: new MemoryPayrollRepository(),
  projects: new MemoryProjectRepository(),
  tasks: new MemoryTaskRepository(),
  chat: new MemoryChatRepository(),
  shifts: new MemoryShiftRepository(),
  documents: new MemoryDocumentRepository(),
  notifications: new MemoryNotificationRepository(),
});
