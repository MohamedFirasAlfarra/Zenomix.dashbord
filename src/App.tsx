import React, { useState, useEffect, useCallback } from 'react';
import { ShieldAlert, Clock } from './components/icons';

import { AppProvider, useApp } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { RouterProvider, useRouter } from './router';
import { canAccess } from './routes';
import { audit } from './security/audit';

import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoginView } from './components/LoginView';
import { ConsentBanner } from './components/ConsentBanner';
import { NotFoundView, AccessDeniedView } from './components/RouteFallbacks';
import { LoadingSkeleton, LoadErrorPanel, ActionErrorToast } from './components/AsyncStates';

import { Dashboard } from './components/Dashboard';
import { CompaniesView } from './components/CompaniesView';
import { EmployeesView } from './components/EmployeesView';
import { TimeTrackingView } from './components/TimeTrackingView';
import { LeaveManagementView } from './components/LeaveManagementView';
import { PayrollView } from './components/PayrollView';
import { ProjectsTasksView } from './components/ProjectsTasksView';
import { TeamChatView } from './components/TeamChatView';
import { ShiftPlannerView } from './components/ShiftPlannerView';
import { DocumentManagementView } from './components/DocumentManagementView';
import { ReportsAnalyticsView } from './components/ReportsAnalyticsView';
import { AuditLogView } from './components/AuditLogView';
import { LegalView } from './components/LegalView';
import { PayslipModal } from './components/PayslipModal';
import { AIHRAssistantModal } from './components/AIHRAssistantModal';
import { NotificationDrawer } from './components/NotificationDrawer';

import type { PayrollRecord } from './types';

/**
 * SITZUNGS-WARNUNG
 * Erscheint kurz vor der automatischen Abmeldung (Art. 32 DSGVO).
 */
const IdleWarning: React.FC = () => {
  const { showIdleWarning, secondsUntilTimeout, extendSession, logout } = useAuth();
  const { t } = useApp();
  if (!showIdleWarning) return null;

  return (
    <div className="fixed inset-x-0 top-0 z-[70] p-3 sm:p-4" role="alert">
      <div className="mx-auto flex w-full max-w-lg flex-col gap-3 rounded-2xl border border-amber-300 bg-white p-4 shadow-lg sm:flex-row sm:items-center">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <Clock className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-slate-900">{t('sessionExpiring')}</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
            {t('sessionIdleWarn')}{' '}
            <strong className="tabular-nums">
              {secondsUntilTimeout ?? 0} {t('seconds')}
            </strong>
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button onClick={() => logout('manual')} className="btn btn-ghost">
            {t('signOut')}
          </button>
          <button onClick={extendSession} className="btn btn-primary">
            {t('sessionStayIn')}
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * VIEW-REGISTER
 * Die Zuordnung RouteId -> Komponente. Ersetzt das kaputte switch/case,
 * das auf nicht existierende View-Namen geprüft hat.
 */
interface ViewProps {
  openApplyLeave: boolean;
  setOpenApplyLeave: (v: boolean) => void;
  openNewTask: boolean;
  setOpenNewTask: (v: boolean) => void;
  openAi: () => void;
  openPayslip: (rec: PayrollRecord) => void;
}

const renderView = (routeId: string, p: ViewProps): React.ReactNode => {
  switch (routeId) {
    case 'dashboard':
      return (
        <Dashboard
          onOpenApplyLeave={() => p.setOpenApplyLeave(true)}
          onOpenNewTask={() => p.setOpenNewTask(true)}
          onOpenAIAssistant={p.openAi}
        />
      );
    case 'companies':
      return <CompaniesView />;
    case 'employees':
      return <EmployeesView />;
    case 'timeTracking':
      return <TimeTrackingView />;
    case 'leaveManagement':
      return (
        <LeaveManagementView
          isApplyModalOpen={p.openApplyLeave}
          setIsApplyModalOpen={p.setOpenApplyLeave}
        />
      );
    case 'payroll':
      return <PayrollView onOpenPayslipModal={p.openPayslip} />;
    case 'projectsTasks':
      return (
        <ProjectsTasksView isTaskModalOpen={p.openNewTask} setIsTaskModalOpen={p.setOpenNewTask} />
      );
    case 'teamChat':
      return <TeamChatView />;
    case 'shiftPlanner':
      return <ShiftPlannerView />;
    case 'documents':
      return <DocumentManagementView />;
    case 'reportsAnalytics':
      return <ReportsAnalyticsView />;
    case 'auditLog':
      return <AuditLogView />;
    case 'legal':
      return <LegalView />;
    default:
      return <NotFoundView />;
  }
};

const MainLayout: React.FC = () => {
  const { activeCompany, currentRole, t, isLoading, loadError } = useApp();
  const { user } = useAuth();
  const { route, routeId, isNotFound, navigate } = useRouter();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);
  const [isApplyLeaveModalOpen, setIsApplyLeaveModalOpen] = useState(false);
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [selectedPayslip, setSelectedPayslip] = useState<PayrollRecord | null>(null);

  const allowed = canAccess(route, currentRole);

  // Zugriffsversuche auf gesperrte Bereiche protokollieren (Art. 32 DSGVO)
  useEffect(() => {
    if (!allowed && !isNotFound && activeCompany && route) {
      audit(
        'security.violation',
        {
          actorId: user?.id || 'unknown',
          actorName: user?.displayName || 'unknown',
          actorRole: currentRole,
          tenantId: activeCompany.id,
        },
        {
          detail: `Zugriff auf gesperrten Bereich "${route.id}" mit Rolle "${currentRole}" verweigert.`,
          severity: 'warn',
        },
      );
    }
  }, [allowed, isNotFound, route?.id, currentRole, user, activeCompany?.id]);

  // Aufruf sensibler Bereiche protokollieren
  useEffect(() => {
    if (allowed && route?.sensitive && activeCompany) {
      audit(
        'data.view',
        {
          actorId: user?.id || 'unknown',
          actorName: user?.displayName || 'unknown',
          actorRole: currentRole,
          tenantId: activeCompany.id,
        },
        { detail: `Bereich "${route.id}" mit personenbezogenen Daten geöffnet.` },
      );
    }
  }, [allowed, route?.id, route?.sensitive, currentRole, user, activeCompany?.id]);

  // Mobiles Menü bei Routenwechsel schließen
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [routeId]);

  // Scroll des Hintergrunds sperren, solange ein Overlay offen ist
  useEffect(() => {
    const anyOverlay =
      isSidebarOpen || isNotificationsOpen || isAIAssistantOpen || selectedPayslip !== null;
    document.body.classList.toggle('modal-open', anyOverlay);
    return () => document.body.classList.remove('modal-open');
  }, [isSidebarOpen, isNotificationsOpen, isAIAssistantOpen, selectedPayslip]);

  // ESC schließt Overlays
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setIsSidebarOpen(false);
      setIsNotificationsOpen(false);
      setIsAIAssistantOpen(false);
      setSelectedPayslip(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const openAi = useCallback(() => setIsAIAssistantOpen(true), []);

  // Erst nach allen Hooks prüfen – Rules of Hooks erlauben kein früheres return
  if (!activeCompany) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="flex min-h-dvh bg-slate-100 text-slate-800 antialiased selection:bg-blue-600 selection:text-white">
      <a href="#zenomix-main" className="skip-link">
        {t('skipToContent')}
      </a>

      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onOpenAiAssistant={openAi}
      />

      {/* Inhaltsbereich */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          onOpenMenu={() => setIsSidebarOpen(true)}
          onToggleNotifications={() => setIsNotificationsOpen((v) => !v)}
          onOpenAiAssistant={openAi}
        />

        <div
          id="zenomix-scroll-container"
          className="flex flex-1 flex-col overflow-y-auto scrollbar-thin"
          style={{ maxHeight: 'calc(100dvh - var(--header-height))' }}
        >
          <main
            id="zenomix-main"
            className="mx-auto w-full max-w-[100rem] flex-1"
            style={{ padding: 'var(--pad-view)' }}
          >
            {/* resetKey sorgt dafür, dass ein Fehler beim Routenwechsel verschwindet */}
            <ErrorBoundary resetKey={routeId}>
              {isNotFound ? (
                <NotFoundView />
              ) : !allowed ? (
                <AccessDeniedView role={currentRole} allowed={route.roles} />
              ) : loadError ? (
                <LoadErrorPanel />
              ) : isLoading ? (
                <LoadingSkeleton />
              ) : (
                <div key={routeId} className="view-enter">
                  {renderView(routeId, {
                    openApplyLeave: isApplyLeaveModalOpen,
                    setOpenApplyLeave: setIsApplyLeaveModalOpen,
                    openNewTask: isNewTaskModalOpen,
                    setOpenNewTask: setIsNewTaskModalOpen,
                    openAi,
                    openPayslip: (rec) => setSelectedPayslip(rec),
                  })}
                </div>
              )}
            </ErrorBoundary>
          </main>

          {activeCompany && (
            <footer className="mt-auto border-t border-slate-200 bg-white/60 px-4 py-4 text-[11px] text-slate-500 sm:px-6">
              <div className="mx-auto flex max-w-[100rem] flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
                <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                  <span className="font-bold text-slate-700">Zenomix SaaS</span>
                  <span aria-hidden="true">•</span>
                  <span>
                    {t('tenantLabel')}:{' '}
                    <strong className="text-slate-700">{activeCompany.name}</strong>
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
                  <span className="hidden md:inline">{t('legalFooterNote')}</span>
                  <button
                    onClick={() => navigate('legal')}
                    className="font-medium text-blue-600 underline underline-offset-2 hover:text-blue-700"
                  >
                    {t('legalPrivacy')}
                  </button>
                </div>
              </div>
            </footer>
          )}
        </div>
      </div>

      {/* Overlays */}
      <NotificationDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
      />
      <AIHRAssistantModal isOpen={isAIAssistantOpen} onClose={() => setIsAIAssistantOpen(false)} />
      <PayslipModal record={selectedPayslip} onClose={() => setSelectedPayslip(null)} />

      <IdleWarning />
      <ActionErrorToast />
      <ConsentBanner />
    </div>
  );
};

/** Trennt angemeldeten und nicht angemeldeten Zustand. */
const AuthGate: React.FC = () => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated || !user) {
    return (
      <>
        <LoginView />
        <ConsentBanner />
      </>
    );
  }

  return <MainLayout />;
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        {/*
          AppProvider liegt bewusst ÜBER dem AuthGate: die Anmeldemaske
          braucht Sprache und Übersetzungen, bevor jemand angemeldet ist.
        */}
        <AppProvider>
          <RouterProvider>
            <AuthGate />
          </RouterProvider>
        </AppProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
