import React from 'react';
import { 
  Printer, 
  Download, 
  X, 
  Building2, 
  CheckCircle2, 
  ShieldCheck,
  BadgeEuro
} from './icons';
import { PayrollRecord } from '../types';
import { useApp } from '../context/AppContext';
import { protectedValue } from '../security/privacy';

interface PayslipModalProps {
  record: PayrollRecord | null;
  onClose: () => void;
}

export const PayslipModal: React.FC<PayslipModalProps> = ({ record, onClose }) => {
  const { activeCompany, t, employees, currentRole, currentUser,
    fmtCurrency,
    fmtNumber
  } = useApp();

  if (!record) return null;

  /**
   * Steuerklasse, SV-Nummer und IBAN stehen NICHT im Abrechnungsdatensatz –
   * sie gehören zum Personalstammsatz. Vorher wurden sie direkt von `record`
   * gelesen (record.taxClass, record.iban, …); diese Felder existieren dort
   * nicht und waren im Ausdruck schlicht leer.
   *
   * Jetzt: aus dem Mitarbeiterdatensatz geholt und rollenabhängig maskiert.
   */
  const employee = employees.find((e) => e.id === record.employeeId);
  const isOwnPayslip = record.employeeId === currentUser.id;

  const taxClassValue = employee
    ? protectedValue('taxClass', employee.taxClass, currentRole, isOwnPayslip)
    : '–';
  const ssnValue = employee
    ? protectedValue('socialSecurityNumber', employee.socialSecurityNumber, currentRole, isOwnPayslip)
    : '–';
  const ibanValue = employee
    ? protectedValue('iban', employee.iban, currentRole, isOwnPayslip)
    : '–';

  const totalEmployeeSV = 
    record.healthInsurance + 
    record.pensionInsurance + 
    record.careInsurance + 
    record.unemploymentInsurance;

  const totalDeductions = record.wageTax + record.solidaritySurcharge + totalEmployeeSV;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-panel modal-xl space-y-6 print:p-0 print:border-none print:shadow-none">
        {/* Top Control Bar (Hidden in Print) */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 print:hidden">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <BadgeEuro className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Entgeltabrechnung {record.month} (DIN 5008)
              </h3>
              <p className="text-xs text-slate-500">{record.employeeName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t('psPrint')}</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* DIN 5008 Compliant German Payslip Document Paper Container */}
        <div id="printable-payslip" className="p-8 border border-slate-200 rounded-2xl bg-white space-y-6 font-sans text-slate-800 text-xs">
          {/* Header */}
          <div className="flex justify-between items-start border-b-2 border-slate-900 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-black tracking-tight text-blue-600">zenomix</span>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t('psHrPayroll')}</span>
              </div>
              <p className="font-bold text-slate-900 mt-1">{activeCompany.name}</p>
              <p className="text-[11px] text-slate-500">{activeCompany.address}, {activeCompany.postalCode} {activeCompany.city}</p>
              <p className="text-[11px] text-slate-500">St-Nr: {activeCompany.taxId} • HRB: {activeCompany.registrationNumber}</p>
            </div>

            <div className="text-right">
              <h2 className="text-base font-black uppercase tracking-wider text-slate-900">{t('psTitle')}</h2>
              <p className="text-xs text-slate-600 font-bold mt-1">Abrechnungsmonat: {record.month}</p>
              <p className="text-[11px] text-slate-500">Erstellt am: {new Date().toISOString().split('T')[0]}</p>
              <p className="text-[11px] font-mono text-slate-400">Beleg-Nr: {record.id}</p>
            </div>
          </div>

          {/* Employee & Tax Master Data */}
          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
            <div className="space-y-1">
              <p><strong className="text-slate-900">{t('psEmployee')}</strong> {record.employeeName}</p>
              <p><strong className="text-slate-900">{t('psStaffNo')}</strong> {record.employeeId}</p>
              <p><strong className="text-slate-900">{t('psDepartment')}</strong> {record.department}</p>
              <p><strong className="text-slate-900">{t('psJob')}</strong> {record.employeeRole}</p>
            </div>

            <div className="space-y-1 text-slate-700">
              <p><strong className="text-slate-900">{t('empTaxClassLabel')}</strong> {taxClassValue} / 0,0 Kinderfreibetrag</p>
              <p className="force-ltr"><strong className="text-slate-900">{t('psSsn')}</strong> {ssnValue}</p>
              <p className="force-ltr"><strong className="text-slate-900">{t('empIbanLabel')}</strong> {ibanValue}</p>
              <p><strong className="text-slate-900">{t('psHealthFund')}</strong> Techniker Krankenkasse (1,7% ZB)</p>
            </div>
          </div>

          {/* Gross Earnings Table */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 uppercase text-[11px] tracking-wider border-b border-slate-200 pb-1">
              1. Bezüge (Brutto)
            </h4>
            <div className="table-scroll">
              <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-slate-500 border-b border-slate-100">
                  <th className="py-1.5">{t('psWageType')}</th>
                  <th className="py-1.5">{t('psDescription')}</th>
                  <th className="py-1.5 text-right">{t('psAmount')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-1.5 font-mono">1000</td>
                  <td className="py-1.5">{t('psBaseSalary')}</td>
                  <td className="py-1.5 font-mono text-right">{fmtCurrency(record.grossSalary)}</td>
                </tr>
                {record.bonuses > 0 && (
                  <tr>
                    <td className="py-1.5 font-mono">2050</td>
                    <td className="py-1.5">{t('psBonus')}</td>
                    <td className="py-1.5 font-mono text-right">{fmtCurrency(record.bonuses)}</td>
                  </tr>
                )}
                <tr className="font-bold bg-slate-50/80">
                  <td colSpan={2} className="py-2 text-slate-900">{t('psTotalGross')}</td>
                  <td className="py-2 font-mono text-right text-slate-900">
                    {fmtCurrency(record.grossSalary)}
                  </td>
                </tr>
              </tbody>
            </table>
              </div>
          </div>

          {/* Taxes & Social Security Deductions */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 uppercase text-[11px] tracking-wider border-b border-slate-200 pb-1">
              2. Gesetzliche Abzüge (Steuern & Sozialversicherung)
            </h4>
            <div className="grid grid-cols-1 xs:grid-cols-2 gap-4">
              {/* Steuern */}
              <div className="table-scroll">
                <table className="w-full text-xs">
                <thead>
                  <tr className="text-slate-500 border-b border-slate-100 text-left">
                    <th className="py-1">{t('psTaxDeduction')}</th>
                    <th className="py-1 text-right">{t('psAmount')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-1">{t('psWageTax')}</td>
                    <td className="py-1 font-mono text-right text-rose-600">-{fmtCurrency(record.wageTax)}</td>
                  </tr>
                  <tr>
                    <td className="py-1">{t('psSoli')}</td>
                    <td className="py-1 font-mono text-right text-rose-600">-{fmtCurrency(record.solidaritySurcharge)}</td>
                  </tr>
                </tbody>
              </table>
              </div>

              {/* SV */}
              <div className="table-scroll">
                <table className="w-full text-xs">
                <thead>
                  <tr className="text-slate-500 border-b border-slate-100 text-left">
                    <th className="py-1">{t('psSocialEmployee')}</th>
                    <th className="py-1 text-right">{t('psAmount')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-1">{t('psHealthIns')}</td>
                    <td className="py-1 font-mono text-right text-rose-600">-{fmtCurrency(record.healthInsurance)}</td>
                  </tr>
                  <tr>
                    <td className="py-1">{t('psPensionIns')}</td>
                    <td className="py-1 font-mono text-right text-rose-600">-{fmtCurrency(record.pensionInsurance)}</td>
                  </tr>
                  <tr>
                    <td className="py-1">{t('psCareIns')}</td>
                    <td className="py-1 font-mono text-right text-rose-600">-{fmtCurrency(record.careInsurance)}</td>
                  </tr>
                  <tr>
                    <td className="py-1">{t('psUnemploymentIns')}</td>
                    <td className="py-1 font-mono text-right text-rose-600">-{fmtCurrency(record.unemploymentInsurance)}</td>
                  </tr>
                </tbody>
              </table>
              </div>
            </div>
          </div>

          {/* Net Payout Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-blue-950 text-white flex items-center justify-between">
            <div>
              <span className="text-xs uppercase tracking-wider text-slate-300 font-semibold">{t('psNetPayout')}</span>
              <p className="text-xs text-slate-400 force-ltr">Wird überwiesen auf Konto {ibanValue}</p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black font-mono text-emerald-400">
                {fmtCurrency(record.netSalary)}
              </span>
            </div>
          </div>

          {/* Employer cost info footer */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[10px] text-slate-500 flex justify-between items-center">
            <span>Arbeitgeberbelastung gesamt (AG-Brutto): {(record.grossSalary + fmtNumber(record.employerContributions), 2)} €</span>
            <span>Elektronisch erstellt mit Zenomix Cloud HR • Gültig ohne Unterschrift</span>
          </div>
        </div>

        {/* Modal Close Button */}
        <div className="flex justify-end print:hidden">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
          >
            {t('close')}
          </button>
        </div>
      </div>
    </div>
  );
};
