import React, { useState } from 'react';
import { 
  CalendarDays, 
  Plus, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertCircle, 
  HeartPulse, 
  Palmtree, 
  GraduationCap, 
  Baby, 
  Filter,
  Calendar as CalendarIcon,
  ChevronRight,
  User
} from './icons';
import { useApp } from '../context/AppContext';
import { LeaveType, LeaveRequest } from '../types';

interface LeaveManagementViewProps {
  isApplyModalOpen: boolean;
  setIsApplyModalOpen: (open: boolean) => void;
}

export const LeaveManagementView: React.FC<LeaveManagementViewProps> = ({
  isApplyModalOpen,
  setIsApplyModalOpen
}) => {
  const { 
    t, 
    leaveRequests, 
    addLeaveRequest, 
    updateLeaveStatus, 
    currentUser, 
    currentRole, 
    activeCompany,
    employees 
  } = useApp();

  const [type, setType] = useState<LeaveType>('Urlaub');
  const [startDate, setStartDate] = useState('2026-09-01');
  const [endDate, setEndDate] = useState('2026-09-08');
  const [totalDays, setTotalDays] = useState(6);
  const [reason, setReason] = useState('Jahresurlaub');
  const [rejectModalLeaveId, setRejectModalLeaveId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [filterType, setFilterType] = useState('all');

  const companyLeaves = leaveRequests.filter(l => l.companyId === activeCompany.id);

  const filteredLeaves = companyLeaves.filter(l => {
    if (filterType === 'all') return true;
    return l.status === filterType;
  });

  const handleCreateLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate) return;

    addLeaveRequest({
      type,
      startDate,
      endDate,
      totalDays: Number(totalDays),
      reason
    });

    setIsApplyModalOpen(false);
    setReason('');
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (rejectModalLeaveId) {
      updateLeaveStatus(rejectModalLeaveId, 'Abgelehnt', rejectReason || 'Betriebliche Gründe');
      setRejectModalLeaveId(null);
      setRejectReason('');
    }
  };

  const getLeaveIcon = (lt: LeaveType) => {
    switch (lt) {
      case 'Urlaub': return <Palmtree className="w-4 h-4 text-emerald-600" />;
      case 'Krankheit': return <HeartPulse className="w-4 h-4 text-rose-600" />;
      case 'Fortbildung': return <GraduationCap className="w-4 h-4 text-blue-600" />;
      case 'Elternzeit': return <Baby className="w-4 h-4 text-purple-600" />;
      default: return <CalendarDays className="w-4 h-4 text-amber-600" />;
    }
  };

  return (
    <div id="zenomix-leave-view" className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <CalendarDays className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-slate-900">{t('leaveManagement')}</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Urlaubsanträge, AU-Krankmeldungen, Sonderurlaub und Genehmigungsworkflows für {activeCompany.name}.
          </p>
        </div>

        <button
          id="open-leave-modal-btn"
          onClick={() => setIsApplyModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs md:text-sm font-semibold flex items-center gap-2 shadow-xs transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          {t('applyLeave')}
        </button>
      </div>

      {/* Quota Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-2">
          <span className="text-xs font-semibold text-slate-500">{t('vacationDaysRemaining')}</span>
          <p className="text-3xl font-bold text-slate-900">
            {currentUser.vacationDaysTotal - currentUser.vacationDaysUsed} <span className="text-sm font-normal text-slate-400">{t('days')}</span>
          </p>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div 
              className="bg-blue-600 h-full rounded-full" 
              style={{ width: `${((currentUser.vacationDaysTotal - currentUser.vacationDaysUsed) / currentUser.vacationDaysTotal) * 100}%` }}
            />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-2">
          <span className="text-xs font-semibold text-slate-500">{t('vacationDaysUsed')}</span>
          <p className="text-3xl font-bold text-emerald-600">
            {currentUser.vacationDaysUsed} <span className="text-sm font-normal text-slate-400">{t('days')}</span>
          </p>
          <p className="text-[11px] text-slate-400">Bereits beansprucht im Kalenderjahr 2026</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-2">
          <span className="text-xs font-semibold text-slate-500">{t('vacationDaysTotal')}</span>
          <p className="text-3xl font-bold text-slate-900">
            {currentUser.vacationDaysTotal} <span className="text-sm font-normal text-slate-400">{t('days')}</span>
          </p>
          <p className="text-[11px] text-slate-400">{t('lvContractual')}</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-2">
          <span className="text-xs font-semibold text-slate-500">{t('pendingApprovals')}</span>
          <p className="text-3xl font-bold text-amber-600">
            {companyLeaves.filter(l => l.status === 'Ausstehend').length} <span className="text-sm font-normal text-slate-400">{t('lvRequests')}</span>
          </p>
          <p className="text-[11px] text-slate-400">{t('lvAwaiting')}</p>
        </div>
      </div>

      {/* Requests List */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900">Alle Abwesenheitsanträge ({companyLeaves.length})</h2>
          
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
            >
              <option value="all">{t('lvAllStatus')}</option>
              <option value="Ausstehend">{t('dashPending')}</option>
              <option value="Genehmigt">{t('lvApproved')}</option>
              <option value="Abgelehnt">{t('lvRejected')}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredLeaves.map(leave => (
            <div
              key={leave.id}
              className={`p-5 rounded-2xl border transition-all space-y-3.5 ${
                leave.status === 'Ausstehend' 
                  ? 'bg-amber-50/40 border-amber-200 shadow-xs' 
                  : leave.status === 'Genehmigt'
                  ? 'bg-white border-slate-200/80'
                  : 'bg-rose-50/20 border-rose-200'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img 
                    src={leave.employeeAvatar} 
                    alt={leave.employeeName} 
                    className="w-11 h-11 rounded-xl object-cover ring-1 ring-slate-200" 
                  />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{leave.employeeName}</h3>
                    <p className="text-xs text-slate-500">{leave.employeeDepartment}</p>
                  </div>
                </div>

                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 ${
                  leave.status === 'Genehmigt'
                    ? 'bg-emerald-100 text-emerald-800'
                    : leave.status === 'Ausstehend'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-100 text-rose-800'
                }`}>
                  {leave.status === 'Genehmigt' && <CheckCircle2 className="w-3 h-3" />}
                  {leave.status === 'Ausstehend' && <Clock className="w-3 h-3" />}
                  {leave.status === 'Abgelehnt' && <XCircle className="w-3 h-3" />}
                  {leave.status}
                </span>
              </div>

              {/* Date details */}
              <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/60 space-y-1.5 text-xs">
                <div className="flex items-center justify-between font-semibold text-slate-800">
                  <span className="flex items-center gap-1.5">
                    {getLeaveIcon(leave.type)}
                    {leave.type}
                  </span>
                  <span>{leave.totalDays} Werktage</span>
                </div>
                <div className="flex items-center justify-between text-slate-600 text-[11px]">
                  <span>Zeitraum: {leave.startDate} bis {leave.endDate}</span>
                  <span>Beantragt am: {leave.appliedAt}</span>
                </div>
                <p className="text-[11px] text-slate-500 italic pt-1 border-t border-slate-200/60">
                  "{leave.reason}"
                </p>
                {leave.approvedBy && (
                  <p className="text-[10px] font-medium text-emerald-700 pt-0.5">
                    ✓ Genehmigt durch {leave.approvedBy} ({leave.approvedAt})
                  </p>
                )}
                {leave.rejectionReason && (
                  <p className="text-[10px] font-medium text-rose-700 pt-0.5">
                    ✗ Grund der Ablehnung: {leave.rejectionReason}
                  </p>
                )}
              </div>

              {/* Approval Buttons for Admin / Manager */}
              {leave.status === 'Ausstehend' && (currentRole === 'Admin' || currentRole === 'Manager') && (
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => updateLeaveStatus(leave.id, 'Genehmigt')}
                    className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {t('approve')}
                  </button>
                  <button
                    onClick={() => setRejectModalLeaveId(leave.id)}
                    className="py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors"
                  >
                    {t('reject')}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Apply Leave Modal */}
      {isApplyModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-panel modal-lg space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <CalendarDays className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{t('newLeaveRequest')}</h3>
              </div>
              <button 
                onClick={() => setIsApplyModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateLeave} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t('leaveType')} *</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as LeaveType)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                >
                  <option value="Urlaub">{t('lvTypeVacation')}</option>
                  <option value="Krankheit">{t('lvTypeSick')}</option>
                  <option value="Sonderurlaub">{t('lvTypeSpecial')}</option>
                  <option value="Elternzeit">{t('lvTypeParental')}</option>
                  <option value="Fortbildung">{t('lvTypeTraining')}</option>
                </select>
              </div>

              <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('startDate')} *</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('endDate')} *</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t('lvWorkdays')}</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={30}
                  value={totalDays}
                  onChange={(e) => setTotalDays(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t('reason')}</label>
                <textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Begründung oder Vertretungsregelung eingeben..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsApplyModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs"
                >
                  {t('submitRequest')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectModalLeaveId && (
        <div className="modal-backdrop">
          <div className="modal-panel modal-md space-y-4">
            <h3 className="text-base font-bold text-slate-900">{t('lvRejectRequest')}</h3>
            <p className="text-xs text-slate-500">
              Bitte geben Sie eine kurze Begründung für die Ablehnung an:
            </p>
            <form onSubmit={handleConfirmReject} className="space-y-3">
              <textarea
                rows={3}
                required
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="z.B. Personelle Unterbesetzung in dieser Schichtwoche"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectModalLeaveId(null)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
                >
                  {t('lvConfirmReject')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
