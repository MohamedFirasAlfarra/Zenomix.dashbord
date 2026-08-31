import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ShieldCheck,
  Briefcase,
  UserCircle2,
  Calculator,
  Sparkles,
  Plus,
  X,
  LogOut,
  Scale,
} from './icons';
import { useApp } from '../context/AppContext';
import { Logo } from './Logo';
import { useAuth } from '../context/AuthContext';
import { Link, useRouter } from '../router';
import { navRoutesForRole } from '../routes';
import { useTheme } from '../hooks/useTheme';
import type { UserRole } from '../types';

interface SidebarProps {
  /** Steuert die mobile Schublade */
  isOpen: boolean;
  onClose: () => void;
  onOpenAiAssistant: () => void;
}

const ROLE_META: Record<UserRole, { icon: React.ComponentType<{ className?: string }>; color: string; descKey: string }> = {
  Admin: { icon: ShieldCheck, color: 'text-purple-300 bg-purple-500/15', descKey: 'roleAdminDesc' },
  Manager: { icon: Briefcase, color: 'text-blue-300 bg-blue-500/15', descKey: 'roleManagerDesc' },
  Mitarbeiter: { icon: UserCircle2, color: 'text-emerald-300 bg-emerald-500/15', descKey: 'roleEmployeeDesc' },
  Buchhalter: { icon: Calculator, color: 'text-amber-300 bg-amber-500/15', descKey: 'roleAccountantDesc' },
};

const COLLAPSE_KEY = 'zenomix.sidebar.collapsed';

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, onOpenAiAssistant }) => {
  const {
    t,
    companies,
    activeCompany,
    setActiveCompanyId,
    currentRole,
    setCurrentRole,
    currentUser,
    leaveRequests,
    tasks,
  } = useApp();
  const { logout } = useAuth();
  const { routeId } = useRouter();
  const { resolved } = useTheme();

  const [isCompanyDropdownOpen, setIsCompanyDropdownOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(COLLAPSE_KEY) === '1';
    } catch {
      return false;
    }
  });

  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(COLLAPSE_KEY, collapsed ? '1' : '0');
    } catch {
      /* ignorieren */
    }
  }, [collapsed]);

  // Fokus in die Schublade setzen, wenn sie mobil geöffnet wird (Barrierefreiheit)
  useEffect(() => {
    if (isOpen) panelRef.current?.focus();
  }, [isOpen]);

  const pendingLeaves = leaveRequests.filter(
    (l) => l.status === 'Ausstehend' && l.companyId === activeCompany.id,
  ).length;
  const pendingTasks = tasks.filter((tk) => tk.status !== 'done' && tk.companyId === activeCompany.id).length;

  // Navigation wird nach Rolle gefiltert – nicht nur ausgegraut, sondern gar nicht gezeigt
  const navItems = navRoutesForRole(currentRole).map((route) => {
    let badge: string | null = null;
    let badgeTone = '';
    if (route.id === 'companies') badge = String(companies.length);
    if (route.id === 'timeTracking') badge = 'GPS';
    if (route.id === 'leaveManagement' && pendingLeaves > 0) {
      badge = String(pendingLeaves);
      badgeTone = 'bg-amber-500 text-white border-amber-500';
    }
    if (route.id === 'projectsTasks' && pendingTasks > 0) badge = String(pendingTasks);
    if (route.id === 'teamChat') badge = 'Live';
    return { ...route, badge, badgeTone };
  });

  /** Breite: mobil immer volle Schubladenbreite, ab lg einklappbar */
  const widthClass = collapsed ? 'lg:w-20' : 'lg:w-72';

  // Theme-aware colors
  const sidebarBg = resolved === 'dark' ? 'bg-slate-900' : 'bg-white';
  const sidebarText = resolved === 'dark' ? 'text-slate-100' : 'text-slate-900';
  const borderColor = resolved === 'dark' ? 'border-slate-800/80' : 'border-slate-200/80';
  const headerBg = resolved === 'dark' ? 'bg-slate-950/40' : 'bg-slate-50/40';
  const closeBtnBg = resolved === 'dark' ? 'bg-slate-800' : 'bg-slate-100';
  const closeBtnText = resolved === 'dark' ? 'text-slate-400' : 'text-slate-600';
  const closeBtnHover = resolved === 'dark' ? 'hover:bg-slate-700 hover:text-white' : 'hover:bg-slate-200 hover:text-slate-900';
  const dropdownBorder = resolved === 'dark' ? 'border-slate-700' : 'border-slate-200';
  const dropdownBg = resolved === 'dark' ? 'bg-slate-900' : 'bg-white';
  const dropdownText = resolved === 'dark' ? 'text-slate-400' : 'text-slate-500';
  const companyBtnBg = resolved === 'dark' ? 'bg-slate-800/60' : 'bg-slate-50/60';
  const companyBtnBorder = resolved === 'dark' ? 'border-slate-700/60' : 'border-slate-200/60';
  const companyBtnHover = resolved === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-100';
  const companyLogoBg = resolved === 'dark' ? 'bg-blue-900/40' : 'bg-blue-50';
  const companyLogoBorder = resolved === 'dark' ? 'border-blue-500/20' : 'border-blue-200';
  const companyLogoText = resolved === 'dark' ? 'text-blue-400' : 'text-blue-600';
  const companyTitleText = resolved === 'dark' ? 'text-blue-400' : 'text-blue-600';
  const companyNameText = resolved === 'dark' ? 'text-slate-100' : 'text-slate-900';
  const companyNameHover = resolved === 'dark' ? 'group-hover:text-blue-300' : 'group-hover:text-blue-700';
  const chevronText = resolved === 'dark' ? 'text-slate-400 group-hover:text-white' : 'text-slate-400 group-hover:text-slate-600';
  const companyItemActive = resolved === 'dark' ? 'bg-blue-600 text-white' : 'bg-blue-600 text-white';
  const companyItemInactive = resolved === 'dark' ? 'text-slate-300 hover:bg-slate-800 hover:text-white' : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900';
  const companyItemSubtext = resolved === 'dark' ? 'text-slate-400' : 'text-slate-500';
  const companyItemSubtextActive = resolved === 'dark' ? 'text-blue-100' : 'text-blue-100';
  const addCompanyBtnBg = resolved === 'dark' ? 'bg-slate-800' : 'bg-slate-100';
  const addCompanyBtnText = resolved === 'dark' ? 'text-blue-400' : 'text-blue-600';
  const addCompanyBtnHover = resolved === 'dark' ? 'hover:bg-slate-700 hover:text-blue-300' : 'hover:bg-slate-200 hover:text-blue-700';
  const navItemActive = resolved === 'dark' ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' : 'bg-blue-600 text-white shadow-md shadow-blue-600/20';
  const navItemInactive = resolved === 'dark' ? 'text-slate-300 hover:bg-slate-800/80 hover:text-white' : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900';
  const navIconInactive = resolved === 'dark' ? 'text-slate-400 group-hover:scale-105 group-hover:text-blue-400' : 'text-slate-400 group-hover:scale-105 group-hover:text-blue-600';
  const badgeBorder = resolved === 'dark' ? 'border-slate-700' : 'border-slate-300';
  const badgeBg = resolved === 'dark' ? 'bg-slate-800' : 'bg-slate-100';
  const badgeText = resolved === 'dark' ? 'text-slate-300' : 'text-slate-700';
  const badgeActiveBorder = resolved === 'dark' ? 'border-blue-500' : 'border-blue-500';
  const badgeActiveBg = resolved === 'dark' ? 'bg-blue-700' : 'bg-blue-700';
  const footerBg = resolved === 'dark' ? 'bg-slate-950/40' : 'bg-slate-50/40';
  const footerBorder = resolved === 'dark' ? 'border-slate-800' : 'border-slate-200';
  const roleBtnBg = resolved === 'dark' ? 'bg-slate-800/80' : 'bg-slate-50/80';
  const roleBtnBorder = resolved === 'dark' ? 'border-slate-700' : 'border-slate-200';
  const roleBtnHover = resolved === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-100';
  const userNameText = resolved === 'dark' ? 'text-white' : 'text-slate-900';
  const roleBadgeBg = resolved === 'dark' ? 'bg-blue-500/20' : 'bg-blue-50';
  const roleBadgeBorder = resolved === 'dark' ? 'border-blue-500/30' : 'border-blue-200';
  const roleBadgeText = resolved === 'dark' ? 'text-blue-300' : 'text-blue-600';
  const switchRoleText = resolved === 'dark' ? 'text-slate-400' : 'text-slate-500';
  const roleItemActive = resolved === 'dark' ? 'bg-blue-600 text-white' : 'bg-blue-600 text-white';
  const roleItemInactive = resolved === 'dark' ? 'text-slate-300 hover:bg-slate-800 hover:text-white' : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900';
  const roleItemSubtext = resolved === 'dark' ? 'text-slate-400' : 'text-slate-500';
  const roleItemSubtextActive = resolved === 'dark' ? 'text-blue-100' : 'text-blue-100';
  const logoutText = resolved === 'dark' ? 'text-rose-300' : 'text-rose-600';
  const logoutHover = resolved === 'dark' ? 'hover:bg-rose-500/10 hover:text-rose-200' : 'hover:bg-rose-50 hover:text-rose-700';
  const legalText = resolved === 'dark' ? 'text-slate-300' : 'text-slate-700';
  const legalHover = resolved === 'dark' ? 'hover:bg-slate-800 hover:text-white' : 'hover:bg-slate-100 hover:text-slate-900';

  return (
    <>
      {/* Abdunklung hinter der mobilen Schublade */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[2px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        id="zenomix-sidebar"
        ref={panelRef}
        tabIndex={-1}
        aria-label={t('navMain')}
        className={`
          zenomix-drawer fixed inset-y-0 z-50 flex w-[17rem] shrink-0 flex-col
          ${sidebarBg} ${sidebarText} outline-none
          transition-transform duration-300 ease-out
          ${isOpen ? 'is-open' : ''}
          lg:sticky lg:top-0 lg:h-dvh lg:transition-[width]
          ${widthClass}
        `}
      >
        {/* Kopfzeile mit Marke */}
        <div
          className={`flex h-16 shrink-0 items-center border-b ${borderColor} ${headerBg} ${
            collapsed ? 'lg:justify-center lg:px-2' : 'justify-between px-4'
          }`}
        >
          <Link
            to="dashboard"
            onNavigate={onClose}
            className="group flex min-w-0 items-center gap-3 overflow-hidden"
          >
            {/*
              Eingeklappt bleibt nur die Bildmarke – sonst passt nichts in
              die 80 px breite Leiste. Ausgeklappt greift die normale
              Umschaltung nach Bildschirmbreite (Wortmarke klein/mittel,
              Bildmarke groß).
            */}
            {collapsed ? (
              <Logo variant="mark" className="h-9 transition-transform group-hover:scale-105" />
            ) : (
              <>
                <Logo className="h-8 transition-transform group-hover:scale-105 lg:h-9" />
                <span className="hidden shrink-0 rounded border border-blue-500/30 bg-blue-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-blue-300 lg:inline">
                  HR
                </span>
              </>
            )}
          </Link>

          {/* Schließen (mobil) */}
          <button
            onClick={onClose}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${closeBtnBg} ${closeBtnText} transition-colors ${closeBtnHover} lg:hidden`}
            aria-label={t('closeMenu')}
          >
            <X className="h-5 w-5" />
          </button>

        </div>

        {/*
          Einklapp-Schaltfläche als Lasche am Außenrand.

          Vorher saß sie in der Kopfzeile. Im eingeklappten Zustand ist die
          Leiste aber nur 80 px breit, während Logo (40) + Schaltfläche (28)
          + Innenabstand (32) zusammen 100 px brauchen. Die Schaltfläche
          wurde dadurch aus der Leiste herausgeschoben und war nicht mehr
          anklickbar – man kam aus dem eingeklappten Zustand nicht zurück.
        */}
        <button
          id="toggle-sidebar-btn"
          onClick={() => setCollapsed((v) => !v)}
          className="sidebar-toggle"
          aria-label={collapsed ? t('expandNav') : t('collapseNav')}
          title={collapsed ? t('expandNav') : t('collapseNav')}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4 rtl-flip" />
          ) : (
            <ChevronLeft className="h-4 w-4 rtl-flip" />
          )}
        </button>

        {/* Mandantenauswahl */}
        {activeCompany && (
          <div className={`shrink-0 border-b ${borderColor} p-3`}>
            <div className="relative">
              <button
                id="company-selector-btn"
                onClick={() => setIsCompanyDropdownOpen((v) => !v)}
                aria-expanded={isCompanyDropdownOpen}
                className={`group flex w-full items-center gap-2.5 rounded-xl border ${companyBtnBorder} ${companyBtnBg} p-2 text-left transition-all ${companyBtnHover} ${
                  collapsed ? 'lg:justify-center' : ''
                }`}
              >
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${companyLogoBorder} ${companyLogoBg} text-lg ${companyLogoText}`}>
                  {activeCompany.logo || '🏢'}
                </div>
                <div className={`flex min-w-0 flex-1 items-center gap-2 ${collapsed ? 'lg:hidden' : ''}`}>
                  <div className="min-w-0 flex-1">
                    <p className={`truncate text-[10px] font-semibold uppercase tracking-wider ${companyTitleText}`}>
                      {t('activeTenant')}
                    </p>
                    <p className={`truncate text-xs font-semibold ${companyNameText} transition-colors ${companyNameHover}`}>
                      {activeCompany.name}
                    </p>
                  </div>
                  <ChevronDown className={`h-4 w-4 shrink-0 ${chevronText}`} />
                </div>
              </button>

            {isCompanyDropdownOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setIsCompanyDropdownOpen(false)} />
                <div className={`animate-dropdown absolute left-0 right-0 top-full z-50 mt-2 min-w-[15rem] space-y-1 rounded-xl border ${dropdownBorder} ${dropdownBg} p-2 shadow-2xl`}>
                  <div className={`px-2 py-1 text-[11px] font-semibold uppercase tracking-wider ${dropdownText}`}>
                    {t('companySwitch')} ({companies.length})
                  </div>
                  {companies.map((comp) => (
                    <button
                      key={comp.id}
                      onClick={() => {
                        setActiveCompanyId(comp.id);
                        setIsCompanyDropdownOpen(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs transition-colors ${
                        comp.id === activeCompany.id
                          ? companyItemActive
                          : companyItemInactive
                      }`}
                    >
                      <span className="shrink-0 text-base">{comp.logo || '🏢'}</span>
                      <span className="min-w-0 flex-1 text-left">
                        <span className="block truncate font-medium">{comp.name}</span>
                        <span
                          className={`block truncate text-[10px] ${
                            comp.id === activeCompany.id ? companyItemSubtextActive : companyItemSubtext
                          }`}
                        >
                          {comp.city} • {comp.employeeCount} MA
                        </span>
                      </span>
                    </button>
                  ))}

                  {currentRole === 'Admin' && (
                    <div className={`mt-1 border-t ${borderColor} pt-1.5`}>
                      <Link
                        to="companies"
                        onNavigate={() => {
                          setIsCompanyDropdownOpen(false);
                          onClose();
                        }}
                        className={`flex w-full items-center justify-center gap-1.5 rounded-lg ${addCompanyBtnBg} px-2 py-1.5 text-xs font-medium ${addCompanyBtnText} transition-colors ${addCompanyBtnHover}`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {t('manageCompanies')}
                      </Link>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
        )}

        {/* Hauptnavigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-2.5 scrollbar-dark" aria-label={t('navSections')}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = routeId === item.id;
            return (
              <Link
                key={item.id}
                id={`nav-item-${item.id}`}
                to={item.id}
                onNavigate={onClose}
                title={collapsed ? t(item.labelKey) : undefined}
                className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium transition-all ${
                  isActive ? navItemActive : navItemInactive
                } ${collapsed ? 'lg:justify-center lg:px-2' : ''}`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 transition-transform ${
                    isActive ? 'scale-110 text-white' : navIconInactive
                  }`}
                />
                <span className={`flex min-w-0 flex-1 items-center gap-2 ${collapsed ? 'lg:hidden' : ''}`}>
                  <span className="flex-1 truncate text-left">{t(item.labelKey)}</span>
                  {item.badge && (
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                        item.badgeTone ||
                        (isActive
                          ? `${badgeActiveBorder} ${badgeActiveBg} text-white`
                          : `${badgeBorder} ${badgeBg} ${badgeText}`)
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* KI-Assistent */}
        <div className={`shrink-0 p-3 ${collapsed ? 'lg:hidden' : ''}`}>
          <div className="relative overflow-hidden rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-950/80 to-blue-950/80 p-3 text-white">
            <div className="pointer-events-none absolute -bottom-4 -right-4 h-20 w-20 rounded-full bg-blue-500/10 blur-xl" />
            <div className="mb-1.5 flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <span className="text-xs font-bold tracking-tight text-indigo-200">Zenomix AI</span>
            </div>
            <p className="mb-2.5 text-[11px] leading-relaxed text-slate-300">
              {t('aiAssistantDesc')}
            </p>
            <button
              id="open-ai-assistant-btn"
              onClick={() => {
                onOpenAiAssistant();
                onClose();
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-500"
            >
              <Bot className="h-3.5 w-3.5" />
              {t('aiAssistant')}
            </button>
          </div>
        </div>

        {/* Rollenwechsel & Profil */}
        <div className={`shrink-0 border-t ${footerBorder} ${footerBg} p-3 safe-bottom`}>
          <div className="relative">
            <button
              id="role-switcher-btn"
              onClick={() => setIsRoleDropdownOpen((v) => !v)}
              aria-expanded={isRoleDropdownOpen}
              className={`flex w-full items-center gap-2.5 rounded-xl border ${roleBtnBorder} ${roleBtnBg} p-2 text-left transition-all ${roleBtnHover} ${
                collapsed ? 'lg:justify-center' : ''
              }`}
            >
              <img
                src={currentUser.avatar}
                alt=""
                loading="lazy"
                className="h-8 w-8 shrink-0 rounded-lg object-cover ring-2 ring-blue-500/30"
              />
              <div className={`min-w-0 flex-1 ${collapsed ? 'lg:hidden' : ''}`}>
                <span className={`block truncate text-xs font-semibold ${userNameText}`}>
                  {currentUser.firstName} {currentUser.lastName}
                </span>
                <span className="mt-0.5 flex items-center gap-1 min-w-0">
                  <span className={`rounded border ${roleBadgeBorder} ${roleBadgeBg} px-1.5 text-[10px] font-medium ${roleBadgeText}`}>
                    {currentRole}
                  </span>
                  <span className={`truncate text-[10px] ${switchRoleText}`}>• {t('switchRole')}</span>
                </span>
              </div>
            </button>

            {isRoleDropdownOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setIsRoleDropdownOpen(false)} />
                <div className={`animate-dropdown absolute bottom-full left-0 right-0 z-50 mb-2 min-w-[16rem] space-y-1 rounded-xl border ${dropdownBorder} ${dropdownBg} p-2 shadow-2xl`}>
                  <div className={`px-2 py-1 text-[11px] font-semibold uppercase tracking-wider ${dropdownText}`}>
                    {t('switchRole')} (RBAC)
                  </div>
                  {(Object.keys(ROLE_META) as UserRole[]).map((role) => {
                    const meta = ROLE_META[role];
                    const Icon = meta.icon;
                    const selected = role === currentRole;
                    return (
                      <button
                        key={role}
                        id={`role-opt-${role}`}
                        onClick={() => {
                          setCurrentRole(role);
                          setIsRoleDropdownOpen(false);
                        }}
                        className={`flex w-full items-start gap-2.5 rounded-lg p-2 text-left text-xs transition-colors ${
                          selected ? roleItemActive : roleItemInactive
                        }`}
                      >
                        <span className={`shrink-0 rounded-lg p-1.5 ${selected ? 'bg-blue-700 text-white' : meta.color}`}>
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-semibold">{role}</span>
                          <span
                            className={`block text-[10px] leading-tight ${
                              selected ? roleItemSubtextActive : roleItemSubtext
                            }`}
                          >
                            {t(meta.descKey)}
                          </span>
                        </span>
                      </button>
                    );
                  })}

                  <div className={`mt-1 space-y-1 border-t ${borderColor} pt-1.5`}>
                    <Link
                      to="legal"
                      onNavigate={() => {
                        setIsRoleDropdownOpen(false);
                        onClose();
                      }}
                      className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs ${legalText} transition-colors ${legalHover}`}
                    >
                      <Scale className="h-3.5 w-3.5 shrink-0" />
                      {t('legalPrivacy')}
                    </Link>
                    <button
                      onClick={() => logout('manual')}
                      className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs ${logoutText} transition-colors ${logoutHover}`}
                    >
                      <LogOut className="h-3.5 w-3.5 shrink-0 rtl-flip" />
                      {t('signOut')}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
