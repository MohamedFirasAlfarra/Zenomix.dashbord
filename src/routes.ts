import {
  LayoutDashboard,
  Building2,
  Users,
  Clock,
  CalendarDays,
  BadgeEuro,
  CheckSquare,
  MessageSquare,
  CalendarRange,
  FolderLock,
  BarChart3,
  ScrollText,
  Scale,
} from './components/icons';
import type { UserRole } from './types';

/**
 * ZENTRALES ROUTING-REGISTER
 * -------------------------------------------------------------
 * Vorher existierten DREI konkurrierende Namensschemata für dieselben Views
 * (App.tsx: 'time_tracking' | Sidebar: 'timeTracking' | Notifications: 'timeTracking').
 * Deshalb hat die Navigation nie funktioniert.
 *
 * Ab jetzt gilt: EINE ID, EIN Pfad, EINE Quelle der Wahrheit.
 */

export type RouteId =
  | 'dashboard'
  | 'companies'
  | 'employees'
  | 'timeTracking'
  | 'leaveManagement'
  | 'payroll'
  | 'projectsTasks'
  | 'teamChat'
  | 'shiftPlanner'
  | 'documents'
  | 'reportsAnalytics'
  | 'auditLog'
  | 'legal';

export interface RouteDefinition {
  id: RouteId;
  /** URL-Pfad (Hash-Router: #/mitarbeiter) */
  path: string;
  /** i18n-Key für das Label */
  labelKey: string;
  icon: React.ComponentType<{ className?: string }>;
  /** RBAC: Wer darf diese Route sehen? (Art. 32 DSGVO – Zugriffskontrolle) */
  roles: UserRole[];
  /** In der Hauptnavigation anzeigen? */
  inNav: boolean;
  /** Enthält personenbezogene Daten besonderer Kategorie -> Audit-Log Pflicht */
  sensitive?: boolean;
}

const ALL_ROLES: UserRole[] = ['Admin', 'Manager', 'Mitarbeiter', 'Buchhalter'];

export const ROUTES: RouteDefinition[] = [
  {
    id: 'dashboard',
    path: '/dashboard',
    labelKey: 'dashboard',
    icon: LayoutDashboard,
    roles: ALL_ROLES,
    inNav: true,
  },
  {
    id: 'companies',
    path: '/mandanten',
    labelKey: 'companies',
    icon: Building2,
    roles: ['Admin'],
    inNav: true,
  },
  {
    id: 'employees',
    path: '/mitarbeiter',
    labelKey: 'employees',
    icon: Users,
    roles: ['Admin', 'Manager', 'Buchhalter'],
    inNav: true,
    sensitive: true,
  },
  {
    id: 'timeTracking',
    path: '/zeiterfassung',
    labelKey: 'timeTracking',
    icon: Clock,
    roles: ALL_ROLES,
    inNav: true,
    sensitive: true,
  },
  {
    id: 'leaveManagement',
    path: '/urlaub',
    labelKey: 'leaveManagement',
    icon: CalendarDays,
    roles: ALL_ROLES,
    inNav: true,
    sensitive: true,
  },
  {
    id: 'payroll',
    path: '/gehaltsabrechnung',
    labelKey: 'payroll',
    icon: BadgeEuro,
    roles: ['Admin', 'Buchhalter'],
    inNav: true,
    sensitive: true,
  },
  {
    id: 'projectsTasks',
    path: '/aufgaben',
    labelKey: 'projectsTasks',
    icon: CheckSquare,
    roles: ALL_ROLES,
    inNav: true,
  },
  {
    id: 'teamChat',
    path: '/team-chat',
    labelKey: 'teamChat',
    icon: MessageSquare,
    roles: ALL_ROLES,
    inNav: true,
  },
  {
    id: 'shiftPlanner',
    path: '/schichtplan',
    labelKey: 'shiftPlanner',
    icon: CalendarRange,
    roles: ALL_ROLES,
    inNav: true,
  },
  {
    id: 'documents',
    path: '/dokumente',
    labelKey: 'documents',
    icon: FolderLock,
    roles: ALL_ROLES,
    inNav: true,
    sensitive: true,
  },
  {
    id: 'reportsAnalytics',
    path: '/berichte',
    labelKey: 'reportsAnalytics',
    icon: BarChart3,
    roles: ['Admin', 'Manager', 'Buchhalter'],
    inNav: true,
  },
  {
    id: 'auditLog',
    path: '/protokoll',
    labelKey: 'auditLog',
    icon: ScrollText,
    roles: ['Admin'],
    inNav: true,
  },
  {
    id: 'legal',
    path: '/datenschutz',
    labelKey: 'legalPrivacy',
    icon: Scale,
    roles: ALL_ROLES,
    inNav: false,
  },
];

export const DEFAULT_ROUTE: RouteId = 'dashboard';

const byId = new Map<string, RouteDefinition>(ROUTES.map((r) => [r.id, r]));
const byPath = new Map<string, RouteDefinition>(ROUTES.map((r) => [r.path, r]));

export const getRouteById = (id: string): RouteDefinition | undefined => byId.get(id);
export const getRouteByPath = (path: string): RouteDefinition | undefined => byPath.get(path);

/** Prüft, ob eine Rolle Zugriff auf eine Route hat (RBAC). */
export const canAccess = (route: RouteDefinition | undefined, role: UserRole): boolean =>
  !!route && route.roles.includes(role);

/** Alle Routen, die eine Rolle in der Navigation sehen darf. */
export const navRoutesForRole = (role: UserRole): RouteDefinition[] =>
  ROUTES.filter((r) => r.inNav && r.roles.includes(role));

/**
 * Legacy-Aliase: alte Bezeichner aus App.tsx / Dashboard.tsx / Notifications
 * werden auf die kanonischen IDs gemappt, damit kein Klick mehr ins Leere läuft.
 */
export const LEGACY_ALIASES: Record<string, RouteId> = {
  time_tracking: 'timeTracking',
  timetracking: 'timeTracking',
  leaves: 'leaveManagement',
  leave: 'leaveManagement',
  leavemanagement: 'leaveManagement',
  projects: 'projectsTasks',
  tasks: 'projectsTasks',
  projectstasks: 'projectsTasks',
  chat: 'teamChat',
  teamchat: 'teamChat',
  shifts: 'shiftPlanner',
  shiftplanner: 'shiftPlanner',
  reports: 'reportsAnalytics',
  reportsanalytics: 'reportsAnalytics',
  company: 'companies',
  employee: 'employees',
  documents: 'documents',
  payroll: 'payroll',
  dashboard: 'dashboard',
  companies: 'companies',
  employees: 'employees',
};

/** Normalisiert jede beliebige (auch veraltete) View-Bezeichnung auf eine gültige RouteId. */
export const resolveRouteId = (raw: string | undefined | null): RouteId => {
  if (!raw) return DEFAULT_ROUTE;
  if (byId.has(raw)) return raw as RouteId;
  const alias = LEGACY_ALIASES[raw.toLowerCase()];
  return alias || DEFAULT_ROUTE;
};
