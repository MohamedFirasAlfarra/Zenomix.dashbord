import React, { useState } from 'react';
import { 
  Users, 
  Clock, 
  CalendarDays, 
  BadgeEuro, 
  CheckSquare, 
  MapPin, 
  ArrowUpRight, 
  ShieldCheck, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  Clock3, 
  CalendarRange,
  Building,
  Sparkles,
  ExternalLink,
  FileText,
  Download,
  MessageSquare,
  FolderLock,
  Play,
  Square,
  Coffee,
  Check,
  ChevronRight,
  AlertTriangle,
  X
} from './icons';
import { useApp } from '../context/AppContext';

interface DashboardProps {
  onOpenLeaveModal?: () => void;
  onOpenTaskModal?: () => void;
  onOpenAiAssistant?: () => void;
  onOpenApplyLeave?: () => void;
  onOpenNewTask?: () => void;
  onOpenAIAssistant?: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  onOpenLeaveModal, 
  onOpenTaskModal,
  onOpenAiAssistant,
  onOpenApplyLeave,
  onOpenNewTask,
  onOpenAIAssistant
}) => {
  const [confirmDialog, setConfirmDialog] = useState<{ 
    show: boolean; 
    action: 'approve' | 'reject'; 
    leaveId: string; 
    employeeName: string;
  }>({ show: false, action: 'approve', leaveId: '', employeeName: '' });
  const [showSuccess, setShowSuccess] = useState<{ show: boolean; message: string }>({ show: false, message: '' });
  const { 
    t, 
    activeCompany, 
    currentUser, 
    currentRole, 
    employees, 
    timeRecords, 
    leaveRequests, 
    payrolls, 
    tasks, 
    shifts, 
    documents,
    chatMessages,
    setActiveTab, 
    setCurrentView,
    updateLeaveStatus,
    clockIn,
    clockOut,
    toggleBreak,
    currentTimeStatus,
    liveWorkedSeconds,
    currentGPS,
    gpsFetching,
    fmtCurrency
  } = useApp();

  const handleOpenLeave = onOpenApplyLeave || onOpenLeaveModal || (() => {});
  const handleOpenTask = onOpenNewTask || onOpenTaskModal || (() => {});
  const handleOpenAi = onOpenAIAssistant || onOpenAiAssistant || (() => {});

  const navigateTo = (view: string) => {
    if (setCurrentView) setCurrentView(view as any);
    if (setActiveTab) setActiveTab(view as any);
  };

  const handleLeaveAction = (leaveId: string, action: 'approve' | 'reject', employeeName: string) => {
    setConfirmDialog({ show: true, action, leaveId, employeeName });
  };

  const confirmLeaveAction = () => {
    const { action, leaveId } = confirmDialog;
    if (action === 'approve') {
      updateLeaveStatus(leaveId, 'Genehmigt');
      setShowSuccess({ show: true, message: 'تمت الموافقة على طلب الإجازة بنجاح' });
    } else {
      updateLeaveStatus(leaveId, 'Abgelehnt', 'Terminkollision');
      setShowSuccess({ show: true, message: 'تم رفض طلب الإجازة بنجاح' });
    }
    setConfirmDialog({ show: false, action: 'approve', leaveId: '', employeeName: '' });
    setTimeout(() => setShowSuccess({ show: false, message: '' }), 3000);
  };

  const companyEmployees = employees.filter(e => e.companyId === activeCompany.id);
  const clockedInEmployees = timeRecords.filter(r => r.status === 'Eingestempelt' || r.status === 'Pause');
  const pendingLeaves = leaveRequests.filter(l => l.status === 'Ausstehend');
  const activeTasks = tasks.filter(t => t.status !== 'done');
  const todayShifts = shifts.filter(s => s.date === '2026-08-24' || s.date === new Date().toISOString().split('T')[0]);

  // Format live timer
  const formatSeconds = (sec: number) => {
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const secs = sec % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Total payroll for active company
  const totalPayroll = payrolls
    .filter(p => p.companyId === activeCompany.id)
    .reduce((sum, p) => sum + p.grossSalary, 0);

  // Weekly days for the shift calendar
  const weekDays = [
    { dayKey: 'dayMon', date: '24.08', isFree: false, active: true },
    { dayKey: 'dayTue', date: '25.08', isFree: false, active: false },
    { dayKey: 'dayWed', date: '26.08', isFree: false, active: false },
    { dayKey: 'dayThu', date: '27.08', isFree: false, active: false },
    { dayKey: 'dayFri', date: '28.08', isFree: false, active: false },
    { dayKey: 'daySat', date: '29.08', isFree: true, active: false },
    { dayKey: 'daySun', date: '30.08', isFree: false, active: false },
  ];

  // Workload analysis bars
  const workloadBars = [
    { dayKey: 'dayMonShort', height: '65%', label: '6.5h' },
    { dayKey: 'dayTueShort', height: '80%', label: '8.0h' },
    { dayKey: 'dayWedShort', height: '95%', label: '8.5h', highlight: true },
    { dayKey: 'dayThuShort', height: '75%', label: '7.5h' },
    { dayKey: 'dayFriShort', height: '60%', label: '6.0h' },
    { dayKey: 'daySatShort', height: '20%', label: '2.0h' },
    { dayKey: 'daySunShort', height: '0%', label: '0.0h' },
  ];

  // Role badge styles
  const getRoleBadgeStyle = (role: string) => {
    switch (role) {
      case 'Admin':
        return {
          className: 'text-xs font-bold px-3 py-1 rounded-full border-2 shadow-lg',
          style: {
            background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 50%, #FFD700 100%)',
            color: '#1a1a1a',
            borderColor: '#FFD700',
            boxShadow: '0 0 20px rgba(255, 215, 0, 0.5), 0 0 40px rgba(255, 215, 0, 0.3)',
            animation: 'shine 3s ease-in-out infinite'
          }
        };
      case 'Manager':
        return {
          className: 'text-xs font-bold px-3 py-1 rounded-full border-2 shadow-md',
          style: {
            background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 50%, #8B5CF6 100%)',
            color: 'white',
            borderColor: '#8B5CF6',
            boxShadow: '0 0 15px rgba(139, 92, 246, 0.4)'
          }
        };
      case 'Employee':
        return {
          className: 'text-xs font-bold px-3 py-1 rounded-full border-2 shadow-md',
          style: {
            background: 'linear-gradient(135deg, #10B981 0%, #059669 50%, #10B981 100%)',
            color: 'white',
            borderColor: '#10B981',
            boxShadow: '0 0 15px rgba(16, 185, 129, 0.4)'
          }
        };
      default:
        return {
          className: 'text-xs font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200',
          style: {}
        };
    }
  };

  const roleBadge = getRoleBadgeStyle(currentRole);

  return (
    <div id="zenomix-bento-dashboard" className="space-y-5">
      {/* Header Greeting & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/60 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
              {activeCompany.name}
            </span>
            <span className={roleBadge.className} style={roleBadge.style}>
              {currentRole}
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
            {currentRole === 'Admin' 
              ? t('dashGreetingAdmin') 
              : currentRole === 'Manager' 
                ? t('dashGreetingManager')
                : t('dashGreeting', { name: `${currentUser.firstName} ${currentUser.lastName}` })
            } 👋
          </h1>
          <p className="text-xs md:text-sm text-slate-500">
            {t('dashSubtitle')}
          </p>
        </div>

        {/* Quick Bento Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => navigateTo('leaves')}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs flex items-center gap-1.5 transition-colors border border-slate-200"
          >
            <CalendarDays className="w-3.5 h-3.5 text-blue-600" />
            <span>{t('applyLeave')}</span>
          </button>

          <button
            onClick={() => navigateTo('projects')}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs flex items-center gap-1.5 transition-colors border border-slate-200"
          >
            <CheckSquare className="w-3.5 h-3.5 text-purple-600" />
            <span>{t('dashAddTask')}</span>
          </button>

          <button
            onClick={handleOpenAi}
            className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs border border-indigo-200 flex items-center gap-1.5 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>{t('aiAssistant')}</span>
          </button>
        </div>
      </div>

      {/* Main Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
        
        {/* Bento 1: Stempel-Card / Live GPS Punch Clock (Col-Span 2) */}
        <div className="md:col-span-2 rounded-2xl text-white p-5 md:p-6 shadow-md flex flex-col justify-between relative overflow-hidden" style={{
          backgroundImage: 'url(/brand/2.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}>
          {/* Dark overlay for text readability */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-900/90 via-blue-800/85 to-indigo-900/90" />
          {/* Subtle Ambient Light */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="space-y-3 relative z-10">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-100 flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                {t('dashTimeTrackingGps')}
              </span>
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                currentTimeStatus === 'Eingestempelt'
                  ? 'bg-emerald-400 text-slate-950 font-bold'
                  : currentTimeStatus === 'Pause'
                  ? 'bg-amber-300 text-slate-950 font-bold'
                  : 'bg-white/20 text-white'
              }`}>
                {currentTimeStatus}
              </span>
            </div>

            <div className="py-1">
              <div className="text-3xl md:text-4xl font-extrabold tracking-tight font-mono">
                {currentTimeStatus === 'Ausgestempelt' ? '08:42:15' : formatSeconds(liveWorkedSeconds)}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-blue-100 mt-1 opacity-90">
                <MapPin className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <span>📍 {t('dashGpsActive', { company: activeCompany.name, city: activeCompany.city })}</span>
              </div>
            </div>
          </div>

          <div className="pt-4 mt-2 border-t border-white/15 flex flex-wrap items-center justify-between gap-3 relative z-10">
            <div className="flex items-center gap-2">
              {currentTimeStatus === 'Ausgestempelt' ? (
                <button
                  id="bento-stamp-in-btn"
                  onClick={() => clockIn()}
                  disabled={gpsFetching}
                  className="px-5 py-2.5 rounded-full bg-white text-blue-700 hover:bg-blue-50 font-bold text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{t('dashClockInNow')}</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    id="bento-stamp-out-btn"
                    onClick={() => clockOut()}
                    className="px-5 py-2.5 rounded-full bg-white text-rose-600 hover:bg-rose-50 font-bold text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                  >
                    <Square className="w-4 h-4 fill-current" />
                    <span>{t('dashClockOut')}</span>
                  </button>

                  <button
                    onClick={() => toggleBreak()}
                    className="px-3.5 py-2 rounded-full bg-white/20 hover:bg-white/30 text-white font-semibold text-xs backdrop-blur-xs transition-colors flex items-center gap-1.5"
                  >
                    <Coffee className="w-3.5 h-3.5" />
                    <span>{currentTimeStatus === 'Pause' ? t('endBreak') : t('startBreak')}</span>
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={() => navigateTo('time_tracking')}
              className="text-xs font-semibold text-white/90 hover:text-white flex items-center gap-1 underline underline-offset-4"
            >
              {t('dashOpenTimesheet')} →
            </button>
          </div>
        </div>

        {/* Bento 2: Urlaubsanträge (Col-Span 1) */}
        <div className="bento-card">
          <div className="bento-card-title">
            <span>{t('dashLeaveRequests')}</span>
            <span className="text-[11px] font-bold text-blue-600 cursor-pointer hover:underline" onClick={() => navigateTo('leaves')}>
              {t('all')} ({pendingLeaves.length}) →
            </span>
          </div>

          <div className="flex-1 space-y-2.5">
            {pendingLeaves.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 text-xs py-4 text-center">
                <CheckCircle2 className="w-7 h-7 text-emerald-500 mb-1" />
                <p>{t('dashNoPending')}</p>
              </div>
            ) : (
              pendingLeaves.slice(0, 2).map((leave) => (
                <div key={leave.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1.5">
                  <div className="flex items-center justify-between min-w-0">
                    <span className="text-xs font-bold text-slate-800 truncate">{leave.employeeName}</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full badge-pending">
                      {t('dashPending')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>{leave.type}</span>
                    <span className="font-semibold text-slate-700">{leave.totalDays} {t('days')}</span>
                  </div>
                  {(currentRole === 'Admin' || currentRole === 'Manager') && (
                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        onClick={() => handleLeaveAction(leave.id, 'approve', leave.employeeName)}
                        className="flex-1 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold flex items-center justify-center gap-1 transition-colors"
                      >
                        <Check className="w-3 h-3" /> {t('dashApprove')}
                      </button>
                      <button
                        onClick={() => handleLeaveAction(leave.id, 'reject', leave.employeeName)}
                        className="py-1 px-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-bold transition-colors"
                      >
                        {t('dashReject')}
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>{t('dashTeamLeaveLeft')}: 84 {t('days')}</span>
            <CalendarDays className="w-4 h-4 text-slate-400" />
          </div>
        </div>

        {/* Bento 3: Gehaltsabrechnung / Payslips (Col-Span 1) */}
        <div className="bento-card">
          <div className="bento-card-title">
            <span>{t('payroll')}</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
              {fmtCurrency(totalPayroll)}
            </span>
          </div>

          <div className="flex-1 space-y-2">
            <div 
              onClick={() => navigateTo('payroll')}
              className="flex items-center gap-2.5 p-2 rounded-xl border border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/40 transition-all cursor-pointer group min-w-0"
            >
              <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-800 truncate group-hover:text-blue-700">August_2026.pdf</p>
                <p className="text-[10px] text-slate-400">{t('dashPayslipDin')}</p>
              </div>
              <Download className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 shrink-0" />
            </div>

            <div 
              onClick={() => navigateTo('payroll')}
              className="flex items-center gap-2.5 p-2 rounded-xl border border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/40 transition-all cursor-pointer group min-w-0"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-800 truncate group-hover:text-blue-700">Juli_2026.pdf</p>
                <p className="text-[10px] text-slate-400">{t('dashCompleted')}</p>
              </div>
              <Download className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 shrink-0" />
            </div>
          </div>

          <button
            onClick={() => navigateTo('payroll')}
            className="mt-3 pt-2.5 border-t border-slate-100 text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center justify-between w-full"
          >
            <span>{t('dashViewPayslips')}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Bento 4: Schichtplanung - Diese Woche (Col-Span 2) */}
        <div className="md:col-span-2 bento-card">
          <div className="bento-card-title">
            <span className="flex items-center gap-1.5">
              <CalendarRange className="w-4 h-4 text-blue-600" />
              {t('dashShiftWeek')}
            </span>
            <span className="text-[11px] font-bold text-blue-600 cursor-pointer hover:underline" onClick={() => navigateTo('shifts')}>
              {t('dashOpenRoster')} →
            </span>
          </div>

          {/* 7-Day Mini Calendar Grid */}
          <div className="grid grid-cols-4 xs:grid-cols-7 gap-1.5 md:gap-2 my-auto">
            {weekDays.map((wd) => (
              <div
                key={wd.dayKey}
                className={`p-2 rounded-xl text-center flex flex-col items-center justify-between border transition-all ${
                  wd.active
                    ? 'bg-blue-50 border-blue-500 shadow-xs'
                    : 'bg-slate-50 border-slate-200/80 hover:bg-slate-100/80'
                }`}
              >
                <div className={`text-[10px] font-bold ${wd.active ? 'text-blue-700' : 'text-slate-400'}`}>
                  {t(wd.dayKey)}
                </div>
                <div className={`text-xs font-extrabold my-1 ${wd.active ? 'text-blue-900 font-mono' : 'text-slate-700'}`}>
                  {wd.isFree ? t('dashFree') : '08-16'}
                </div>
                <div className={`text-[9px] px-1 py-0.5 rounded ${wd.active ? 'bg-blue-600 text-white font-bold' : 'text-slate-400'}`}>
                  {wd.date}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>{t('dashLocation')}: {activeCompany.address}, {activeCompany.city}</span>
            <span className="font-semibold text-slate-700">38.5 {t('dashHoursWeek')}</span>
          </div>
        </div>

        {/* Bento 5: Projekt / Kanban Fortschritt (Col-Span 1) */}
        <div className="bento-card">
          <div className="bento-card-title">
            <span>{t('dashProjectTitle')}: Zenomix Redesign</span>
            <span className="text-xs font-bold text-blue-600">68%</span>
          </div>

          <div className="space-y-3 flex-1 flex flex-col justify-center">
            {/* Progress bar */}
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200/60">
              <div className="bg-blue-600 h-full rounded-full transition-all duration-500" style={{ width: '68%' }} />
            </div>

            <div className="p-2 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1">
              <div className="flex items-center justify-between text-[11px] min-w-0">
                <span className="font-bold text-slate-800">{t('dashNextDeadline')}</span>
                <span className="text-rose-600 font-semibold">{t('dashTomorrow')}, 17:00</span>
              </div>
              <p className="text-[10px] text-slate-500 truncate">
                {t('dashDeadlineDesc')}
              </p>
            </div>
          </div>

          <button
            onClick={() => navigateTo('projects')}
            className="mt-3 pt-2.5 border-t border-slate-100 text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center justify-between w-full"
          >
            <span>{t('dashOpenKanban')}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Bento 6: Team-Chat Live Feed (Col-Span 1) */}
        <div className="bento-card">
          <div className="bento-card-title">
            <span className="flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
              {t('teamChat')}
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>

          <div className="flex-1 space-y-2 overflow-hidden">
            <div className="p-2.5 rounded-xl bg-slate-100/90 text-slate-800 text-xs leading-relaxed border border-slate-200/50">
              <strong className="text-blue-700 block text-[11px] mb-0.5">Sarah Weber:</strong>
              Haben wir das Abstimmungs-Meeting heute um 14:00 Uhr?
            </div>

            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-900 text-xs leading-relaxed border border-blue-200/60 ml-3">
              <strong className="text-blue-600 block text-[11px] mb-0.5">Dir:</strong>
              Ja, der Kalenderlink ist hinterlegt!
            </div>
          </div>

          <button
            onClick={() => navigateTo('chat')}
            className="mt-3 pt-2.5 border-t border-slate-100 text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center justify-between w-full"
          >
            <span>{t('dashGoToChannel')} #allgemein</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Bento 7: Dokumente / DMS Vault (Col-Span 1) */}
        <div className="bento-card">
          <div className="bento-card-title">
            <span className="flex items-center gap-1.5">
              <FolderLock className="w-3.5 h-3.5 text-blue-600" />
              {t('documents')}
            </span>
            <span className="text-[10px] font-bold text-slate-400">DMS</span>
          </div>

          <div className="flex-1 space-y-1.5 text-xs min-w-0">
            <div 
              onClick={() => navigateTo('documents')}
              className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 border-b border-slate-100 cursor-pointer min-w-0"
            >
              <span className="truncate font-medium text-slate-700">Arbeitsvertrag.pdf</span>
              <span className="text-slate-400 text-sm">📁</span>
            </div>
            <div 
              onClick={() => navigateTo('documents')}
              className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 border-b border-slate-100 cursor-pointer min-w-0"
            >
              <span className="truncate font-medium text-slate-700">Hausordnung.docx</span>
              <span className="text-slate-400 text-sm">📁</span>
            </div>
            <div 
              onClick={() => navigateTo('documents')}
              className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 cursor-pointer min-w-0"
            >
              <span className="truncate font-medium text-slate-700">Sicherheitsleitfaden.pdf</span>
              <span className="text-slate-400 text-sm">📁</span>
            </div>
          </div>

          <button
            onClick={() => navigateTo('documents')}
            className="mt-3 pt-2.5 border-t border-slate-100 text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center justify-between w-full"
          >
            <span>{t('dashDocVault')}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Bento 8: Mitarbeiter-Analyse (Auslastung & Wochenkurve) (Col-Span 3) */}
        <div className="md:col-span-3 bento-card">
          <div className="bento-card-title">
            <span className="flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              {t('dashStaffAnalysis')}
            </span>
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                97.4% {t('dashAttendance')}
              </span>
              <span className="text-[11px] font-bold text-blue-600 cursor-pointer hover:underline" onClick={() => navigateTo('reports')}>
                {t('dashFullReport')} →
              </span>
            </div>
          </div>

          {/* Bento Workload Chart Visualizer */}
          <div className="pt-3 pb-1 flex-1 flex flex-col justify-end">
            <div className="flex items-end justify-between gap-3 h-32 w-full px-2 border-b border-slate-200/80 pb-2">
              {workloadBars.map((bar) => (
                <div key={bar.dayKey} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                  <span className="text-[10px] font-mono text-slate-400 group-hover:text-blue-600 font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                    {bar.label}
                  </span>
                  <div
                    className={`w-full max-w-[48px] rounded-lg transition-all duration-300 ${
                      bar.highlight
                        ? 'bg-blue-600 shadow-md shadow-blue-500/20'
                        : 'bg-slate-200 hover:bg-blue-400'
                    }`}
                    style={{ height: bar.height }}
                  />
                  <span className={`text-[11px] font-bold mt-1 ${bar.highlight ? 'text-blue-600' : 'text-slate-500'}`}>
                    {t(bar.dayKey)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 pt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-4">
              <span>{t('dashAverage')} <strong>7.8 {t('dashHoursDay')}</strong></span>
              <span>{t('dashOvertimeBalance')} <strong className="text-emerald-600">+14.5 Std.</strong></span>
            </div>
            <span>{t('dashEuCompliance')}</span>
          </div>
        </div>

      </div>

      {/* Confirmation Dialog */}
      {confirmDialog.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                confirmDialog.action === 'approve' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
              }`}>
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                {confirmDialog.action === 'approve' ? 'تأكيد الموافقة' : 'تأكيد الرفض'}
              </h3>
            </div>
            <p className="text-sm text-slate-600 mb-6">
              {confirmDialog.action === 'approve' 
                ? `هل أنت متأكد من الموافقة على طلب الإجازة للموظف ${confirmDialog.employeeName}؟` 
                : `هل أنت متأكد من رفض طلب الإجازة للموظف ${confirmDialog.employeeName}؟`}
            </p>
            <div className="flex items-center gap-3 justify-end">
              <button
                onClick={() => setConfirmDialog({ show: false, action: 'approve', leaveId: '', employeeName: '' })}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition-colors"
              >
                إلغاء
              </button>
              <button
                onClick={confirmLeaveAction}
                className={`px-4 py-2 rounded-xl text-white font-semibold text-sm transition-colors ${
                  confirmDialog.action === 'approve' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {confirmDialog.action === 'approve' ? 'موافقة' : 'رفض'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Notification */}
      {showSuccess.show && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-3 animate-slide-up">
          <Check className="w-5 h-5" />
          <span className="font-semibold text-sm">{showSuccess.message}</span>
        </div>
      )}
    </div>
  );
};
