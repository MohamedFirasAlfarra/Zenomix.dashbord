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
} from '../types';

/**
 * DATENSCHICHT – VERTRÄGE (REPOSITORY-MUSTER)
 * =============================================================
 * Hier steht ausschließlich, WAS die Anwendung an Daten braucht –
 * nicht, WOHER sie kommen.
 *
 * Der Zweck ist konkret: Solange die Ansichten nur diese Schnittstellen
 * kennen, lässt sich die Umstellung von Demodaten auf PostgreSQL
 * vollziehen, ohne eine einzige Komponente anzufassen. Getauscht wird
 * nur die Implementierung in data/index.ts.
 *
 * Alle Methoden sind bewusst `async`, obwohl die Speicher-Variante
 * synchron arbeiten könnte. Wäre die Schnittstelle synchron, müsste
 * beim Wechsel auf HTTP jeder Aufrufer umgeschrieben werden – genau das
 * soll dieses Muster verhindern.
 *
 * MANDANTENTRENNUNG: Jede Abfrage erhält die companyId als Parameter.
 * Ein Repository darf niemals Daten mehrerer Mandanten vermischen.
 * Serverseitig gehört zusätzlich Row Level Security in PostgreSQL dazu
 * – die Prüfung hier ist Komfort, keine Sicherheitsgrenze.
 */

/** Basisvertrag für alle mandantengebundenen Datenbestände. */
export interface Repository<T> {
  listByCompany(companyId: string): Promise<T[]>;
  findById(id: string): Promise<T | null>;
  create(data: Omit<T, 'id'>): Promise<T>;
  update(id: string, patch: Partial<T>): Promise<T | null>;
  remove(id: string): Promise<boolean>;
}

/** Seitenweise Abfrage – wird gebraucht, sobald echte Datenmengen anfallen. */
export interface Page<T> {
  items: T[];
  total: number;
  offset: number;
  limit: number;
}

export interface QueryOptions {
  offset?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}

// ---------------------------------------------------------------
// Fachliche Repositories
// ---------------------------------------------------------------

export interface CompanyRepository {
  list(): Promise<Company[]>;
  findById(id: string): Promise<Company | null>;
  create(data: Omit<Company, 'id'>): Promise<Company>;
  update(id: string, patch: Partial<Company>): Promise<Company | null>;
}

export interface EmployeeRepository extends Repository<Employee> {
  /**
   * Seitenweise Suche. Bei mehreren tausend Beschäftigten ist das
   * vollständige Laden in den Browser keine Option mehr.
   */
  search(companyId: string, options: QueryOptions): Promise<Page<Employee>>;
  countByCompany(companyId: string): Promise<number>;
}

export interface TimeRecordRepository extends Repository<TimeRecord> {
  /** Zeitraum-Abfrage – die Grundlage für Auswertungen und Nachweise. */
  listByPeriod(companyId: string, fromIso: string, toIso: string): Promise<TimeRecord[]>;
  listByEmployee(employeeId: string, options?: QueryOptions): Promise<Page<TimeRecord>>;
  /** Offener Datensatz einer Person (eingestempelt, noch nicht ausgestempelt). */
  findOpenRecord(employeeId: string): Promise<TimeRecord | null>;
  /**
   * Löschung nach Ablauf der Aufbewahrungsfrist (§ 16 Abs. 2 ArbZG).
   * Gibt die Anzahl gelöschter Datensätze zurück.
   */
  purgeOlderThan(isoDate: string): Promise<number>;
}

export interface LeaveRepository extends Repository<LeaveRequest> {
  listByEmployee(employeeId: string): Promise<LeaveRequest[]>;
  listPending(companyId: string): Promise<LeaveRequest[]>;
}

export interface PayrollRepository extends Repository<PayrollRecord> {
  listByMonth(companyId: string, month: string): Promise<PayrollRecord[]>;
  listByEmployee(employeeId: string): Promise<PayrollRecord[]>;
}

export interface ProjectRepository extends Repository<Project> {}
export interface TaskRepository extends Repository<TaskItem> {
  listByProject(projectId: string): Promise<TaskItem[]>;
}

export interface ChatRepository {
  listChannels(companyId: string): Promise<ChatChannel[]>;
  listMessages(channelId: string, options?: QueryOptions): Promise<Page<ChatMessage>>;
  listDirectMessages(userId: string, otherUserId: string): Promise<ChatMessage[]>;
  sendMessage(data: Omit<ChatMessage, 'id'>): Promise<ChatMessage>;
}

export interface ShiftRepository extends Repository<ShiftRecord> {
  listByWeek(companyId: string, weekStartIso: string): Promise<ShiftRecord[]>;
}

export interface DocumentRepository extends Repository<DocumentRecord> {
  listByEmployee(employeeId: string): Promise<DocumentRecord[]>;
}

export interface NotificationRepository extends Repository<NotificationItem> {
  markRead(id: string): Promise<void>;
  markAllRead(companyId: string): Promise<void>;
  countUnread(companyId: string): Promise<number>;
}

/**
 * Sammelcontainer.
 * Anwendungscode fordert immer diesen Container an, niemals eine
 * konkrete Implementierung.
 */
export interface DataSource {
  companies: CompanyRepository;
  employees: EmployeeRepository;
  timeRecords: TimeRecordRepository;
  leaves: LeaveRepository;
  payrolls: PayrollRepository;
  projects: ProjectRepository;
  tasks: TaskRepository;
  chat: ChatRepository;
  shifts: ShiftRepository;
  documents: DocumentRepository;
  notifications: NotificationRepository;
}
