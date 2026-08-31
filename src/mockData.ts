import { 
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
  NotificationItem 
} from './types';
import { initialsAvatar } from './utils/avatar';

export const initialCompanies: Company[] = [
  {
    id: 'comp-1',
    name: 'Zenomix Solutions GmbH',
    code: 'ZNX-DE-01',
    industry: 'HR & Personaldienstleistungen',
    registrationNumber: 'HRB 248910 B (AG Charlottenburg)',
    taxId: 'DE318920491',
    address: 'Friedrichstraße 140',
    city: 'Berlin',
    postalCode: '10117',
    country: 'Deutschland',
    phone: '+49 (0) 30 8920 4400',
    email: 'info@zenomix.de',
    website: 'https://zenomix.de',
    logo: 'building',
    employeeCount: 48,
    active: true,
    gpsGeofence: {
      latitude: 52.5186,
      longitude: 13.3889,
      radiusMeters: 250,
      address: 'Friedrichstraße 140, 10117 Berlin, Deutschland'
    }
  },
  {
    id: 'comp-2',
    name: 'Zenomix Care & Logistics Nord',
    code: 'ZNX-LOG-02',
    industry: 'Logistik, Pflege & Sicherheitsdienste',
    registrationNumber: 'HRB 198231 (AG Hamburg)',
    taxId: 'DE892301948',
    address: 'Speicherstadt Kehrwieder 8',
    city: 'Hamburg',
    postalCode: '20457',
    country: 'Deutschland',
    phone: '+49 (0) 40 4719 3200',
    email: 'nord@zenomix.de',
    website: 'https://zenomix.de/logistics',
    logo: 'truck',
    employeeCount: 112,
    active: true,
    gpsGeofence: {
      latitude: 53.5438,
      longitude: 9.9875,
      radiusMeters: 300,
      address: 'Kehrwieder 8, 20457 Hamburg, Deutschland'
    }
  },
  {
    id: 'comp-3',
    name: 'Zenomix Engineering & IT Services',
    code: 'ZNX-TECH-03',
    industry: 'IT-Personalvermittlung & Tech Consulting',
    registrationNumber: 'HRB 382910 (AG München)',
    taxId: 'DE992817263',
    address: 'Leopoldstraße 154',
    city: 'München',
    postalCode: '80804',
    country: 'Deutschland',
    phone: '+49 (0) 89 2039 1100',
    email: 'tech@zenomix.de',
    website: 'https://zenomix.de/tech',
    logo: 'bolt',
    employeeCount: 34,
    active: true,
    gpsGeofence: {
      latitude: 48.1722,
      longitude: 11.5864,
      radiusMeters: 200,
      address: 'Leopoldstraße 154, 80804 München, Deutschland'
    }
  }
];

export const initialEmployees: Employee[] = [
  {
    id: 'emp-1',
    companyId: 'comp-1',
    firstName: 'Dr. Thomas',
    lastName: 'Weber',
    email: 'thomas.weber@zenomix.de',
    avatar: initialsAvatar('Dr. Thomas', 'Weber'),
    role: 'Admin',
    department: 'Geschäftsführung',
    position: 'Managing Director & Head of HR',
    startDate: '2021-01-15',
    salary: 8200,
    employmentType: 'Vollzeit',
    status: 'Aktiv',
    phone: '+49 171 2938471',
    address: 'Kantstraße 45, 10625 Berlin',
    taxClass: 'I',
    iban: 'DE44 1005 0000 1092 8374 01',
    socialSecurityNumber: '65 150175 W 001',
    vacationDaysTotal: 30,
    vacationDaysUsed: 8,
    emergencyContact: {
      name: 'Sabine Weber',
      relation: 'Ehepartnerin',
      phone: '+49 171 9928371'
    }
  },
  {
    id: 'emp-2',
    companyId: 'comp-1',
    firstName: 'Sarah',
    lastName: 'Becker',
    email: 'sarah.becker@zenomix.de',
    avatar: initialsAvatar('Sarah', 'Becker'),
    role: 'Manager',
    department: 'Personalmanagement & Operations',
    position: 'Senior HR Operations Manager',
    startDate: '2022-03-01',
    salary: 5800,
    employmentType: 'Vollzeit',
    status: 'Aktiv',
    phone: '+49 172 8847192',
    address: 'Kollwitzstraße 22, 10405 Berlin',
    taxClass: 'IV',
    iban: 'DE89 1007 0000 0987 6543 21',
    socialSecurityNumber: '65 010385 B 012',
    vacationDaysTotal: 30,
    vacationDaysUsed: 12,
    emergencyContact: {
      name: 'Michael Becker',
      relation: 'Ehemann',
      phone: '+49 172 1199228'
    }
  },
  {
    id: 'emp-3',
    companyId: 'comp-1',
    firstName: 'Elena',
    lastName: 'Rostova',
    email: 'elena.rostova@zenomix.de',
    avatar: initialsAvatar('Elena', 'Rostova'),
    role: 'Buchhalter',
    department: 'Finanzen & Payroll',
    position: 'Senior Lohn- & Finanzbuchhalterin',
    startDate: '2022-06-15',
    salary: 5200,
    employmentType: 'Vollzeit',
    status: 'Aktiv',
    phone: '+49 176 3928172',
    address: 'Prenzlauer Allee 180, 10405 Berlin',
    taxClass: 'I',
    iban: 'DE12 1002 0000 0123 4567 89',
    socialSecurityNumber: '65 150688 R 045',
    vacationDaysTotal: 28,
    vacationDaysUsed: 6,
    emergencyContact: {
      name: 'Dmitri Rostov',
      relation: 'Bruder',
      phone: '+49 176 9988776'
    }
  },
  {
    id: 'emp-4',
    companyId: 'comp-1',
    firstName: 'Lukas',
    lastName: 'Meyer',
    email: 'lukas.meyer@zenomix.de',
    avatar: initialsAvatar('Lukas', 'Meyer'),
    role: 'Mitarbeiter',
    department: 'Recruiting & Personaldienst',
    position: 'Talent Acquisition & Client Specialist',
    startDate: '2023-04-01',
    salary: 4100,
    employmentType: 'Vollzeit',
    status: 'Aktiv',
    phone: '+49 173 4819203',
    address: 'Bergmannstraße 102, 10961 Berlin',
    taxClass: 'I',
    iban: 'DE33 1001 0010 9988 7766 55',
    socialSecurityNumber: '65 010492 M 078',
    vacationDaysTotal: 28,
    vacationDaysUsed: 14,
    emergencyContact: {
      name: 'Karin Meyer',
      relation: 'Mutter',
      phone: '+49 173 5544332'
    }
  },
  {
    id: 'emp-5',
    companyId: 'comp-1',
    firstName: 'Tariq',
    lastName: 'Al-Sayed',
    email: 'tariq.alsayed@zenomix.de',
    avatar: initialsAvatar('Tariq', 'Al-Sayed'),
    role: 'Mitarbeiter',
    department: 'Schichtdienst & Disposition',
    position: 'Disponent & Kundenbetreuer',
    startDate: '2023-08-15',
    salary: 3900,
    employmentType: 'Vollzeit',
    status: 'Aktiv',
    phone: '+49 174 9182736',
    address: 'Warschauer Str. 64, 10243 Berlin',
    taxClass: 'III',
    iban: 'DE55 1009 0000 4455 6677 88',
    socialSecurityNumber: '65 150890 A 099',
    vacationDaysTotal: 28,
    vacationDaysUsed: 5,
    emergencyContact: {
      name: 'Nour Al-Sayed',
      relation: 'Ehefrau',
      phone: '+49 174 1239874'
    }
  },
  {
    id: 'emp-6',
    companyId: 'comp-1',
    firstName: 'Julia',
    lastName: 'Schneider',
    email: 'julia.schneider@zenomix.de',
    avatar: initialsAvatar('Julia', 'Schneider'),
    role: 'Mitarbeiter',
    department: 'Marketing & Employer Branding',
    position: 'Brand & Communication Manager',
    startDate: '2023-11-01',
    salary: 4300,
    employmentType: 'Vollzeit',
    status: 'In Urlaub',
    phone: '+49 175 8827361',
    address: 'Kastanienallee 34, 10435 Berlin',
    taxClass: 'I',
    iban: 'DE77 1004 0000 8877 6655 44',
    socialSecurityNumber: '65 011195 S 033',
    vacationDaysTotal: 30,
    vacationDaysUsed: 18,
    emergencyContact: {
      name: 'Jan Schneider',
      relation: 'Bruder',
      phone: '+49 175 3322114'
    }
  }
];

export const initialTimeRecords: TimeRecord[] = [
  {
    id: 'tr-1',
    companyId: 'comp-1',
    employeeId: 'emp-1',
    employeeName: 'Dr. Thomas Weber',
    date: '2026-08-24',
    clockIn: '08:15:00',
    breakMinutes: 30,
    totalHours: 7.25,
    overtimeHours: 0.25,
    status: 'Eingestempelt',
    gpsClockIn: {
      latitude: 52.5186,
      longitude: 13.3889,
      accuracy: 8,
      address: 'Friedrichstraße 140, 10117 Berlin',
      verified: true
    }
  },
  {
    id: 'tr-2',
    companyId: 'comp-1',
    employeeId: 'emp-2',
    employeeName: 'Sarah Becker',
    date: '2026-08-24',
    clockIn: '08:00:00',
    breakMinutes: 45,
    totalHours: 7.5,
    overtimeHours: 0.5,
    status: 'Eingestempelt',
    gpsClockIn: {
      latitude: 52.5187,
      longitude: 13.3891,
      accuracy: 12,
      address: 'Friedrichstraße 140, 10117 Berlin',
      verified: true
    }
  },
  {
    id: 'tr-3',
    companyId: 'comp-1',
    employeeId: 'emp-3',
    employeeName: 'Elena Rostova',
    date: '2026-08-24',
    clockIn: '08:45:00',
    breakMinutes: 30,
    totalHours: 6.75,
    overtimeHours: 0.0,
    status: 'Pause',
    gpsClockIn: {
      latitude: 52.5185,
      longitude: 13.3888,
      accuracy: 6,
      address: 'Friedrichstraße 140, 10117 Berlin',
      verified: true
    }
  },
  {
    id: 'tr-4',
    companyId: 'comp-1',
    employeeId: 'emp-4',
    employeeName: 'Lukas Meyer',
    date: '2026-08-24',
    clockIn: '09:00:00',
    breakMinutes: 0,
    totalHours: 6.5,
    overtimeHours: 0.0,
    status: 'Eingestempelt',
    gpsClockIn: {
      latitude: 52.5188,
      longitude: 13.3890,
      accuracy: 10,
      address: 'Friedrichstraße 140, 10117 Berlin',
      verified: true
    }
  },
  {
    id: 'tr-5',
    companyId: 'comp-1',
    employeeId: 'emp-5',
    employeeName: 'Tariq Al-Sayed',
    date: '2026-08-24',
    clockIn: '06:00:00',
    clockOut: '14:30:00',
    breakMinutes: 30,
    totalHours: 8.0,
    overtimeHours: 0.0,
    status: 'Ausgestempelt',
    gpsClockIn: {
      latitude: 52.5186,
      longitude: 13.3889,
      accuracy: 15,
      address: 'Friedrichstraße 140, 10117 Berlin',
      verified: true
    },
    gpsClockOut: {
      latitude: 52.5186,
      longitude: 13.3889,
      accuracy: 14,
      address: 'Friedrichstraße 140, 10117 Berlin',
      verified: true
    }
  }
];

export const initialLeaveRequests: LeaveRequest[] = [
  {
    id: 'leave-1',
    companyId: 'comp-1',
    employeeId: 'emp-4',
    employeeName: 'Lukas Meyer',
    employeeAvatar: initialsAvatar('Lukas', 'Meyer'),
    employeeDepartment: 'Recruiting & Personaldienst',
    type: 'Urlaub',
    startDate: '2026-09-01',
    endDate: '2026-09-10',
    totalDays: 8,
    reason: 'Jahresurlaub mit Familie in Süditalien',
    status: 'Ausstehend',
    appliedAt: '2026-08-20'
  },
  {
    id: 'leave-2',
    companyId: 'comp-1',
    employeeId: 'emp-5',
    employeeName: 'Tariq Al-Sayed',
    employeeAvatar: initialsAvatar('Tariq', 'Al-Sayed'),
    employeeDepartment: 'Schichtdienst & Disposition',
    type: 'Sonderurlaub',
    startDate: '2026-09-15',
    endDate: '2026-09-16',
    totalDays: 2,
    reason: 'Wohnungswechsel & behördliche Ummeldung',
    status: 'Ausstehend',
    appliedAt: '2026-08-22'
  },
  {
    id: 'leave-3',
    companyId: 'comp-1',
    employeeId: 'emp-6',
    employeeName: 'Julia Schneider',
    employeeAvatar: initialsAvatar('Julia', 'Schneider'),
    employeeDepartment: 'Marketing & Employer Branding',
    type: 'Urlaub',
    startDate: '2026-08-18',
    endDate: '2026-08-29',
    totalDays: 10,
    reason: 'Sommerurlaub Spanien',
    status: 'Genehmigt',
    appliedAt: '2026-07-28',
    approvedBy: 'Dr. Thomas Weber',
    approvedAt: '2026-07-30'
  },
  {
    id: 'leave-4',
    companyId: 'comp-1',
    employeeId: 'emp-3',
    employeeName: 'Elena Rostova',
    employeeAvatar: initialsAvatar('Elena', 'Rostova'),
    employeeDepartment: 'Finanzen & Payroll',
    type: 'Fortbildung',
    startDate: '2026-10-05',
    endDate: '2026-10-07',
    totalDays: 3,
    reason: 'Zertifizierung: DATEV Lohn & Gehalt Masterclass 2026',
    status: 'Genehmigt',
    appliedAt: '2026-08-10',
    approvedBy: 'Sarah Becker',
    approvedAt: '2026-08-12'
  }
];

/**
 * ENTGELTABRECHNUNG (vereinfachtes Modell)
 * -------------------------------------------------------------
 * Korrigierte Fehler gegenüber der Vorversion:
 *
 *  1. BEITRAGSBEMESSUNGSGRENZEN (BBG) fehlten komplett.
 *     Vorher wurden Sozialabgaben auf das volle Bruttogehalt gerechnet.
 *     Bei 8.200 € brutto ergab das rund 100 € zu viel allein bei KV/PV.
 *     Jetzt: KV/PV bis 5.512,50 €, RV/ALV bis 8.050 € (monatlich, West).
 *
 *  2. SOLIDARITÄTSZUSCHLAG war an das Bruttogehalt gekoppelt
 *     (gross > 5500). Richtig ist die Freigrenze auf die LOHNSTEUER
 *     (§ 3 SolzG), zzgl. Milderungszone.
 *
 *  3. PFLEGEVERSICHERUNG ohne Kinderlosenzuschlag (§ 55 Abs. 3 SGB XI).
 *     Jetzt als Parameter abbildbar.
 *
 *  4. ARBEITGEBERANTEIL enthielt eine erfundene Pauschale von 1,2 %.
 *     Jetzt: paritätische Anteile + Umlagen U1/U2/Insolvenzgeld.
 *
 * ⚠️ WICHTIG: Dies bleibt ein NÄHERUNGSMODELL für die Demo-Oberfläche.
 *    Eine rechtsverbindliche Abrechnung erfordert ein zertifiziertes
 *    Verfahren nach § 28b SGB IV (ITSG-Zertifizierung) mit den amtlichen
 *    Programmablaufplänen des BMF. Niemals produktiv zur Lohnzahlung nutzen.
 */

/** Beitragsbemessungsgrenzen, monatlich (West) */
const BBG_KV_PV = 5512.5;
const BBG_RV_ALV = 8050;

/** Beitragssätze – Arbeitnehmeranteil */
const RATE_KV_BASE = 0.073;      // 7,3 %
const RATE_KV_ZUSATZ = 0.0085;   // durchschn. Zusatzbeitrag, hälftig
const RATE_PV = 0.018;           // 1,8 %
const RATE_PV_CHILDLESS = 0.006; // Zuschlag Kinderlose ab 23 J.
const RATE_RV = 0.093;           // 9,3 %
const RATE_ALV = 0.013;          // 1,3 %

/** Umlagen (nur Arbeitgeber) */
const RATE_U1 = 0.011;
const RATE_U2 = 0.0044;
const RATE_INSOLVENZ = 0.0015;

/** Solidaritätszuschlag: Freigrenze bezogen auf die monatliche Lohnsteuer */
const SOLI_RATE = 0.055;
const SOLI_FREIGRENZE_MONAT = 1530;
const SOLI_MILDERUNG_FAKTOR = 0.119;

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Beitragspflichtiges Entgelt = min(Brutto, jeweilige BBG) */
const capped = (gross: number, limit: number) => Math.min(gross, limit);

export interface PayrollOptions {
  /** Kinderlos und mindestens 23 Jahre alt -> PV-Zuschlag */
  childless?: boolean;
  /** Kirchensteuerpflichtig (8 % in BY/BW, sonst 9 %) */
  churchTaxRate?: number;
  bonuses?: number;
  otherDeductions?: number;
}

export function calculateGermanPayroll(
  gross: number,
  role: string,
  name: string,
  empId: string,
  companyId: string,
  month = '2026-08',
  dept = 'Personal',
  options: PayrollOptions = {},
): PayrollRecord {
  const { childless = false, churchTaxRate = 0, bonuses = 0, otherDeductions = 0 } = options;

  const grossTotal = round2(gross + bonuses);

  // --- Lohnsteuer (Näherung; ersetzt keinen amtlichen Programmablaufplan) ---
  const wageTax = round2(grossTotal * 0.185);

  // --- Solidaritätszuschlag mit Freigrenze und Milderungszone (§ 3 SolzG) ---
  let solidaritySurcharge = 0;
  if (wageTax > SOLI_FREIGRENZE_MONAT) {
    const full = wageTax * SOLI_RATE;
    const milderung = (wageTax - SOLI_FREIGRENZE_MONAT) * SOLI_MILDERUNG_FAKTOR;
    solidaritySurcharge = round2(Math.min(full, milderung));
  }

  // --- Kirchensteuer auf die Lohnsteuer ---
  const churchTax = round2(wageTax * churchTaxRate);

  // --- Sozialversicherung mit Beitragsbemessungsgrenzen ---
  const baseKvPv = capped(grossTotal, BBG_KV_PV);
  const baseRvAlv = capped(grossTotal, BBG_RV_ALV);

  const healthInsurance = round2(baseKvPv * (RATE_KV_BASE + RATE_KV_ZUSATZ));
  const careInsurance = round2(baseKvPv * (RATE_PV + (childless ? RATE_PV_CHILDLESS : 0)));
  const pensionInsurance = round2(baseRvAlv * RATE_RV);
  const unemploymentInsurance = round2(baseRvAlv * RATE_ALV);

  const totalDeductions = round2(
    wageTax +
      solidaritySurcharge +
      churchTax +
      healthInsurance +
      pensionInsurance +
      careInsurance +
      unemploymentInsurance +
      otherDeductions,
  );

  const netSalary = round2(grossTotal - totalDeductions);

  // --- Arbeitgeberanteil: paritätisch + Umlagen ---
  const employerKv = round2(baseKvPv * (RATE_KV_BASE + RATE_KV_ZUSATZ));
  const employerPv = round2(baseKvPv * RATE_PV); // Zuschlag Kinderlose trägt der AN allein
  const employerRv = round2(baseRvAlv * RATE_RV);
  const employerAlv = round2(baseRvAlv * RATE_ALV);
  const umlagen = round2(grossTotal * (RATE_U1 + RATE_U2 + RATE_INSOLVENZ));

  const employerContributions = round2(
    employerKv + employerPv + employerRv + employerAlv + umlagen,
  );

  return {
    id: `pay-${empId}-${month}`,
    companyId,
    employeeId: empId,
    employeeName: name,
    employeeRole: role,
    department: dept,
    month,
    year: Number(month.split('-')[0]) || 2026,
    grossSalary: grossTotal,
    netSalary,
    wageTax,
    solidaritySurcharge,
    churchTax,
    healthInsurance,
    pensionInsurance,
    careInsurance,
    unemploymentInsurance,
    employerContributions,
    bonuses,
    deductions: otherDeductions,
    status: 'Freigegeben',
    paymentDate: '2026-08-28',
    payoutMethod: 'SEPA-Überweisung (IBAN)',
    pdfGenerated: true,
  };
}

export const initialPayrolls: PayrollRecord[] = [
  calculateGermanPayroll(8200, 'Admin', 'Dr. Thomas Weber', 'emp-1', 'comp-1', '2026-08', 'Geschäftsführung'),
  calculateGermanPayroll(5800, 'Manager', 'Sarah Becker', 'emp-2', 'comp-1', '2026-08', 'Personalmanagement & Operations'),
  calculateGermanPayroll(5200, 'Buchhalter', 'Elena Rostova', 'emp-3', 'comp-1', '2026-08', 'Finanzen & Payroll'),
  calculateGermanPayroll(4100, 'Mitarbeiter', 'Lukas Meyer', 'emp-4', 'comp-1', '2026-08', 'Recruiting & Personaldienst'),
  calculateGermanPayroll(3900, 'Mitarbeiter', 'Tariq Al-Sayed', 'emp-5', 'comp-1', '2026-08', 'Schichtdienst & Disposition'),
  calculateGermanPayroll(4300, 'Mitarbeiter', 'Julia Schneider', 'emp-6', 'comp-1', '2026-08', 'Marketing & Employer Branding'),
];

export const initialProjects: Project[] = [
  {
    id: 'proj-1',
    companyId: 'comp-1',
    title: 'Kunden-Onboarding Großkunde Klinikum Berlin',
    description: 'Bereitstellung von 35 Pflegefachkräften und Schichtplanabstimmung für Q3/Q4',
    department: 'Personalmanagement & Operations',
    status: 'Aktiv',
    progress: 75,
    deadline: '2026-09-15',
    teamMembers: ['emp-2', 'emp-4', 'emp-5']
  },
  {
    id: 'proj-2',
    companyId: 'comp-1',
    title: 'ISO 9001 & SCP Personaldienstleister Audit',
    description: 'Jährliche Rezertifizierung der Qualitätsmanagement- und Sicherheitsstandards',
    department: 'Geschäftsführung',
    status: 'Aktiv',
    progress: 45,
    deadline: '2026-10-30',
    teamMembers: ['emp-1', 'emp-2', 'emp-3']
  },
  {
    id: 'proj-3',
    companyId: 'comp-1',
    title: 'Digitaler Lohnschein-Rollout 2026',
    description: 'Vollständige Umstellung aller Mitarbeiter auf self-service PDF Gehaltsabrechnungen',
    department: 'Finanzen & Payroll',
    status: 'Abgeschlossen',
    progress: 100,
    deadline: '2026-08-01',
    teamMembers: ['emp-3', 'emp-1']
  }
];

export const initialTasks: TaskItem[] = [
  {
    id: 'task-1',
    companyId: 'comp-1',
    projectId: 'proj-1',
    projectName: 'Kunden-Onboarding Großkunde Klinikum Berlin',
    title: 'Sicherheitsbelehrungen & Impfnachweise prüfen',
    description: 'Vollständigkeitskontrolle aller Zertifikate für die 35 zugewiesenen Fachkräfte',
    assigneeId: 'emp-4',
    assigneeName: 'Lukas Meyer',
    assigneeAvatar: initialsAvatar('Lukas', 'Meyer'),
    priority: 'Dringend',
    status: 'in_progress',
    dueDate: '2026-08-26',
    tags: ['Compliance', 'Klinik', 'Zertifikate'],
    checklist: [
      { id: 'c1', text: 'Masernschutznachweise verifizieren', completed: true },
      { id: 'c2', text: 'Führungszeugnisse einpflegen', completed: true },
      { id: 'c3', text: 'Klinik-Schutzkleidung Größen erfassen', completed: false }
    ]
  },
  {
    id: 'task-2',
    companyId: 'comp-1',
    projectId: 'proj-1',
    projectName: 'Kunden-Onboarding Großkunde Klinikum Berlin',
    title: 'Schichtplan-Matrix September 2026 finalisieren',
    description: 'Früh-, Spät- und Nachtschichten mit Stationsleitung abstimmen',
    assigneeId: 'emp-5',
    assigneeName: 'Tariq Al-Sayed',
    assigneeAvatar: initialsAvatar('Tariq', 'Al-Sayed'),
    priority: 'Hoch',
    status: 'todo',
    dueDate: '2026-08-28',
    tags: ['Schichtplan', 'Disposition'],
    checklist: [
      { id: 'c4', text: 'Wochenenden verteilen', completed: false },
      { id: 'c5', text: 'Ruhezeiten nach ArbZG prüfen', completed: false }
    ]
  },
  {
    id: 'task-3',
    companyId: 'comp-1',
    projectId: 'proj-2',
    projectName: 'ISO 9001 Audit',
    title: 'Lohnabrechnungs-Monatsabschluss August 2026',
    description: 'Freigabe der SEPA-Zahlungsdatei und Meldung an Krankenkassen & Finanzamt',
    assigneeId: 'emp-3',
    assigneeName: 'Elena Rostova',
    assigneeAvatar: initialsAvatar('Elena', 'Rostova'),
    priority: 'Dringend',
    status: 'review',
    dueDate: '2026-08-27',
    tags: ['Payroll', 'Finanzen', 'Monatsabschluss'],
    checklist: [
      { id: 'c6', text: 'Beitragsnachweise übermitteln', completed: true },
      { id: 'c7', text: 'Lohnsteueranmeldung vorbereiten', completed: true },
      { id: 'c8', text: 'Zahlungsfreigabe durch GF einholen', completed: false }
    ]
  },
  {
    id: 'task-4',
    companyId: 'comp-1',
    title: 'Neue Arbeitsverträge für 4 Werkstudenten erstellen',
    description: 'Befristete Standard-Dienstverträge mit Immatrikulationsbescheinigung anfordern',
    assigneeId: 'emp-2',
    assigneeName: 'Sarah Becker',
    assigneeAvatar: initialsAvatar('Sarah', 'Becker'),
    priority: 'Normal',
    status: 'done',
    dueDate: '2026-08-22',
    tags: ['Verträge', 'HR'],
    checklist: [
      { id: 'c9', text: 'Vorlage anpassen', completed: true },
      { id: 'c10', text: 'Digitale Signatur via DocuSign auslösen', completed: true }
    ]
  }
];

export const initialChannels: ChatChannel[] = [
  {
    id: 'chan-1',
    companyId: 'comp-1',
    name: 'allgemein',
    description: 'Unternehmensweite Ankündigungen & News von Zenomix',
    isPrivate: false,
    iconName: 'Building2',
    unreadCount: 0
  },
  {
    id: 'chan-2',
    companyId: 'comp-1',
    name: 'personal-disposition',
    description: 'Schichtplanung, Krankmeldungen und spontane Vertretungen',
    isPrivate: false,
    iconName: 'Users',
    unreadCount: 2
  },
  {
    id: 'chan-3',
    companyId: 'comp-1',
    name: 'payroll-finanzen',
    description: 'Buchhaltung, Gehaltsfragen und Stundennachweise',
    isPrivate: true,
    iconName: 'BadgeEuro',
    unreadCount: 0
  }
];

export const initialMessages: ChatMessage[] = [
  {
    id: 'msg-1',
    companyId: 'comp-1',
    channelId: 'chan-1',
    senderId: 'emp-1',
    senderName: 'Dr. Thomas Weber',
    senderAvatar: initialsAvatar('Dr. Thomas', 'Weber'),
    senderRole: 'Admin',
    content: 'Guten Morgen zusammen! Willkommen in der neuen Zenomix HR-Plattform. Bitte denkt daran, eure Arbeitszeiten heute über das integrierte GPS-Modul zu erfassen.',
    timestamp: '08:15'
  },
  {
    id: 'msg-2',
    companyId: 'comp-1',
    channelId: 'chan-1',
    senderId: 'emp-2',
    senderName: 'Sarah Becker',
    senderAvatar: initialsAvatar('Sarah', 'Becker'),
    senderRole: 'Manager',
    content: 'Klasse Update! Die Urlaubsanträge für den September sind im System und können jetzt direkt mit 1-Klick genehmigt werden.',
    timestamp: '08:22'
  },
  {
    id: 'msg-3',
    companyId: 'comp-1',
    channelId: 'chan-2',
    senderId: 'emp-5',
    senderName: 'Tariq Al-Sayed',
    senderAvatar: initialsAvatar('Tariq', 'Al-Sayed'),
    senderRole: 'Mitarbeiter',
    content: 'Kurzes Update zur Frühschicht im Klinikum Berlin: Alle 8 Kräfte sind pünktlich vor Ort und haben per GPS eingecheckt.',
    timestamp: '08:35'
  },
  {
    id: 'msg-4',
    companyId: 'comp-1',
    channelId: 'chan-2',
    senderId: 'emp-4',
    senderName: 'Lukas Meyer',
    senderAvatar: initialsAvatar('Lukas', 'Meyer'),
    senderRole: 'Mitarbeiter',
    content: 'Top! Ich habe den Schichtnachweis als PDF in der Dokumentenverwaltung abgelegt.',
    timestamp: '08:42'
  }
];

export const initialShifts: ShiftRecord[] = [
  {
    id: 'shift-1',
    companyId: 'comp-1',
    employeeId: 'emp-5',
    employeeName: 'Tariq Al-Sayed',
    employeeAvatar: initialsAvatar('Tariq', 'Al-Sayed'),
    department: 'Schichtdienst & Disposition',
    date: '2026-08-24',
    shiftType: 'Frühschicht',
    startTime: '06:00',
    endTime: '14:30',
    hours: 8.5,
    location: 'Zentrale Berlin - Leitstelle',
    notes: 'Frühaufsicht & Personal-Check-in',
    status: 'Abgeschlossen'
  },
  {
    id: 'shift-2',
    companyId: 'comp-1',
    employeeId: 'emp-4',
    employeeName: 'Lukas Meyer',
    employeeAvatar: initialsAvatar('Lukas', 'Meyer'),
    department: 'Recruiting & Personaldienst',
    date: '2026-08-24',
    shiftType: 'Tagschicht',
    startTime: '09:00',
    endTime: '17:30',
    hours: 8.5,
    location: 'Büro Friedrichstraße',
    notes: 'Bewerberinterviews & Vertragserstellung',
    status: 'Bestätigt'
  },
  {
    id: 'shift-3',
    companyId: 'comp-1',
    employeeId: 'emp-5',
    employeeName: 'Tariq Al-Sayed',
    employeeAvatar: initialsAvatar('Tariq', 'Al-Sayed'),
    department: 'Schichtdienst & Disposition',
    date: '2026-08-25',
    shiftType: 'Spätschicht',
    startTime: '14:00',
    endTime: '22:30',
    hours: 8.5,
    location: 'Zentrale Berlin',
    notes: 'Kundennotdienst & Spätabdeckung',
    status: 'Geplant'
  },
  {
    id: 'shift-4',
    companyId: 'comp-1',
    employeeId: 'emp-2',
    employeeName: 'Sarah Becker',
    employeeAvatar: initialsAvatar('Sarah', 'Becker'),
    department: 'Personalmanagement',
    date: '2026-08-26',
    shiftType: 'Bereitschaft',
    startTime: '18:00',
    endTime: '06:00',
    hours: 12.0,
    location: 'Home Office / On-Call Rufbereitschaft',
    notes: '24/7 Notfall-Hotline für Personalvertretung',
    status: 'Geplant'
  },
  {
    id: 'shift-5',
    companyId: 'comp-1',
    employeeId: 'emp-4',
    employeeName: 'Lukas Meyer',
    employeeAvatar: initialsAvatar('Lukas', 'Meyer'),
    department: 'Recruiting',
    date: '2026-08-27',
    shiftType: 'Frühschicht',
    startTime: '06:00',
    endTime: '14:30',
    hours: 8.5,
    location: 'Klinik Standort Mitte',
    notes: 'Vor-Ort Begleitung Ersttag Neuzugänge',
    status: 'Geplant'
  }
];

export const initialDocuments: DocumentRecord[] = [
  {
    id: 'doc-1',
    companyId: 'comp-1',
    employeeId: 'emp-4',
    employeeName: 'Lukas Meyer',
    title: 'Arbeitsvertrag_Lukas_Meyer_2023.pdf',
    category: 'Arbeitsvertrag',
    fileName: 'Arbeitsvertrag_Lukas_Meyer_2023.pdf',
    fileSize: '1.4 MB',
    fileType: 'PDF',
    uploadDate: '2023-04-01',
    status: 'Gültig',
    tags: ['Vertrag', 'Personalakte', 'Unbefristet'],
    description: 'Unbefristeter Arbeitsvertrag inkl. Verschwiegenheitsvereinbarung'
  },
  {
    id: 'doc-2',
    companyId: 'comp-1',
    employeeId: 'emp-3',
    employeeName: 'Elena Rostova',
    title: 'Gehaltsabrechnung_August_2026.pdf',
    category: 'Gehaltsabrechnung',
    fileName: 'Gehaltsabrechnung_August_2026.pdf',
    fileSize: '420 KB',
    fileType: 'PDF',
    uploadDate: '2026-08-24',
    status: 'Gültig',
    tags: ['Payroll', 'Monatsabrechnung', 'Lohnsteuer'],
    description: 'Offizieller elektronischer Lohnsteuer- & SV-Nachweis'
  },
  {
    id: 'doc-3',
    companyId: 'comp-1',
    employeeId: 'emp-5',
    employeeName: 'Tariq Al-Sayed',
    title: 'Ersthelfer_Zertifikat_DGUV_2025.pdf',
    category: 'Zertifikat',
    fileName: 'Ersthelfer_Zertifikat_DGUV_2025.pdf',
    fileSize: '890 KB',
    fileType: 'PDF',
    uploadDate: '2025-06-10',
    expiryDate: '2027-06-10',
    status: 'Gültig',
    tags: ['Arbeitsschutz', 'Ersthelfer', 'Schulung'],
    description: 'Betrieblicher Ersthelfer-Nachweis nach DGUV Vorschrift 1'
  },
  {
    id: 'doc-4',
    companyId: 'comp-1',
    title: 'Zenomix_Datenschutz_und_Homeoffice_Richtlinie_2026.pdf',
    category: 'Datenschutz & Richtlinien',
    fileName: 'Zenomix_Datenschutz_und_Homeoffice_Richtlinie_2026.pdf',
    fileSize: '2.8 MB',
    fileType: 'PDF',
    uploadDate: '2026-01-10',
    status: 'Gültig',
    tags: ['DSGVO', 'Compliance', 'Betriebsvereinbarung'],
    description: 'Allgemeine Richtlinie zur IT-Sicherheit und mobilen Arbeit'
  }
];

export const initialNotifications: NotificationItem[] = [
  {
    id: 'notif-1',
    companyId: 'comp-1',
    titleKey: 'notifLeaveNewTitle',
    descriptionKey: 'notifLeaveNewDesc',
    descriptionParams: { name: 'Lukas Meyer', days: 8 },
    type: 'leave',
    timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
    read: false,
    linkTab: 'leaveManagement'
  },
  {
    id: 'notif-2',
    companyId: 'comp-1',
    titleKey: 'notifGpsTitle',
    descriptionKey: 'notifGpsDesc',
    descriptionParams: { name: 'Tariq Al-Sayed' },
    type: 'gps',
    timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
    read: false,
    linkTab: 'timeTracking'
  },
  {
    id: 'notif-3',
    companyId: 'comp-1',
    titleKey: 'notifPayrollTitle',
    descriptionKey: 'notifPayrollDesc',
    type: 'payroll',
    timestamp: new Date(Date.now() - 3 * 3600000).toISOString(),
    read: true,
    linkTab: 'payroll'
  },
  {
    id: 'notif-4',
    companyId: 'comp-1',
    titleKey: 'notifShiftTitle',
    descriptionKey: 'notifShiftDesc',
    type: 'shift',
    timestamp: new Date(Date.now() - 26 * 3600000).toISOString(),
    read: true,
    linkTab: 'shiftPlanner'
  },
  {
    id: 'notif-5',
    companyId: 'comp-2',
    titleKey: 'notifTaskTitle',
    descriptionKey: 'notifTaskDesc',
    type: 'task',
    timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
    read: false,
    linkTab: 'projectsTasks'
  }
];
