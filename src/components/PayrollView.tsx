import React, { useState } from 'react';
import { 
  BadgeEuro, 
  Download, 
  Upload, 
  FileText, 
  CheckCircle2, 
  Printer, 
  Filter, 
  Play, 
  ArrowUpRight, 
  Calculator,
  ShieldCheck,
  Building,
  Eye
} from './icons';
import { useApp } from '../context/AppContext';
import { FALLBACK_AVATAR } from '../utils/avatar';
import { PayrollRecord } from '../types';

interface PayrollViewProps {
  onOpenPayslipModal: (record: PayrollRecord) => void;
}

export const PayrollView: React.FC<PayrollViewProps> = ({ onOpenPayslipModal }) => {
  const { 
    t, 
    payrolls, 
    generateMonthlyPayrolls, 
    uploadPayrollDoc, 
    activeCompany, 
    currentRole,
    employees,
    fmtCurrency,
    fmtNumber
  } = useApp();

  const [selectedMonth, setSelectedMonth] = useState('2026-08');
  const [selectedDept, setSelectedDept] = useState('all');
  const [uploadTargetEmpId, setUploadTargetEmpId] = useState<string | null>(null);

  const companyPayrolls = payrolls.filter(p => p.companyId === activeCompany.id && p.month === selectedMonth);

  const filteredPayrolls = companyPayrolls.filter(p => {
    if (selectedDept === 'all') return true;
    return p.department === selectedDept;
  });

  const totalGross = companyPayrolls.reduce((sum, p) => sum + p.grossSalary, 0);
  const totalNet = companyPayrolls.reduce((sum, p) => sum + p.netSalary, 0);
  const totalTaxes = companyPayrolls.reduce((sum, p) => sum + p.wageTax + p.solidaritySurcharge, 0);
  const totalSV = companyPayrolls.reduce((sum, p) => sum + p.healthInsurance + p.pensionInsurance + p.careInsurance + p.unemploymentInsurance, 0);
  const totalEmployer = companyPayrolls.reduce((sum, p) => sum + p.grossSalary + p.employerContributions, 0);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, empId: string) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      uploadPayrollDoc(empId, file.name);
    }
  };

  return (
    <div id="zenomix-payroll-view" className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <BadgeEuro className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-slate-900">{t('payrollTitle')}</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Rechtskonforme Brutto-Netto-Abrechnungen, Beitragsnachweise, Lohnsteuern und PDF-Verwaltung für {activeCompany.name}.
          </p>
        </div>

        {(currentRole === 'Admin' || currentRole === 'Buchhalter') && (
          <button
            id="run-monthly-payroll-btn"
            onClick={generateMonthlyPayrolls}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs md:text-sm font-semibold flex items-center gap-2 shadow-xs transition-colors shrink-0"
          >
            <Play className="w-4 h-4 fill-current" />
            {t('runMonthlyBatch')} (August 2026)
          </button>
        )}
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-1.5">
          <span className="text-xs font-semibold text-slate-500">{t('grossSalary')} Gesamt</span>
          <p className="text-2xl font-bold text-slate-900">{fmtCurrency(totalGross)}</p>
          <p className="text-[11px] text-slate-400">{companyPayrolls.length} Abrechnungen</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-1.5">
          <span className="text-xs font-semibold text-slate-500">{t('netSalary')} Auszahlung</span>
          <p className="text-2xl font-bold text-emerald-600">{fmtCurrency(totalNet)}</p>
          <p className="text-[11px] text-slate-400">{t('plSepa')}</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-1.5">
          <span className="text-xs font-semibold text-slate-500">{t('plTaxSoli')}</span>
          <p className="text-2xl font-bold text-blue-600">{fmtCurrency(totalTaxes)}</p>
          <p className="text-[11px] text-slate-400">{t('plElster')}</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-1.5">
          <span className="text-xs font-semibold text-slate-500">{t('employerTotal')}</span>
          <p className="text-2xl font-bold text-purple-600">{fmtCurrency(totalEmployer)}</p>
          <p className="text-[11px] text-slate-400">{t('plEmployerShare')}</p>
        </div>
      </div>

      {/* Payroll Table */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900">
              Mitarbeiter-Lohnabrechnungen ({selectedMonth})
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
            >
              <option value="2026-08">August 2026</option>
              <option value="2026-07">Juli 2026</option>
              <option value="2026-06">Juni 2026</option>
            </select>
          </div>
        </div>

        <div className="table-scroll">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider border-y border-slate-200/70">
              <tr>
                <th className="py-3 px-4">{t('employees')}</th>
                <th className="py-3 px-4">{t('empDepartment')}</th>
                <th className="py-3 px-4">{t('plGross')}</th>
                <th className="py-3 px-4">{t('psWageTax')}</th>
                <th className="py-3 px-4">{t('plSocial')}</th>
                <th className="py-3 px-4 font-bold text-slate-800">{t('plNet')}</th>
                <th className="py-3 px-4">{t('plStatus')}</th>
                <th className="py-3 px-4 text-right">{t('plActions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPayrolls.map(record => {
                const emp = employees.find(e => e.id === record.employeeId);
                const totalSVEmployee = record.healthInsurance + record.pensionInsurance + record.careInsurance + record.unemploymentInsurance;

                return (
                  <tr key={record.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-900 flex items-center gap-2">
                      <img 
                        src={emp?.avatar || FALLBACK_AVATAR} 
                        alt={record.employeeName} 
                        className="w-7 h-7 rounded-lg object-cover" 
                      />
                      <div>
                        <p>{record.employeeName}</p>
                        <p className="text-[10px] text-slate-400 font-normal">{record.employeeRole}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{record.department}</td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      {fmtCurrency(record.grossSalary)}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">
                      {(record.wageTax + fmtNumber(record.solidaritySurcharge))} €
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">
                      {fmtCurrency(totalSVEmployee)}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-700 text-sm">
                      {fmtCurrency(record.netSalary)}
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1 w-fit">
                        <CheckCircle2 className="w-3 h-3" />
                        {record.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* View Payslip PDF Modal */}
                        <button
                          onClick={() => onOpenPayslipModal(record)}
                          className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold flex items-center gap-1 transition-colors"
                          title={t('plViewPrint')}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{t('plPreview')}</span>
                        </button>

                        {/* Upload replacement PDF file */}
                        <label 
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium flex items-center gap-1 cursor-pointer transition-colors"
                          title={t('plAttachPdf')}
                        >
                          <Upload className="w-3.5 h-3.5 text-slate-500" />
                          <span className="hidden sm:inline">{t('plUpload')}</span>
                          <input
                            type="file"
                            accept=".pdf"
                            className="hidden"
                            onChange={(e) => handleFileUpload(e, record.employeeId)}
                          />
                        </label>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
