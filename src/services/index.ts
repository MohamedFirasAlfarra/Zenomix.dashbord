import { getDataSource } from '../data';
import type { AuditContext } from '../security/audit';
import { TimeTrackingService } from './timeTrackingService';
import { PayrollService } from './payrollService';
import {
  EmployeeService,
  LeaveService,
  NotificationService,
  ContentService,
} from './contentServices';

/**
 * ANWENDUNGSSCHICHT – DIENSTREGISTER
 * =============================================================
 * Verdrahtet die Services mit der aktiven Datenquelle.
 *
 * Die Services erhalten ihre Abhängigkeiten von außen (Dependency
 * Injection) statt sie selbst zu beschaffen. Dadurch lässt sich in
 * Tests eine andere Datenquelle einsetzen, ohne den Service zu ändern.
 *
 * `getAuditContext` wird als Funktion übergeben, nicht als Wert: Rolle
 * und Mandant ändern sich zur Laufzeit, und der Service soll immer den
 * aktuellen Stand protokollieren – nicht den beim Erzeugen gültigen.
 */

export interface Services {
  timeTracking: TimeTrackingService;
  payroll: PayrollService;
  employees: EmployeeService;
  leave: LeaveService;
  notifications: NotificationService;
  content: ContentService;
}

let instance: Services | null = null;

export const getServices = (getAuditContext: () => AuditContext): Services => {
  if (instance) return instance;

  const data = getDataSource();
  instance = {
    timeTracking: new TimeTrackingService(data, getAuditContext),
    payroll: new PayrollService(data, getAuditContext),
    employees: new EmployeeService(data, getAuditContext),
    leave: new LeaveService(data, getAuditContext),
    notifications: new NotificationService(data),
    content: new ContentService(data, getAuditContext),
  };
  return instance;
};

/** Nur für Tests. */
export const resetServices = (): void => {
  instance = null;
};

export { TimeTrackingService } from './timeTrackingService';
export { PayrollService } from './payrollService';
export {
  EmployeeService,
  LeaveService,
  NotificationService,
  ContentService,
} from './contentServices';
