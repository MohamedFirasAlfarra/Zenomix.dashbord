export type Language = 'de' | 'en' | 'ar';

export type UserRole = 'Admin' | 'Manager' | 'Mitarbeiter' | 'Buchhalter';

export type EmploymentType = 'Vollzeit' | 'Teilzeit' | 'Minijob' | 'Werkstudent' | 'Freelance';

export type EmployeeStatus = 'Aktiv' | 'In Urlaub' | 'Krank' | 'Abwesend';

export interface Company {
  id: string;
  name: string;
  code: string;
  industry: string;
  registrationNumber: string;
  taxId: string;
  address: string;
  city: string;
  country: string;
  postalCode: string;
  phone: string;
  email: string;
  website: string;
  logo: string;
  employeeCount: number;
  active: boolean;
  gpsGeofence?: {
    latitude: number;
    longitude: number;
    radiusMeters: number;
    address: string;
  };
}

export interface Employee {
  id: string;
  companyId: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar: string;
  role: UserRole;
  department: string;
  position: string;
  startDate: string;
  salary: number; // monthly gross in EUR
  employmentType: EmploymentType;
  status: EmployeeStatus;
  phone: string;
  address: string;
  taxClass: string;
  iban: string;
  socialSecurityNumber: string;
  vacationDaysTotal: number;
  vacationDaysUsed: number;
  emergencyContact: {
    name: string;
    relation: string;
    phone: string;
  };
}

export interface GPSCoordinate {
  latitude: number;
  longitude: number;
  accuracy: number;
  address?: string;
  verified: boolean;
}

export type TimeClockStatus = 'Ausgestempelt' | 'Eingestempelt' | 'Pause';

export interface TimeRecord {
  id: string;
  companyId: string;
  employeeId: string;
  employeeName: string;
  date: string; // YYYY-MM-DD
  clockIn: string; // HH:mm:ss
  clockOut?: string; // HH:mm:ss
  breakMinutes: number;
  totalHours: number;
  overtimeHours: number;
  status: TimeClockStatus;
  gpsClockIn?: GPSCoordinate;
  gpsClockOut?: GPSCoordinate;
  notes?: string;
}

export type LeaveType = 'Urlaub' | 'Krankheit' | 'Sonderurlaub' | 'Elternzeit' | 'Fortbildung';
export type LeaveStatus = 'Ausstehend' | 'Genehmigt' | 'Abgelehnt';

export interface LeaveRequest {
  id: string;
  companyId: string;
  employeeId: string;
  employeeName: string;
  employeeAvatar: string;
  employeeDepartment: string;
  type: LeaveType;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  totalDays: number;
  reason: string;
  status: LeaveStatus;
  appliedAt: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  attachmentName?: string;
}

export type PayrollStatus = 'Entwurf' | 'Freigegeben' | 'Bezahlt';

export interface PayrollRecord {
  id: string;
  companyId: string;
  employeeId: string;
  employeeName: string;
  employeeRole: string;
  department: string;
  month: string; // "2025-08"
  year: number;
  grossSalary: number;
  netSalary: number;
  wageTax: number; // Lohnsteuer
  solidaritySurcharge: number; // Solidaritätszuschlag
  churchTax: number; // Kirchensteuer
  healthInsurance: number; // Krankenversicherung (Employee share)
  pensionInsurance: number; // Rentenversicherung
  careInsurance: number; // Pflegeversicherung
  unemploymentInsurance: number; // Arbeitslosenversicherung
  employerContributions: number; // Arbeitgeberanteil Gesamt
  bonuses: number;
  deductions: number;
  status: PayrollStatus;
  paymentDate?: string;
  payoutMethod: string;
  pdfGenerated: boolean;
  uploadedFileName?: string;
}

export interface Project {
  id: string;
  companyId: string;
  title: string;
  description: string;
  department: string;
  status: 'Planung' | 'Aktiv' | 'Abgeschlossen' | 'Pausiert';
  progress: number;
  deadline: string;
  teamMembers: string[]; // employeeIds
}

export type TaskPriority = 'Dringend' | 'Hoch' | 'Normal' | 'Niedrig';
export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';

export interface TaskItem {
  id: string;
  companyId: string;
  projectId?: string;
  projectName?: string;
  title: string;
  description: string;
  assigneeId: string;
  assigneeName: string;
  assigneeAvatar: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  tags: string[];
  checklist: {
    id: string;
    text: string;
    completed: boolean;
  }[];
}

export interface ChatChannel {
  id: string;
  companyId: string;
  name: string;
  description: string;
  isPrivate: boolean;
  iconName: string;
  unreadCount: number;
}

export interface ChatMessage {
  id: string;
  companyId: string;
  channelId?: string; // if channel message
  directRecipientId?: string; // if DM
  senderId: string;
  senderName: string;
  senderAvatar: string;
  senderRole: UserRole;
  content: string;
  timestamp: string;
  attachment?: {
    name: string;
    size: string;
    type: string;
  };
}

export type ShiftType = 'Frühschicht' | 'Spätschicht' | 'Nachtschicht' | 'Bereitschaft' | 'Tagschicht';

export interface ShiftRecord {
  id: string;
  companyId: string;
  employeeId: string;
  employeeName: string;
  employeeAvatar: string;
  department: string;
  date: string; // YYYY-MM-DD
  shiftType: ShiftType;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  hours: number;
  location: string;
  notes?: string;
  status: 'Geplant' | 'Bestätigt' | 'Abgeschlossen';
}

export type DocumentCategory = 
  | 'Arbeitsvertrag'
  | 'Gehaltsabrechnung'
  | 'AU-Bescheinigung'
  | 'Zertifikat'
  | 'Steuerunterlage'
  | 'Datenschutz & Richtlinien'
  | 'Sonstiges';

export interface DocumentRecord {
  id: string;
  companyId: string;
  employeeId?: string;
  employeeName?: string;
  title: string;
  category: DocumentCategory;
  fileName: string;
  fileSize: string;
  fileType: string;
  uploadDate: string;
  expiryDate?: string;
  status: 'Gültig' | 'Läuft bald ab' | 'Archiviert';
  tags: string[];
  description?: string;
}

export interface NotificationItem {
  id: string;
  companyId: string;
  /**
   * Übersetzungsschlüssel statt fertiger Text.
   *
   * Vorher standen hier deutsche Sätze. Dadurch blieben Benachrichtigungen
   * auch bei Umschaltung auf Englisch oder Arabisch deutsch – genau der
   * Effekt, den man in der Oberfläche gesehen hat.
   *
   * `titleParams` / `descriptionParams` füllen Platzhalter wie {name}.
   * Wichtig fürs Arabische: Sätze dürfen nicht aus Fragmenten
   * zusammengesetzt werden, sonst stimmt die Wortstellung nicht.
   */
  titleKey: string;
  descriptionKey: string;
  titleParams?: Record<string, string | number>;
  descriptionParams?: Record<string, string | number>;
  type: 'leave' | 'payroll' | 'shift' | 'task' | 'gps' | 'system';
  /** Zeitpunkt als ISO-String – die Anzeige wird je Sprache formatiert. */
  timestamp: string;
  read: boolean;
  linkTab: string;
}
