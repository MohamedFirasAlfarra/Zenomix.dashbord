import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef, ReactNode } from 'react';
import confetti from 'canvas-confetti';
import { 
  Language, 
  UserRole, 
  Company, 
  Employee, 
  TimeRecord, 
  TimeClockStatus, 
  LeaveRequest, 
  PayrollRecord, 
  Project, 
  TaskItem, 
  TaskStatus, 
  ChatChannel, 
  ChatMessage, 
  ShiftRecord, 
  DocumentRecord, 
  NotificationItem,
  GPSCoordinate
} from '../types';
import { translations } from '../locales/translations';
import { useAuth } from './AuthContext';
import { audit } from '../security/audit';
import { sanitizeText, safeFileName } from '../security/sanitize';
import { SECURITY_POLICY } from '../security/policy';
import { checkShift, type Violation } from '../domain/worktime';
import { resolveRouteId, ROUTES } from '../routes';
import { getServices, type Services } from '../services';
import { getDataSource } from '../data';
import type { AuditContext } from '../security/audit';

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  /** BCP-47-Kennung passend zur Oberflächensprache */
  locale: string;
  /** Geldbetrag in Euro, formatiert nach Oberflächensprache */
  fmtCurrency: (value: number) => string;
  /** Zahl mit Tausendertrennung nach Oberflächensprache */
  fmtNumber: (value: number, digits?: number) => string;
  /** Datum nach Oberflächensprache */
  fmtDate: (value: string | Date, withTime?: boolean) => string;
  isRTL: boolean;
  
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  currentUser: Employee;

  activeTab: string;
  setActiveTab: (tab: string) => void;
  /** Alias für Altcode, der noch currentView/setCurrentView erwartet */
  currentView: string;
  setCurrentView: (view: string) => void;

  // Companies
  companies: Company[];
  activeCompany: Company;
  setActiveCompanyId: (id: string) => void;
  addCompany: (comp: Partial<Company>) => void;

  // Employees
  employees: Employee[];
  addEmployee: (emp: Omit<Employee, 'id'>) => void;
  updateEmployee: (id: string, emp: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;

  // Time Tracking & GPS
  timeRecords: TimeRecord[];
  currentTimeStatus: TimeClockStatus;
  currentPunchTime: string | null;
  liveWorkedSeconds: number;
  currentGPS: GPSCoordinate | null;
  gpsFetching: boolean;
  clockIn: (notes?: string) => Promise<void>;
  clockOut: () => Promise<void>;
  toggleBreak: () => Promise<void>;

  // Leave
  leaveRequests: LeaveRequest[];
  /**
   * employeeId wird bewusst NICHT übergeben: der Antrag wird immer für die
   * angemeldete Person erstellt. Würde der Aufrufer die ID mitgeben können,
   * ließen sich Urlaubsanträge im Namen anderer Beschäftigter stellen.
   */
  addLeaveRequest: (req: Omit<LeaveRequest, 'id' | 'status' | 'appliedAt' | 'employeeId' | 'employeeName' | 'employeeAvatar' | 'employeeDepartment' | 'companyId'>) => void;
  updateLeaveStatus: (id: string, status: 'Genehmigt' | 'Abgelehnt', reason?: string) => void;

  // Payroll
  payrolls: PayrollRecord[];
  generateMonthlyPayrolls: () => void;
  uploadPayrollDoc: (empId: string, fileName: string) => void;

  // Projects & Tasks
  projects: Project[];
  tasks: TaskItem[];
  addTask: (task: Omit<TaskItem, 'id' | 'companyId'>) => void;
  updateTaskStatus: (id: string, status: TaskStatus) => void;
  toggleTaskChecklist: (taskId: string, checkId: string) => void;

  // Chat
  channels: ChatChannel[];
  messages: ChatMessage[];
  /** Alias für Altcode (Dashboard erwartete chatMessages) */
  chatMessages: ChatMessage[];
  sendMessage: (channelId?: string, directRecipientId?: string, content?: string) => void;

  // Shifts
  shifts: ShiftRecord[];
  addShift: (shift: Omit<ShiftRecord, 'id' | 'companyId'>) => void;

  // Documents
  documents: DocumentRecord[];
  uploadDocument: (doc: Omit<DocumentRecord, 'id' | 'uploadDate' | 'companyId'>) => void;

  // Notifications
  notifications: NotificationItem[];
  unreadNotificationsCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  /** Aliase: diese Namen wurden im NotificationDrawer verwendet */
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;

  // Search & Global
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  triggerSuccessConfetti: () => void;

  /**
   * LADE- UND FEHLERZUSTAND
   * Die Repositories sind asynchron. Solange sie aus dem Speicher
   * bedient werden, fällt das nicht auf – sobald ein Backend dahinter
   * liegt, schlagen Anfragen fehl. Diese Zustände sind die Grundlage
   * dafür, dass die Oberfläche das dann auch anzeigen kann.
   */
  isLoading: boolean;
  loadError: string | null;
  /** Letzter fehlgeschlagener Schreibvorgang – für eine Rückmeldung an die Person */
  actionError: string | null;
  clearActionError: () => void;
  /** Bestände erneut laden */
  retryLoad: () => void;

  /** Arbeitszeitgesetz-Prüfung der laufenden Schicht */
  arbzgWarnings: string[];
  /** Liegt die aktuelle Position innerhalb des Geofence? */
  geofenceStatus: 'unbekannt' | 'innerhalb' | 'ausserhalb';
}

/** RouteId -> Pfad, damit setActiveTab den Hash-Router mitziehen kann. */
/** Abrechnungsmonat der Demo. Im Produktivbetrieb aus dem Kalender ableiten. */
const CURRENT_PAYROLL_MONTH = '2026-08';

const ROUTE_PATHS: Record<string, string> = Object.fromEntries(ROUTES.map((r) => [r.id, r.path]));

const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppProviderProps {
  children: ReactNode;
}

/**
 * Der Datenkontext umschließt bewusst auch die Anmeldemaske: Sprache und
 * Farbschema müssen wählbar sein, BEVOR man angemeldet ist. Die Rolle wird
 * direkt aus der Sitzung abgeleitet statt als Prop durchgereicht.
 */
export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const { hasConsent, switchRole: switchSessionRole, user } = useAuth();
  const sessionRole = user?.role;
  const sessionUserId = user?.id;

  const [language, setLanguage] = useState<Language>(() => {
    try {
      const stored = localStorage.getItem('zenomix.language');
      return stored === 'de' || stored === 'en' || stored === 'ar' ? stored : 'de';
    } catch {
      return 'de';
    }
  });
  const [currentRole, setCurrentRoleState] = useState<UserRole>(sessionRole || 'Admin');
  const [activeTab, setActiveTabState] = useState<string>('dashboard');
  const [searchQuery, setSearchQuery] = useState<string>('');

  /**
   * ZUSTAND ALS ZWISCHENSPEICHER DER DATENSCHICHT
   * -------------------------------------------------------------
   * Die Bestände werden nicht mehr aus mockData initialisiert, sondern
   * über die Repositories geladen. Der Zustand ist damit nur noch ein
   * Abbild der Datenquelle, keine eigene Wahrheit.
   *
   * Genau das ermöglicht später den Wechsel auf ein Backend: dieselben
   * Aufrufe liefern dann Daten über HTTP, ohne dass hier oder in den
   * Ansichten etwas geändert werden muss.
   */
  const [companies, setCompanies] = useState<Company[]>([]);
  const [activeCompanyId, setActiveCompanyId] = useState<string>('comp-1');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [timeRecords, setTimeRecords] = useState<TimeRecord[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [payrolls, setPayrolls] = useState<PayrollRecord[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [channels, setChannels] = useState<ChatChannel[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [shifts, setShifts] = useState<ShiftRecord[]>([]);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState<number>(0);

  // Time tracking states
  const [currentTimeStatus, setCurrentTimeStatus] = useState<TimeClockStatus>('Eingestempelt');
  const [currentPunchTime, setCurrentPunchTime] = useState<string | null>('08:15:00');
  const [liveWorkedSeconds, setLiveWorkedSeconds] = useState<number>(27900); // ~7,75 h
  // Privacy by Default (Art. 25 DSGVO): ohne Einwilligung kein Standortwert
  const [currentGPS, setCurrentGPS] = useState<GPSCoordinate | null>(null);
  const [gpsFetching, setGpsFetching] = useState<boolean>(false);
  const [geofenceStatus, setGeofenceStatus] = useState<'unbekannt' | 'innerhalb' | 'ausserhalb'>('unbekannt');

  // Active Company
  const activeCompany = useMemo(() => {
    return companies.find(c => c.id === activeCompanyId) || companies[0];
  }, [companies, activeCompanyId]);

  // Current User according to current role
  const currentUser = useMemo(() => {
    const matched = employees.find(e => e.role === currentRole && e.companyId === activeCompany.id);
    return matched || employees.find(e => e.role === currentRole) || employees[0];
  }, [employees, currentRole, activeCompany]);

  /** Kontext für die Protokollierung nach Art. 32 DSGVO */
  const auditCtx = useCallback(
    () => ({
      actorId: user?.id || sessionUserId || currentUser?.id || 'unknown',
      actorName: user?.displayName || `${currentUser?.firstName ?? ''} ${currentUser?.lastName ?? ''}`.trim(),
      actorRole: currentRole,
      tenantId: activeCompanyId,
    }),
    [user, sessionUserId, currentUser, currentRole, activeCompanyId],
  );

  /**
   * Der Protokollkontext wird über eine Ref gereicht.
   *
   * Grund: getServices() erzeugt die Dienste einmalig. Würde der Kontext
   * als Wert übergeben, protokollierten die Dienste dauerhaft die Rolle,
   * die beim ersten Rendern galt. Über die Ref lesen sie immer den
   * aktuellen Stand.
   */
  const auditCtxRef = useRef<() => AuditContext>(auditCtx);
  auditCtxRef.current = auditCtx;

  const services: Services = useMemo(
    () => getServices(() => auditCtxRef.current?.() ?? {
      actorId: 'unknown',
      actorName: 'unknown',
      actorRole: '-',
      tenantId: 'unknown',
    }),
    [],
  );

  /**
   * Alle mandantengebundenen Bestände laden.
   *
   * Fehler werden bewusst NICHT verschluckt. Ein stiller Fehlschlag würde
   * eine leere Oberfläche zeigen, die aussieht wie "keine Daten vorhanden" –
   * bei Personaldaten die gefährlichste aller Fehlanzeigen.
   */
  const reloadAll = useCallback(
    async (companyId: string) => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const [emp, time, leave, pay, proj, tsk, chan, shf, docs, notifs] = await Promise.all([
          services.employees.list(companyId),
          getDataSource().timeRecords.listByCompany(companyId),
          services.leave.list(companyId),
          services.payroll.listForMonth(companyId, CURRENT_PAYROLL_MONTH, currentRole),
          services.content.listProjects(companyId),
          services.content.listTasks(companyId),
          services.content.listChannels(companyId),
          services.content.listShifts(companyId),
          services.content.listDocuments(companyId),
          services.notifications.list(companyId),
        ]);
        setEmployees(emp);
        setTimeRecords(time);
        setLeaveRequests(leave);
        setPayrolls(pay);
        setProjects(proj);
        setTasks(tsk);
        setChannels(chan);
        setShifts(shf);
        setDocuments(docs);
        setNotifications(notifs);
      } catch (error) {
        console.error('[Zenomix] Laden der Bestände fehlgeschlagen:', error);
        setLoadError(error instanceof Error ? error.message : 'Unbekannter Fehler');
      } finally {
        setIsLoading(false);
      }
    },
    [services, currentRole],
  );

  const retryLoad = useCallback(() => setReloadNonce((n) => n + 1), []);
  const clearActionError = useCallback(() => setActionError(null), []);

  /**
   * Hüllfunktion für Schreibvorgänge.
   *
   * Vorher stand überall `void runAction(async () => { ... })()`. Damit landet ein
   * abgelehntes Promise als unbehandelte Ausnahme in der Konsole und die
   * Person sieht nichts – die Schaltfläche wirkt einfach wirkungslos.
   */
  const runAction = useCallback(async (action: () => Promise<void>) => {
    try {
      setActionError(null);
      await action();
    } catch (error) {
      console.error('[Zenomix] Aktion fehlgeschlagen:', error);
      setActionError(error instanceof Error ? error.message : 'Unbekannter Fehler');
    }
  }, []);

  // Mandantenliste einmalig laden
  useEffect(() => {
    let cancelled = false;
    getDataSource()
      .companies.list()
      .then((list) => {
        if (!cancelled) setCompanies(list);
      })
      .catch((error) => {
        console.error('[Zenomix] Mandanten konnten nicht geladen werden:', error);
        if (!cancelled) setLoadError('Mandantenliste nicht verfügbar.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Bestände bei Mandanten- oder Rollenwechsel neu laden
  useEffect(() => {
    void reloadAll(activeCompanyId);
  }, [activeCompanyId, reloadAll, reloadNonce]);

  // Chatverlauf separat – hängt am Kanal, nicht am Mandanten
  useEffect(() => {
    let cancelled = false;
    getDataSource()
      .chat.listMessages('chan-1', { limit: 200 })
      .then((page) => {
        if (!cancelled) setMessages(page.items);
      })
      .catch((error) => console.error('[Zenomix] Chat konnte nicht geladen werden:', error));
    return () => {
      cancelled = true;
    };
  }, [activeCompanyId]);

  // Live timer tick
  useEffect(() => {
    // `window.setInterval` statt `NodeJS.Timeout`: das ist der korrekte Typ im
    // Browser. Zudem wird die Variable initialisiert – sonst meldet der
    // strikte Modus zu Recht "used before being assigned", weil die
    // Zuweisung nur im if-Zweig erfolgt, die Aufräumfunktion aber immer läuft.
    let interval: number | undefined;
    if (currentTimeStatus === 'Eingestempelt') {
      interval = window.setInterval(() => {
        setLiveWorkedSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval !== undefined) window.clearInterval(interval);
    };
  }, [currentTimeStatus]);

  // Translation helper
  const isRTL = language === 'ar';

  /**
   * LOKALISIERTE FORMATIERUNG
   * -------------------------------------------------------------
   * Vorher stand überall fest 'de-DE'. Dadurch blieben Beträge und Daten
   * auch auf Englisch und Arabisch im deutschen Format.
   *
   * Bewusste Entscheidung beim Arabischen: 'ar-u-nu-latn' statt 'ar'.
   * Reines 'ar' liefert arabisch-indische Ziffern (٤.١٠٠). In Lohn- und
   * Steuerunterlagen eines deutschen Unternehmens wäre das für die
   * Buchhaltung und gegenüber Behörden nicht brauchbar – der Text ist
   * arabisch, die Zahlen bleiben lateinisch.
   */
  const locale = language === 'ar' ? 'ar-u-nu-latn' : language === 'en' ? 'en-GB' : 'de-DE';

  const fmtCurrency = useCallback(
    (value: number) =>
      new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: 'EUR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(Number.isFinite(value) ? value : 0),
    [locale],
  );

  const fmtNumber = useCallback(
    (value: number, digits = 0) =>
      new Intl.NumberFormat(locale, {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }).format(Number.isFinite(value) ? value : 0),
    [locale],
  );

  const fmtDate = useCallback(
    (value: string | Date, withTime = false) => {
      const date = typeof value === 'string' ? new Date(value) : value;
      if (Number.isNaN(date.getTime())) return String(value);
      return new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        ...(withTime ? { timeStyle: 'short' } : {}),
      }).format(date);
    },
    [locale],
  );
  /**
   * Übersetzungsfunktion mit Platzhaltern.
   *
   * Neu gegenüber der Vorversion:
   *  - Platzhalter: t('notifLeaveNewDesc', { name: 'Lukas', days: 8 })
   *    Damit lassen sich auch Benachrichtigungen übersetzen, ohne Sätze
   *    aus Fragmenten zusammenzukleben (im Arabischen wäre die Wortstellung
   *    sonst falsch).
   *  - Fehlende Schlüssel fallen auf Deutsch zurück und werden in der
   *    Entwicklung einmalig auf der Konsole gemeldet – so fällt auf, wenn
   *    ein Schlüssel vergessen wurde (das war der Grund, warum in der
   *    Oberfläche wörtlich "markAllAsRead" stand).
   */
  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      const dict = translations[language];
      let value = (dict && dict[key]) || translations.de[key];

      if (value === undefined) {
        // Nur lokal melden – bewusst ohne `process` oder `import.meta.env`,
        // damit die Datei weder von den Node- noch von den Vite-Typen abhängt.
        if (typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) {
          console.warn(`[i18n] Fehlender Übersetzungsschlüssel: "${key}"`);
        }
        return key;
      }

      if (params) {
        value = value.replace(/\{(\w+)\}/g, (match, name) =>
          params[name] !== undefined ? String(params[name]) : match,
        );
      }
      return value;
    },
    [language],
  );

  // Dokumentrichtung und Sprache setzen + Auswahl merken
  useEffect(() => {
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
    try {
      localStorage.setItem('zenomix.language', language);
    } catch {
      /* ignorieren */
    }
  }, [isRTL, language]);

  // Rolle aus der Sitzung übernehmen, falls sie sich dort ändert
  useEffect(() => {
    if (sessionRole && sessionRole !== currentRole) setCurrentRoleState(sessionRole);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionRole]);

  /** Rollenwechsel wirkt auf Sitzung UND Datenkontext, damit RBAC konsistent bleibt. */
  const setCurrentRole = useCallback(
    (role: UserRole) => {
      setCurrentRoleState(role);
      switchSessionRole(role);
    },
    [switchSessionRole],
  );

  /**
   * Alt-Navigation: Views wurden früher über setActiveTab gesteuert.
   * Damit bestehender Code weiterläuft, wird der Wert normalisiert und
   * zusätzlich der Hash-Router mitgeführt.
   */
  const setActiveTab = useCallback((tab: string) => {
    const id = resolveRouteId(tab);
    setActiveTabState(id);
    const path = ROUTE_PATHS[id];
    if (path && window.location.hash !== `#${path}`) {
      window.location.hash = path;
    }
  }, []);

  const triggerSuccessConfetti = () => {
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.7 }
      });
    } catch {
      // safe fallback
    }
  };

  /**
   * STANDORTERFASSUNG
   * -------------------------------------------------------------
   * Änderungen gegenüber der Vorversion:
   *  1. Ohne erteilte Einwilligung wird gar nicht erst auf die
   *     Geolocation-API zugegriffen (Art. 6 Abs. 1 lit. a DSGVO,
   *     § 26 Abs. 2 BDSG, Privacy by Default nach Art. 25).
   *  2. Koordinaten werden gerundet -> kein Bewegungsprofil möglich.
   *  3. Bei Ablehnung wird NICHT stillschweigend auf die Firmenadresse
   *     zurückgefallen und "verified: true" gesetzt. Das war faktisch
   *     eine Falschangabe im Zeiterfassungsnachweis.
   *  4. Geofence-Abgleich mit ehrlichem Ergebnis.
   */
  /**
   * ARBEITSZEITGESETZ-PRÜFUNG
   * Warnt live, wenn die laufende Schicht gegen §§ 3–4 ArbZG verstößt.
   */
  /**
   * Befunde des Fachdienstes aus dem letzten Stempelvorgang.
   * Die Regeln selbst liegen in domain/worktime.ts.
   */
  const [serviceViolations, setServiceViolations] = useState<Violation[]>([]);

  /**
   * ArbZG-Hinweise für die laufende Schicht.
   * Prüft live gegen die Domänenregeln und ergänzt die Befunde des
   * letzten Stempelvorgangs. Die Texte kommen aus der Übersetzung –
   * die Domäne liefert nur Schlüssel und Parameter.
   */
  const arbzgWarnings = useMemo(() => {
    const openRecord = timeRecords.find(
      (r) => r.employeeId === currentUser?.id && r.status !== 'Ausgestempelt',
    );
    const live = checkShift(liveWorkedSeconds / 3600, openRecord?.breakMinutes ?? 0);

    const all = [...live, ...serviceViolations];
    const seen = new Set<string>();

    return all
      .filter((v) => {
        if (seen.has(v.code)) return false;
        seen.add(v.code);
        return true;
      })
      .map((v) => `${t(v.messageKey, v.params)} (${v.legalBasis})`);
  }, [liveWorkedSeconds, timeRecords, currentUser, serviceViolations, t]);

  const clockIn = async (notes?: string) => {
    setGpsFetching(true);
    try {
      const result = await services.timeTracking.clockIn({
        employeeId: currentUser.id,
        employeeName: `${currentUser.firstName} ${currentUser.lastName}`,
        companyId: activeCompany.id,
        gpsConsent: hasConsent('gpsTracking'),
        geofence: activeCompany.gpsGeofence,
        notes,
      });

      setTimeRecords((prev) => [result.record, ...prev.filter((r) => r.id !== result.record.id)]);
      setCurrentGPS(result.gps);
      setGeofenceStatus(result.geofenceStatus);
      setCurrentTimeStatus('Eingestempelt');
      setCurrentPunchTime(result.record.clockIn);
      setLiveWorkedSeconds(0);
      setServiceViolations(result.violations);

      const notif = await services.notifications.push({
        companyId: activeCompany.id,
        titleKey: result.gps ? 'notifClockInGpsTitle' : 'notifClockInTitle',
        descriptionKey: result.gps ? 'notifGpsDesc' : 'notifClockInNoGps',
        descriptionParams: { name: `${currentUser.firstName} ${currentUser.lastName}` },
        type: 'gps',
        linkTab: 'timeTracking',
      });
      setNotifications((prev) => [notif, ...prev]);
    } finally {
      setGpsFetching(false);
    }
  };

  const clockOut = async () => {
    setGpsFetching(true);
    try {
      const result = await services.timeTracking.clockOut(
        currentUser.id,
        liveWorkedSeconds,
        hasConsent('gpsTracking'),
      );

      if (result.record) {
        const updated = result.record;
        setTimeRecords((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      }

      setCurrentTimeStatus('Ausgestempelt');
      setCurrentPunchTime(null);
      setLiveWorkedSeconds(0);
      setServiceViolations(result.violations);

      const notif = await services.notifications.push({
        companyId: activeCompany.id,
        titleKey: 'notifClockOutTitle',
        descriptionKey: 'notifClockOutDesc',
        descriptionParams: { hours: result.workedHours },
        type: 'gps',
        linkTab: 'timeTracking',
      });
      setNotifications((prev) => [notif, ...prev]);
    } finally {
      setGpsFetching(false);
    }
  };

  /**
   * Pause starten und beenden.
   * Die tatsächliche Dauer wird gemessen und über den Dienst auf den
   * offenen Zeitdatensatz gebucht – Grundlage für die Pausenprüfung
   * nach § 4 ArbZG.
   */
  const breakStartedAtRef = useRef<number | null>(null);

  const toggleBreak = async () => {
    if (currentTimeStatus === 'Eingestempelt') {
      breakStartedAtRef.current = Date.now();
      setCurrentTimeStatus('Pause');
      return;
    }

    if (currentTimeStatus === 'Pause') {
      const startedAt = breakStartedAtRef.current;
      if (startedAt) {
        const minutes = Math.max(1, Math.round((Date.now() - startedAt) / 60000));
        const updated = await services.timeTracking.addBreak(currentUser.id, minutes);
        if (updated) {
          setTimeRecords((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
        }
      }
      breakStartedAtRef.current = null;
      setCurrentTimeStatus('Eingestempelt');
    }
  };

  const addCompany = (comp: Partial<Company>) => {
    const newComp: Company = {
      id: `comp-${Date.now()}`,
      name: comp.name || 'Zenomix Filiale',
      code: comp.code || `ZNX-${Math.floor(100 + Math.random() * 900)}`,
      industry: comp.industry || 'Personaldienstleistungen',
      registrationNumber: comp.registrationNumber || 'HRB 554321',
      taxId: comp.taxId || 'DE993821094',
      address: comp.address || 'Hauptstraße 1',
      city: comp.city || 'Frankfurt',
      postalCode: comp.postalCode || '60311',
      country: comp.country || 'Deutschland',
      phone: comp.phone || '+49 (0) 69 1234 5678',
      email: comp.email || 'frankfurt@zenomix.de',
      website: comp.website || 'https://zenomix.de',
      logo: comp.logo || '🏢',
      employeeCount: 1,
      active: true,
      gpsGeofence: {
        latitude: 50.1109,
        longitude: 8.6821,
        radiusMeters: 300,
        address: `${comp.address || 'Hauptstraße 1'}, ${comp.city || 'Frankfurt'}`
      }
    };
    setCompanies(prev => [...prev, newComp]);
    setActiveCompanyId(newComp.id);
    triggerSuccessConfetti();
  };

  // Employee CRUD
  /**
   * Ab hier delegieren die Schreibvorgänge an die Anwendungsschicht.
   * Der Kontext hält nur noch den Zwischenspeicher aktuell – Rechteprüfung,
   * Bereinigung und Protokollierung liegen im jeweiligen Dienst.
   */
  const addEmployee = (empData: Omit<Employee, 'id'>) => {
    void runAction(async () => {
      const created = await services.employees.create(empData, currentRole);
      if (!created) return;
      setEmployees((prev) => [created, ...prev]);
      triggerSuccessConfetti();
    });
  };

  const updateEmployee = (id: string, updateData: Partial<Employee>) => {
    void runAction(async () => {
      const updated = await services.employees.update(id, updateData, currentRole);
      if (!updated) return;
      setEmployees((prev) => prev.map((e) => (e.id === id ? updated : e)));
    });
  };

  const deleteEmployee = (id: string) => {
    void runAction(async () => {
      const ok = await services.employees.remove(id, currentRole);
      if (ok) setEmployees((prev) => prev.filter((e) => e.id !== id));
    });
  };

  const addLeaveRequest: AppContextType['addLeaveRequest'] = (reqData) => {
    void runAction(async () => {
      const { request } = await services.leave.apply({
        employeeId: currentUser.id,
        employeeName: `${currentUser.firstName} ${currentUser.lastName}`,
        employeeAvatar: currentUser.avatar,
        employeeDepartment: currentUser.department,
        companyId: activeCompany.id,
        type: reqData.type,
        startDate: reqData.startDate,
        endDate: reqData.endDate,
        reason: reqData.reason,
        remainingDays: currentUser.vacationDaysTotal - currentUser.vacationDaysUsed,
        annualDays: currentUser.vacationDaysTotal,
      });

      // Blockierende Befunde (zu wenig Resturlaub, Überschneidung) liefern
      // keinen Antrag zurück – dann bleibt der Bestand unverändert.
      if (!request) return;

      setLeaveRequests((prev) => [request, ...prev]);

      const notif = await services.notifications.push({
        companyId: activeCompany.id,
        titleKey: 'notifLeaveNewTitle',
        descriptionKey: 'notifLeaveNewDesc',
        descriptionParams: { name: request.employeeName, days: request.totalDays },
        type: 'leave',
        linkTab: 'leaveManagement',
      });
      setNotifications((prev) => [notif, ...prev]);
      triggerSuccessConfetti();
    });
  };

  const updateLeaveStatus = (
    id: string,
    status: 'Genehmigt' | 'Abgelehnt',
    reason?: string,
  ) => {
    void runAction(async () => {
      const updated = await services.leave.decide(
        id,
        status,
        currentRole,
        `${currentUser.firstName} ${currentUser.lastName}`,
        reason,
      );
      if (!updated) return;
      setLeaveRequests((prev) => prev.map((l) => (l.id === id ? updated : l)));
      if (status === 'Genehmigt') triggerSuccessConfetti();
    });
  };

  // ---------------- Entgeltabrechnung ----------------
  const generateMonthlyPayrolls = () => {
    void runAction(async () => {
      const { created, skipped } = await services.payroll.runMonthly(
        activeCompany.id,
        CURRENT_PAYROLL_MONTH,
        currentRole,
      );
      // Keine Berechtigung oder nichts Neues -> Bestand unverändert lassen
      if (created.length === 0) {
        if (skipped > 0) triggerSuccessConfetti();
        return;
      }

      setPayrolls((prev) => [...created, ...prev]);

      const notif = await services.notifications.push({
        companyId: activeCompany.id,
        titleKey: 'notifPayrollTitle',
        descriptionKey: 'notifPayrollDesc',
        type: 'payroll',
        linkTab: 'payroll',
      });
      setNotifications((prev) => [notif, ...prev]);
      triggerSuccessConfetti();
    });
  };

  const uploadPayrollDoc = (empId: string, fileName: string) => {
    void runAction(async () => {
      const target = payrolls.find((p) => p.employeeId === empId);
      if (!target) return;
      const updated = await services.payroll.attachDocument(target.id, fileName, currentRole);
      if (!updated) return;
      setPayrolls((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      triggerSuccessConfetti();
    });
  };

  // ---------------- Aufgaben ----------------
  const addTask = (taskData: Omit<TaskItem, 'id' | 'companyId'>) => {
    void runAction(async () => {
      const created = await services.content.addTask({
        ...taskData,
        companyId: activeCompany.id,
      } as Omit<TaskItem, 'id'>);
      setTasks((prev) => [created, ...prev]);
      triggerSuccessConfetti();
    });
  };

  const updateTaskStatus = (id: string, status: TaskStatus) => {
    void runAction(async () => {
      const updated = await services.content.updateTaskStatus(id, status);
      if (updated) setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    });
  };

  const toggleTaskChecklist = (taskId: string, checkId: string) => {
    void runAction(async () => {
      const updated = await services.content.toggleChecklistItem(taskId, checkId);
      if (updated) setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    });
  };

  // ---------------- Chat ----------------
  const sendMessage = (channelId?: string, directRecipientId?: string, content?: string) => {
    void runAction(async () => {
      const created = await services.content.sendMessage({
        companyId: activeCompany.id,
        channelId,
        directRecipientId,
        senderId: currentUser.id,
        senderName: `${currentUser.firstName} ${currentUser.lastName}`,
        senderAvatar: currentUser.avatar,
        senderRole: currentUser.role,
        content: content || '',
        timestamp: new Date().toTimeString().slice(0, 5),
      } as Omit<ChatMessage, 'id'>);

      // Leerer oder ausschließlich aus Steuerzeichen bestehender Inhalt
      // wird vom Dienst verworfen.
      if (created) setMessages((prev) => [...prev, created]);
    });
  };

  // ---------------- Schichten ----------------
  const addShift = (shiftData: Omit<ShiftRecord, 'id' | 'companyId'>) => {
    void runAction(async () => {
      const created = await services.content.addShift({
        ...shiftData,
        companyId: activeCompany.id,
      } as Omit<ShiftRecord, 'id'>);
      setShifts((prev) => [created, ...prev]);
      triggerSuccessConfetti();
    });
  };

  // ---------------- Dokumente ----------------
  const uploadDocument = (
    docData: Omit<DocumentRecord, 'id' | 'uploadDate' | 'companyId'>,
  ) => {
    void runAction(async () => {
      const created = await services.content.uploadDocument({
        ...docData,
        companyId: activeCompany.id,
      } as Omit<DocumentRecord, 'id' | 'uploadDate'>);
      setDocuments((prev) => [created, ...prev]);
      triggerSuccessConfetti();
    });
  };

  // ---------------- Benachrichtigungen ----------------
  const markNotificationRead = (id: string) => {
    void runAction(async () => {
      await services.notifications.markRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    });
  };

  const markAllNotificationsRead = () => {
    void runAction(async () => {
      await services.notifications.markAllRead(activeCompany.id);
      setNotifications((prev) =>
        prev.map((n) => (n.companyId === activeCompany.id ? { ...n, read: true } : n)),
      );
    });
  };

  /**
   * Ungelesene Benachrichtigungen – bewusst auf den aktiven Mandanten
   * beschränkt. Vorher wurden alle Mandanten mitgezählt, sodass die Glocke
   * eine Zahl anzeigte, die in der geöffneten Liste gar nicht auftauchte.
   */
  const unreadNotificationsCount = notifications.filter(
    (n) => !n.read && n.companyId === activeCompanyId,
  ).length;

  /**
   * Der Kontextwert wird memoisiert.
   *
   * Vorher wurde bei JEDEM Render ein neues Objekt erzeugt. Da der
   * Live-Timer im Sekundentakt tickt, hieß das: einmal pro Sekunde haben
   * sämtliche Verbraucher des Kontexts neu gerendert – also die komplette
   * Oberfläche inklusive aller Tabellen und Diagramme.
   */
  const value = useMemo<AppContextType>(
    () => ({
      language,
      setLanguage,
      t,
      locale,
      fmtCurrency,
      fmtNumber,
      fmtDate,
      isRTL,
      currentRole,
      setCurrentRole,
      currentUser,
      activeTab,
      setActiveTab,
      currentView: activeTab,
      setCurrentView: setActiveTab,
      companies,
      activeCompany,
      setActiveCompanyId,
      addCompany,
      employees,
      addEmployee,
      updateEmployee,
      deleteEmployee,
      timeRecords,
      currentTimeStatus,
      currentPunchTime,
      liveWorkedSeconds,
      currentGPS,
      gpsFetching,
      clockIn,
      clockOut,
      toggleBreak,
      leaveRequests,
      addLeaveRequest,
      updateLeaveStatus,
      payrolls,
      generateMonthlyPayrolls,
      uploadPayrollDoc,
      projects,
      tasks,
      addTask,
      updateTaskStatus,
      toggleTaskChecklist,
      channels,
      messages,
      chatMessages: messages,
      sendMessage,
      shifts,
      addShift,
      documents,
      uploadDocument,
      notifications,
      unreadNotificationsCount,
      markNotificationRead,
      markAllNotificationsRead,
      markNotificationAsRead: markNotificationRead,
      markAllNotificationsAsRead: markAllNotificationsRead,
      searchQuery,
      setSearchQuery,
      triggerSuccessConfetti,
      isLoading,
      loadError,
      actionError,
      clearActionError,
      retryLoad,
      arbzgWarnings,
      geofenceStatus
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      language, locale, fmtCurrency, fmtNumber, fmtDate,
      currentRole, activeTab, searchQuery, companies, activeCompany,
      employees, timeRecords, leaveRequests, payrolls, projects, tasks,
      channels, messages, shifts, documents, notifications, currentTimeStatus,
      currentPunchTime, liveWorkedSeconds, currentGPS, gpsFetching,
      geofenceStatus, arbzgWarnings, currentUser, isRTL, unreadNotificationsCount,
      isLoading, loadError, actionError, clearActionError, retryLoad, runAction, services,
      setCurrentRole, setActiveTab,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
