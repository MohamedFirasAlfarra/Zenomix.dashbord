import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Clock, 
  BadgeEuro, 
  Calendar, 
  Download, 
  CheckCircle2, 
  ArrowUpRight, 
  Building2,
  FileSpreadsheet
} from './icons';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area 
} from 'recharts';
import { useApp } from '../context/AppContext';

export const ReportsAnalyticsView: React.FC = () => {
  const { 
    t, 
    activeCompany, 
    employees, 
    timeRecords, 
    payrolls,
    fmtCurrency
  } = useApp();

  const [timeRange, setTimeRange] = useState('2026-Q3');

  const compEmployees = employees.filter(e => e.companyId === activeCompany.id);
  const compPayrolls = payrolls.filter(p => p.companyId === activeCompany.id);

  // Department distribution
  const deptMap: Record<string, number> = {};
  compEmployees.forEach(e => {
    deptMap[e.department] = (deptMap[e.department] || 0) + 1;
  });

  const departmentData = Object.entries(deptMap).map(([name, count]) => ({
    name,
    count
  }));

  // Salary per month trend
  const salaryTrendData = [
    { month: 'Apr 26', volume: 22400 },
    { month: 'Mai 26', volume: 23100 },
    { month: 'Jun 26', volume: 24500 },
    { month: 'Jul 26', volume: 26000 },
    { month: 'Aug 26', volume: compPayrolls.reduce((sum, p) => sum + p.grossSalary, 0) || 28200 }
  ];

  // Overtime by employee
  const overtimeData = [
    { name: 'Dr. Sarah Weber', hours: 4.5 },
    { name: 'Marcus Becker', hours: 6.0 },
    { name: 'Lisa Hoffmann', hours: 2.0 },
    { name: 'Alexander Vogt', hours: 3.5 },
    { name: 'Elena Richter', hours: 1.0 },
  ];

  /**
   * Recharts schreibt diese Werte direkt in SVG-Attribute und kann dort keine
   * CSS-Variablen auflösen. Deshalb sind die Farben der überarbeiteten Palette
   * hier als Hex-Entsprechung hinterlegt (siehe index.css, @theme).
   */
  const CHART = {
    primary: '#1d4ed8',   // blue-600 (neu)
    primarySoft: '#3b6ff0',
    axis: '#64748b',      // slate-500 – kontraststark genug für Achsentext
    grid: '#eef1f6',      // slate-100
  };

  const PIE_COLORS = ['#1d4ed8', '#3b6ff0', '#6b93f5', '#9db8f8', '#c8d8fc'];

  const handleExportPDF = () => {
    window.print();
  };

  return (
    <div id="zenomix-reports-view" className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <BarChart3 className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-slate-900">{t('reportsTitle')}</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Personalcontrolling, Arbeitszeitanalysen, Überstundenkontingente und Lohnkostenentwicklung für {activeCompany.name}.
          </p>
        </div>

        <button
          onClick={handleExportPDF}
          className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs md:text-sm font-semibold flex items-center gap-2 shadow-xs transition-colors shrink-0"
        >
          <FileSpreadsheet className="w-4 h-4" />
          {t('rpPrint')}
        </button>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-1.5">
          <span className="text-xs font-semibold text-slate-500">{t('rpAttendance')}</span>
          <p className="text-2xl font-bold text-emerald-600">97.4%</p>
          <p className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
            <ArrowUpRight className="w-3 h-3" /> +1.2% im Vergleich zum Vormonat
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-1.5">
          <span className="text-xs font-semibold text-slate-500">{t('rpOvertimeTotal')}</span>
          <p className="text-2xl font-bold text-amber-600">38.5 Std</p>
          <p className="text-[11px] text-slate-400">Durchschnittlich 3.2 Std / Vollzeitkraft</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-1.5">
          <span className="text-xs font-semibold text-slate-500">{t('rpSickRate')}</span>
          <p className="text-2xl font-bold text-blue-600">2.6%</p>
          <p className="text-[11px] text-slate-400">Branchenschnitt liegt bei 4.8%</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-1.5">
          <span className="text-xs font-semibold text-slate-500">{t('rpTurnover')}</span>
          <p className="text-2xl font-bold text-purple-600">3.1%</p>
          <p className="text-[11px] text-slate-400">{t('rpRetention')}</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Salary Volume Trend */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">{t('rpPayrollTrend')}</h3>
            <span className="text-xs font-semibold text-blue-600">2026 Trend</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salaryTrendData}>
                <defs>
                  <linearGradient id="salaryGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CHART.primary} stopOpacity={0.2}/>
                    <stop offset="95%" stopColor={CHART.primary} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={CHART.grid} />
                <XAxis dataKey="month" stroke={CHART.axis} fontSize={11} />
                <YAxis stroke={CHART.axis} fontSize={11} tickFormatter={(val) => `${val / 1000}k€`} />
                <Tooltip 
                  formatter={(value: any) => [`${fmtCurrency(Number(value))}`, 'Bruttolohnsumme']}
                />
                <Area type="monotone" dataKey="volume" stroke={CHART.primary} strokeWidth={2.5} fillOpacity={1} fill="url(#salaryGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Overtime Leaderboard */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">{t('rpOvertimeTop')}</h3>
            <span className="text-xs font-semibold text-amber-600">{t('rpTimeOffOrPay')}</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overtimeData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={CHART.grid} />
                <XAxis type="number" stroke={CHART.axis} fontSize={11} />
                <YAxis dataKey="name" type="category" stroke={CHART.axis} fontSize={11} width={90} />
                <Tooltip formatter={(val: any) => [`${val} Stunden`, 'Überstunden']} />
                <Bar dataKey="hours" fill={CHART.primarySoft} radius={[0, 6, 6, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
