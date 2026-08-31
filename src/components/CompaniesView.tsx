import React, { useState } from 'react';
import {
  Building2,
  Plus,
  MapPin,
  Phone,
  Mail,
  Globe,
  Users,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Edit2,
  Truck,
  Bolt,
  Industry,
  Hospital,
  Flask,
  Store,
  Landmark,
  type IconProps,
} from './icons';
import { useApp } from '../context/AppContext';
import { Company } from '../types';

/** Ordnet den gespeicherten Logo-Schlüssel einer FontAwesome-Komponente zu. */
const COMPANY_ICONS: Record<string, React.FC<IconProps>> = {
  building: Building2,
  truck:    Truck,
  bolt:     Bolt,
  industry: Industry,
  hospital: Hospital,
  flask:    Flask,
  store:    Store,
  landmark: Landmark,
};

const ICON_OPTIONS = [
  { key: 'building', label: 'Gebäude' },
  { key: 'truck',    label: 'Logistik' },
  { key: 'bolt',     label: 'Technik' },
  { key: 'industry', label: 'Industrie' },
  { key: 'hospital', label: 'Gesundheit' },
  { key: 'flask',    label: 'Labor / Pharma' },
  { key: 'store',    label: 'Handel' },
  { key: 'landmark', label: 'Finanzen / Recht' },
] as const;

const CompanyIcon: React.FC<{ logoKey: string; className?: string }> = ({ logoKey, className }) => {
  const Icon = COMPANY_ICONS[logoKey] ?? Building2;
  return <Icon className={className} />;
};

export const CompaniesView: React.FC = () => {
  const { 
    t, 
    companies, 
    activeCompany, 
    setActiveCompanyId, 
    addCompany, 
    employees,
    currentRole 
  } = useApp();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newCompanyCity, setNewCompanyCity] = useState('Frankfurt am Main');
  const [newCompanyAddress, setNewCompanyAddress] = useState('Mainzer Landstraße 45');
  const [newCompanyIndustry, setNewCompanyIndustry] = useState('Personaldienstleistung & Zeitarbeit');
  const [newCompanyEmail, setNewCompanyEmail] = useState('zentrale@zenomix.de');
  const [newCompanyLogo, setNewCompanyLogo] = useState('building');

  const handleCreateCompany = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompanyName.trim()) return;

    addCompany({
      name: newCompanyName,
      city: newCompanyCity,
      address: newCompanyAddress,
      industry: newCompanyIndustry,
      email: newCompanyEmail,
      logo: newCompanyLogo,
      code: `ZNX-${newCompanyCity.slice(0, 3).toUpperCase()}-${Math.floor(10 + Math.random() * 90)}`
    });

    setIsCreateModalOpen(false);
    setNewCompanyName('');
  };

  return (
    <div id="zenomix-companies-view" className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <Building2 className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-slate-900">{t('companies')}</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-xl">
            Mandantenverwaltung & Multi-Tenant-Struktur. Verwalten Sie mehrere Tochtergesellschaften, Personaldienstleistungs-Filialen und Standorte auf einer zentralen Zenomix Hauptinstanz.
          </p>
        </div>

        {currentRole === 'Admin' && (
          <button
            id="add-company-btn"
            onClick={() => setIsCreateModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs md:text-sm font-semibold flex items-center gap-2 shadow-xs transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" />
            {t('addCompany')}
          </button>
        )}
      </div>

      {/* Companies Grid */}
      <div className="stagger grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {companies.map((company) => {
          const isActive = company.id === activeCompany.id;
          const compEmployees = employees.filter(e => e.companyId === company.id);

          return (
            <div
              key={company.id}
              className={`p-6 rounded-2xl bg-white border transition-all relative overflow-hidden flex flex-col justify-between ${
                isActive 
                  ? 'border-blue-500 shadow-md ring-2 ring-blue-500/10' 
                  : 'border-slate-200/80 hover:border-slate-300 shadow-xs'
              }`}
            >
              {isActive && (
                <div className="absolute top-0 right-0 bg-blue-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl flex items-center gap-1 shadow-xs">
                  <CheckCircle2 className="w-3 h-3" />
                  {t('activeTenant')}
                </div>
              )}

              <div>
                {/* Logo & Code */}
                <div className="flex items-start gap-3.5 mb-4 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 text-slate-600">
                    <CompanyIcon logoKey={company.logo} className="w-6 h-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      {company.code}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-1 truncate">
                      {company.name}
                    </h3>
                    <p className="text-xs text-slate-500 truncate">{company.industry}</p>
                  </div>
                </div>

                {/* Company Details List */}
                <div className="space-y-2 py-3 border-y border-slate-100 text-xs text-slate-600">
                  <div className="flex items-center gap-2 min-w-0">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{company.address}, {company.postalCode} {company.city}</span>
                  </div>
                  <div className="flex items-center gap-2 min-w-0">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{company.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 min-w-0">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{company.email}</span>
                  </div>
                  <div className="flex items-center gap-2 min-w-0">
                    <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-semibold text-slate-800">{compEmployees.length || company.employeeCount} Mitarbeiter zugewiesen</span>
                  </div>
                </div>

                {/* Registration & Tax */}
                <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 text-[11px] text-slate-500 space-y-1">
                  <p className="truncate"><strong className="text-slate-700">{t('coHrb')}</strong> {company.registrationNumber}</p>
                  <p className="truncate"><strong className="text-slate-700">{t('coVat')}</strong> {company.taxId}</p>
                  {company.gpsGeofence && (
                    <p className="text-emerald-700 font-medium truncate">
                      ✓ GPS Geofence: {company.gpsGeofence.radiusMeters}m um {company.city}
                    </p>
                  )}
                </div>
              </div>

              {/* Action */}
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                {isActive ? (
                  <span className="text-xs font-semibold text-blue-600 flex items-center gap-1">
                    {t('coSelected')}
                  </span>
                ) : (
                  <button
                    onClick={() => setActiveCompanyId(company.id)}
                    className="w-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>{t('coSwitch')}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Company Modal */}
      {isCreateModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-panel modal-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Building2 className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{t('addCompany')}</h3>
              </div>
              <button 
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateCompany} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('coName')}
                </label>
                <input
                  type="text"
                  required
                  value={newCompanyName}
                  onChange={(e) => setNewCompanyName(e.target.value)}
                  placeholder="z.B. Zenomix Rhein-Main GmbH"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('coCity')}
                  </label>
                  <input
                    type="text"
                    required
                    value={newCompanyCity}
                    onChange={(e) => setNewCompanyCity(e.target.value)}
                    placeholder="Frankfurt am Main"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('coIcon')}
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 text-slate-600">
                      <CompanyIcon logoKey={newCompanyLogo} className="w-4 h-4" />
                    </div>
                    <select
                      value={newCompanyLogo}
                      onChange={(e) => setNewCompanyLogo(e.target.value)}
                      className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl focus:border-blue-500 outline-none bg-white"
                    >
                      {ICON_OPTIONS.map(({ key, label }) => (
                        <option key={key} value={key}>{label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('coStreet')}
                </label>
                <input
                  type="text"
                  value={newCompanyAddress}
                  onChange={(e) => setNewCompanyAddress(e.target.value)}
                  placeholder="Mainzer Landstraße 45"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('coIndustry')}
                  </label>
                  <input
                    type="text"
                    value={newCompanyIndustry}
                    onChange={(e) => setNewCompanyIndustry(e.target.value)}
                    placeholder="Personaldienstleistungen"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    E-Mail Adresse
                  </label>
                  <input
                    type="email"
                    value={newCompanyEmail}
                    onChange={(e) => setNewCompanyEmail(e.target.value)}
                    placeholder="frankfurt@zenomix.de"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
                >
                  {t('coCreate')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
