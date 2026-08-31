import React, { useState } from 'react';
import { 
  CalendarRange, 
  Plus, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  AlertCircle, 
  Filter, 
  ChevronLeft, 
  ChevronRight, 
  Users,
  Sun,
  Sunset,
  Moon,
  PhoneCall
} from './icons';
import { useApp } from '../context/AppContext';
import { ShiftType, ShiftRecord } from '../types';

export const ShiftPlannerView: React.FC = () => {
  const { 
    t, 
    shifts, 
    addShift, 
    employees, 
    activeCompany,
    currentRole 
  } = useApp();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedEmpId, setSelectedEmpId] = useState('emp-4');
  const [shiftType, setShiftType] = useState<ShiftType>('Frühschicht');
  const [shiftDate, setShiftDate] = useState('2026-08-25');
  const [startTime, setStartTime] = useState('06:00');
  const [endTime, setEndTime] = useState('14:30');
  const [location, setLocation] = useState('Zentrale Berlin');
  const [notes, setNotes] = useState('Reguläre Schichtübernahme');

  const companyShifts = shifts.filter(s => s.companyId === activeCompany.id);

  const daysOfWeek = [
    { date: '2026-08-24', label: 'Mo, 24. Aug' },
    { date: '2026-08-25', label: 'Di, 25. Aug' },
    { date: '2026-08-26', label: 'Mi, 26. Aug' },
    { date: '2026-08-27', label: 'Do, 27. Aug' },
    { date: '2026-08-28', label: 'Fr, 28. Aug' },
    { date: '2026-08-29', label: 'Sa, 29. Aug' },
    { date: '2026-08-30', label: 'So, 30. Aug' },
  ];

  const handleCreateShift = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find(e => e.id === selectedEmpId) || employees[0];

    addShift({
      employeeId: emp.id,
      employeeName: `${emp.firstName} ${emp.lastName}`,
      employeeAvatar: emp.avatar,
      department: emp.department,
      date: shiftDate,
      shiftType,
      startTime,
      endTime,
      hours: 8.5,
      location,
      notes,
      status: 'Bestätigt'
    });

    setIsAddModalOpen(false);
  };

  const getShiftIcon = (type: ShiftType) => {
    switch (type) {
      case 'Frühschicht': return <Sun className="w-3.5 h-3.5 text-amber-500" />;
      case 'Spätschicht': return <Sunset className="w-3.5 h-3.5 text-orange-500" />;
      case 'Nachtschicht': return <Moon className="w-3.5 h-3.5 text-indigo-500" />;
      case 'Bereitschaft': return <PhoneCall className="w-3.5 h-3.5 text-purple-500" />;
      default: return <Clock className="w-3.5 h-3.5 text-blue-500" />;
    }
  };

  const getShiftColor = (type: ShiftType) => {
    switch (type) {
      case 'Frühschicht': return 'bg-amber-50 border-amber-200 text-amber-900';
      case 'Spätschicht': return 'bg-orange-50 border-orange-200 text-orange-900';
      case 'Nachtschicht': return 'bg-indigo-50 border-indigo-200 text-indigo-900';
      case 'Bereitschaft': return 'bg-purple-50 border-purple-200 text-purple-900';
      default: return 'bg-blue-50 border-blue-200 text-blue-900';
    }
  };

  return (
    <div id="zenomix-shiftplanner-view" className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <CalendarRange className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-slate-900">{t('shiftPlanningTitle')}</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Wochenplan, Dienstpläne und Einsatzkoordination für {activeCompany.name}.
          </p>
        </div>

        {(currentRole === 'Admin' || currentRole === 'Manager') && (
          <button
            id="add-shift-btn"
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs md:text-sm font-semibold flex items-center gap-2 shadow-xs transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" />
            {t('addShift')}
          </button>
        )}
      </div>

      {/* Week Grid Navigation */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-slate-900">Kalenderwoche 35 • August 2026</span>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            {t('shFullyStaffed')}
          </span>
        </div>

        {/* Legend */}
        <div className="hidden lg:flex items-center gap-4 text-xs text-slate-600">
          <span className="flex items-center gap-1.5"><Sun className="w-3.5 h-3.5 text-amber-500" /> {t('shEarly')}</span>
          <span className="flex items-center gap-1.5"><Sunset className="w-3.5 h-3.5 text-orange-500" /> {t('shLate')}</span>
          <span className="flex items-center gap-1.5"><Moon className="w-3.5 h-3.5 text-indigo-500" /> {t('shNight')}</span>
          <span className="flex items-center gap-1.5"><PhoneCall className="w-3.5 h-3.5 text-purple-500" /> {t('shOnCall')}</span>
        </div>
      </div>

      {/* Interactive Week Schedule Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
        {daysOfWeek.map((day, idx) => {
          const dayShifts = companyShifts.filter(s => s.date === day.date);
          const isToday = day.date === '2026-08-24';

          return (
            <div 
              key={day.date}
              className={`p-3 rounded-2xl border transition-all space-y-2.5 min-h-[320px] flex flex-col ${
                isToday 
                  ? 'bg-blue-50/40 border-blue-400 ring-2 ring-blue-400/20 shadow-xs' 
                  : 'bg-white border-slate-200/80'
              }`}
            >
              {/* Day Header */}
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className={`text-xs font-bold ${isToday ? 'text-blue-700' : 'text-slate-800'}`}>
                  {day.label}
                </span>
                {isToday && (
                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-blue-600 text-white">
                    {t('shToday')}
                  </span>
                )}
              </div>

              {/* Shift Blocks */}
              <div className="space-y-2 flex-1">
                {dayShifts.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-center p-4 text-[11px] text-slate-300">
                    {t('shNone')}
                  </div>
                ) : (
                  dayShifts.map(shift => (
                    <div 
                      key={shift.id}
                      className={`p-2.5 rounded-xl border text-xs space-y-1.5 ${getShiftColor(shift.shiftType)}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold flex items-center gap-1 text-[11px]">
                          {getShiftIcon(shift.shiftType)}
                          {shift.shiftType}
                        </span>
                        <span className="text-[10px] font-mono font-semibold">
                          {shift.startTime} - {shift.endTime}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 pt-1 border-t border-black/5 min-w-0">
                        <img 
                          src={shift.employeeAvatar} 
                          alt={shift.employeeName} 
                          className="w-5 h-5 rounded-full object-cover" 
                        />
                        <span className="font-semibold text-[11px] truncate">{shift.employeeName}</span>
                      </div>

                      <p className="text-[10px] opacity-75 truncate flex items-center gap-1">
                        <MapPin className="w-2.5 h-2.5 shrink-0" />
                        {shift.location}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Shift Modal */}
      {isAddModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-panel modal-lg space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <CalendarRange className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{t('addShift')}</h3>
              </div>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateShift} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t('shEmployee')}</label>
                <select
                  value={selectedEmpId}
                  onChange={(e) => setSelectedEmpId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                >
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.firstName} {emp.lastName} ({emp.department})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('shType')}</label>
                  <select
                    value={shiftType}
                    onChange={(e) => {
                      const val = e.target.value as ShiftType;
                      setShiftType(val);
                      if (val === 'Frühschicht') { setStartTime('06:00'); setEndTime('14:30'); }
                      else if (val === 'Spätschicht') { setStartTime('14:00'); setEndTime('22:30'); }
                      else if (val === 'Nachtschicht') { setStartTime('22:00'); setEndTime('06:30'); }
                      else if (val === 'Bereitschaft') { setStartTime('18:00'); setEndTime('06:00'); }
                    }}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  >
                    <option value="Frühschicht">{t('shEarlyFull')}</option>
                    <option value="Spätschicht">{t('shLateFull')}</option>
                    <option value="Nachtschicht">{t('shNightFull')}</option>
                    <option value="Bereitschaft">{t('shOnCallFull')}</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('shDate')}</label>
                  <input
                    type="date"
                    required
                    value={shiftDate}
                    onChange={(e) => setShiftDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('shStart')}</label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('shEnd')}</label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t('shLocation')}</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="z.B. Klinik Mitte oder Zentrale Berlin"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs"
                >
                  {t('shSave')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
