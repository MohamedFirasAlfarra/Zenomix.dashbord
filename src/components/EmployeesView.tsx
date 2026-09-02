import React, { useState } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  ShieldCheck, 
  Briefcase, 
  UserCircle2, 
  Calculator, 
  Mail, 
  Phone, 
  MapPin, 
  BadgeEuro, 
  Calendar, 
  MoreVertical, 
  Check, 
  Trash2,
  Edit2,
  Filter,
  Download,
  Building
} from './icons';
import { useApp } from '../context/AppContext';
import { initialsAvatar } from '../utils/avatar';
import { protectedValue, canViewField } from '../security/privacy';
import { Employee, UserRole, EmploymentType } from '../types';

export const EmployeesView: React.FC = () => {
  const { 
    t, 
    employees, 
    activeCompany, 
    addEmployee, 
    deleteEmployee, 
    updateEmployee, 
    currentRole,
    currentUser
  } = useApp();

  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [showSuccess, setShowSuccess] = useState<{ show: boolean; message: string }>({ show: false, message: '' });

  // Form states for new employee
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('Mitarbeiter');
  const [department, setDepartment] = useState('Recruiting & Personaldienst');
  const [position, setPosition] = useState('Personalberater');
  const [salary, setSalary] = useState<number>(4200);
  const [employmentType, setEmploymentType] = useState<EmploymentType>('Vollzeit');
  const [phone, setPhone] = useState('+49 170 1234567');
  const [address, setAddress] = useState('Musterstraße 12, 10115 Berlin');
  const [taxClass, setTaxClass] = useState('I');
  const [vacationDaysTotal, setVacationDaysTotal] = useState(30);

  const companyEmployees = employees.filter(e => e.companyId === activeCompany.id);

  const filteredEmployees = companyEmployees.filter(emp => {
    const matchesRole = roleFilter === 'all' || emp.role === roleFilter;
    const matchesDept = departmentFilter === 'all' || emp.department === departmentFilter;
    const matchesSearch = 
      `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.position.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesRole && matchesDept && matchesSearch;
  });

  const departments = Array.from(new Set(companyEmployees.map(e => e.department)));

  // Function to translate department names
  const translateDepartment = (dept: string) => {
    const deptMap: Record<string, string> = {
      'Recruiting & Personaldienst': t('deptRecruiting'),
      'Schichtdienst & Disposition': t('deptShift'),
      'Marketing & Employer Branding': t('deptMarketing'),
      'Personalmanagement & Operations': t('deptHR'),
      'Finanzen & Payroll': t('deptFinance'),
      'Geschäftsführung': t('deptManagement'),
      'IT & Entwicklung': t('deptIT'),
      'Human Resources': t('deptHR'),
      'Finanzen & Buchhaltung': t('deptFinance'),
      'Marketing & Vertrieb': t('deptMarketing'),
      'Operations & Logistik': t('deptOperations'),
    };
    return deptMap[dept] || dept;
  };

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !phone.trim() || !address.trim() || !department.trim() || !position.trim() || salary <= 0 || vacationDaysTotal <= 0) return;
    
    // Validate phone number (10 digits)
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length !== 10) {
      alert(t('phoneValidation'));
      return;
    }

    addEmployee({
      companyId: activeCompany.id,
      firstName,
      lastName,
      email,
      // Lokal erzeugter Initialen-Avatar statt einer zufälligen (meist nicht
      // existierenden) Unsplash-Foto-ID – ohne externe Anfrage.
      avatar: initialsAvatar(firstName, lastName),
      role,
      department,
      position,
      startDate: new Date().toISOString().split('T')[0],
      salary: Number(salary),
      employmentType,
      status: 'Aktiv',
      phone,
      address,
      taxClass,
      iban: `DE${Math.floor(10 + Math.random() * 89)} 1005 0000 ${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(1000 + Math.random() * 9000)} 01`,
      socialSecurityNumber: `65 ${Math.floor(100000 + Math.random() * 900000)} M 001`,
      vacationDaysTotal: Number(vacationDaysTotal),
      vacationDaysUsed: 0,
      emergencyContact: {
        name: 'Angehöriger',
        relation: 'Notfallkontakt',
        phone: '+49 170 9999999'
      }
    });

    setIsAddModalOpen(false);
    resetForm();
  };

  const handleUpdateEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmployee || !firstName.trim() || !lastName.trim() || !email.trim() || !phone.trim() || !address.trim() || !department.trim() || !position.trim() || salary <= 0 || vacationDaysTotal <= 0) return;
    
    // Validate phone number (10 digits)
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length !== 10) {
      alert(t('phoneValidation'));
      return;
    }

    updateEmployee(editingEmployee.id, {
      firstName,
      lastName,
      email,
      role,
      department,
      position,
      salary: Number(salary),
      employmentType,
      phone,
      address,
      taxClass,
      vacationDaysTotal: Number(vacationDaysTotal),
      emergencyContact: {
        name: 'Angehöriger',
        relation: 'Notfallkontakt',
        phone: '+49 170 9999999'
      },
    });

    setIsEditModalOpen(false);
    setEditingEmployee(null);
    resetForm();
    // Show success notification
    setShowSuccess({ show: true, message: t('empEditSuccess') });
    setTimeout(() => setShowSuccess({ show: false, message: '' }), 3000);
  };

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setEmail('');
    setRole('Mitarbeiter');
    setDepartment('Recruiting & Personaldienst');
    setPosition('Personalberater');
    setSalary(4200);
    setEmploymentType('Vollzeit');
    setPhone('+49 170 1234567');
    setAddress('Musterstraße 12, 10115 Berlin');
    setTaxClass('I');
    setVacationDaysTotal(30);
  };

  const openEditModal = (employee: Employee) => {
    setEditingEmployee(employee);
    setFirstName(employee.firstName);
    setLastName(employee.lastName);
    setEmail(employee.email);
    setRole(employee.role);
    setDepartment(employee.department);
    setPosition(employee.position);
    setSalary(employee.salary);
    setEmploymentType(employee.employmentType);
    setPhone(employee.phone);
    setAddress(employee.address);
    setTaxClass(employee.taxClass);
    setVacationDaysTotal(employee.vacationDaysTotal);
    setIsEditModalOpen(true);
  };

  const getRoleBadge = (r: UserRole) => {
    switch (r) {
      case 'Admin':
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-bold whitespace-nowrap bg-purple-100 text-purple-800 border border-purple-200">Admin</span>;
      case 'Manager':
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-bold whitespace-nowrap bg-blue-100 text-blue-800 border border-blue-200">Manager</span>;
      case 'Buchhalter':
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-bold whitespace-nowrap bg-amber-100 text-amber-800 border border-amber-200">Buchhalter</span>;
      default:
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-bold whitespace-nowrap bg-emerald-100 text-emerald-800 border border-emerald-200">Mitarbeiter</span>;
    }
  };

  return (
    <div id="zenomix-employees-view" className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <Users className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-slate-900">{t('employees')}</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {t('empPageDesc', { company: activeCompany.name })}
          </p>
        </div>

        {(currentRole === 'Admin' || currentRole === 'Manager') && (
          <button
            id="add-employee-btn"
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs md:text-sm font-semibold flex items-center gap-2 shadow-xs transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" />
            {t('empNewTitle')}
          </button>
        )}
      </div>

      {/* Filter & Search Toolbar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          {/* Search */}
          <div className="relative w-full sm:min-w-[240px] sm:w-auto">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t('empSearchPlaceholder')}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
            />
          </div>

          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
          >
            <option value="all">{t('empAllRoles')} ({companyEmployees.length})</option>
            <option value="Admin">{t('admin')}</option>
            <option value="Manager">{t('manager')}</option>
            <option value="Mitarbeiter">{t('mitarbeiter')}</option>
            <option value="Buchhalter">{t('buchhalter')}</option>
          </select>

          {/* Department Filter */}
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
          >
            <option value="all">{t('empAllDepartments')}</option>
            {departments.map(d => (
              <option key={d} value={d}>{translateDepartment(d)}</option>
            ))}
          </select>
        </div>

        <span className="text-xs font-medium text-slate-500">
          {filteredEmployees.length} {t('of')} {companyEmployees.length} {t('employees')}
        </span>
      </div>

      {/* Employees Grid Table */}
      <div className="stagger grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredEmployees.map((employee) => (
          <div
            key={employee.id}
            onClick={() => setSelectedEmployee(employee)}
            className="p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-blue-400/80 shadow-xs hover:shadow-md transition-all cursor-pointer space-y-4 group relative"
          >
            <div className="flex items-start justify-between gap-3 min-w-0">
              <div className="flex items-center gap-3 min-w-0">
                <img 
                  src={employee.avatar} 
                  alt={employee.firstName} 
                  className="w-12 h-12 rounded-xl object-cover ring-2 ring-slate-100 group-hover:ring-blue-400 transition-all shrink-0" 
                />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                    {employee.firstName} {employee.lastName}
                  </h3>
                  <p className="text-xs text-slate-500 truncate">{employee.position}</p>
                  <p className="text-[11px] text-slate-400 truncate">{employee.department}</p>
                </div>
              </div>
              <span className="shrink-0">{getRoleBadge(employee.role)}</span>
            </div>

            {/* Info Snippets */}
            <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs text-slate-600">
              <div className="flex items-center gap-2 truncate min-w-0">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{employee.email}</span>
              </div>
              <div className="flex items-center gap-2 truncate min-w-0">
                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{employee.phone}</span>
              </div>
              <div className="flex items-center justify-between text-[11px] pt-1">
                <span className="text-slate-500">
                  {t('empGrossShort')}{' '}
                  <strong className="text-slate-800">
                    {protectedValue('salary', employee.salary, currentRole, employee.id === currentUser.id)}
                  </strong>
                </span>
                <span className="text-slate-500">
                  {t('empLeaveShort')} <strong className="text-slate-800">{employee.vacationDaysTotal - employee.vacationDaysUsed} / {employee.vacationDaysTotal}</strong>
                </span>
              </div>
            </div>

            {/* Footer status */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1 text-emerald-600 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {employee.status} ({employee.employmentType})
              </span>
              <span className="text-blue-600 font-semibold group-hover:underline">
                {t('empViewFile')} →
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Employee Detail Drawer / Modal */}
      {selectedEmployee && (
        <div className="modal-backdrop">
          <div className="modal-panel modal-lg space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-4">
                <img 
                  src={selectedEmployee.avatar} 
                  alt={selectedEmployee.firstName} 
                  className="w-16 h-16 rounded-2xl object-cover ring-4 ring-blue-50" 
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-slate-900">
                      {selectedEmployee.firstName} {selectedEmployee.lastName}
                    </h2>
                    {getRoleBadge(selectedEmployee.role)}
                  </div>
                  <p className="text-xs text-slate-600 font-medium mt-0.5">{selectedEmployee.position}</p>
                  <p className="text-xs text-slate-400">{selectedEmployee.department} • {activeCompany.name}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedEmployee(null)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold p-1"
              >
                ×
              </button>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-2">
                <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[10px]">{t('empContractPay')}</h4>
                <p><strong>{t('empEmploymentLabel')}</strong> {selectedEmployee.employmentType}</p>
                <p>
                  <strong>{t('empGrossLabel')}</strong>{' '}
                  {protectedValue('salary', selectedEmployee.salary, currentRole, selectedEmployee.id === currentUser.id)}
                  {' '}/ Monat
                </p>
                <p>
                  <strong>{t('empTaxClassLabel')}</strong>{' '}
                  {protectedValue('taxClass', selectedEmployee.taxClass, currentRole, selectedEmployee.id === currentUser.id)}
                </p>
                <p><strong>{t('empStartDateLabel')}</strong> {selectedEmployee.startDate}</p>
                <p><strong>{t('empVacationLabel')}</strong> {selectedEmployee.vacationDaysTotal} Tage ({selectedEmployee.vacationDaysUsed} genommen)</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-2">
                <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[10px]">{t('empBankSocial')}</h4>
                <p className="force-ltr">
                  <strong>{t('empIbanLabel')}</strong>{' '}
                  {protectedValue('iban', selectedEmployee.iban, currentRole, selectedEmployee.id === currentUser.id)}
                </p>
                <p className="force-ltr">
                  <strong>{t('empSsnLabel')}</strong>{' '}
                  {protectedValue('socialSecurityNumber', selectedEmployee.socialSecurityNumber, currentRole, selectedEmployee.id === currentUser.id)}
                </p>
                {!canViewField('iban', currentRole, selectedEmployee.id === currentUser.id) && (
                  <p className="mt-1.5 rounded-lg bg-slate-100 p-2 text-[10px] leading-relaxed text-slate-500">
                    Bank- und Sozialversicherungsdaten sind für Ihre Rolle maskiert
                    (Datenminimierung nach Art. 5 Abs. 1 lit. c DSGVO).
                  </p>
                )}
                <p><strong>{t('empAddressLabel')}</strong> {selectedEmployee.address}</p>
                <p><strong>{t('empPhoneLabel')}</strong> {selectedEmployee.phone}</p>
                <p><strong>{t('empEmergencyLabel')}</strong> {selectedEmployee.emergencyContact.name} ({selectedEmployee.emergencyContact.relation}, {selectedEmployee.emergencyContact.phone})</p>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2">
                {currentRole === 'Admin' && (
                  <>
                    <button
                      onClick={() => {
                        setSelectedEmployee(null);
                        openEditModal(selectedEmployee!);
                      }}
                      className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      {t('empEdit')}
                    </button>
                    <button
                      onClick={() => {
                        deleteEmployee(selectedEmployee.id);
                        setSelectedEmployee(null);
                      }}
                      className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {t('empDelete')}
                    </button>
                  </>
                )}
              </div>
              <div className="flex items-center gap-2 ml-auto">
                <button
                  onClick={() => setSelectedEmployee(null)}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
                >
                  {t('close')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Employee Modal */}
      {isAddModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-panel modal-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{t('empNewTitle')}</h3>
              </div>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAddEmployee} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('empFirstName')}</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Maximilian"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('empLastName')}</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Mustermann"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('loginEmail')} *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="m.mustermann@zenomix.de"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('empRoleRbac')}</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  >
                    <option value="Admin">{t('admin')}</option>
                    <option value="Manager">{t('manager')}</option>
                    <option value="Mitarbeiter">{t('mitarbeiter')}</option>
                    <option value="Buchhalter">{t('buchhalter')}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('empDepartment')}</label>
                  <input
                    type="text"
                    required
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="Recruiting & Personaldienst"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('empPositionTitle')}</label>
                  <input
                    type="text"
                    required
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    placeholder="Senior Personalberater"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 xs:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('empGrossSalary')}</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={salary}
                    onChange={(e) => setSalary(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('empContractType')}</label>
                  <select
                    required
                    value={employmentType}
                    onChange={(e) => setEmploymentType(e.target.value as EmploymentType)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  >
                    <option value="Vollzeit">{t('contractFulltime')}</option>
                    <option value="Teilzeit">{t('contractParttime')}</option>
                    <option value="Minijob">{t('contractMinijob')}</option>
                    <option value="Werkstudent">{t('contractWerkstudent')}</option>
                    <option value="Freelance">{t('contractFreelance')}</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('empVacationDays')}</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={vacationDaysTotal}
                    onChange={(e) => setVacationDaysTotal(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('empPhoneLabel')}</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+49 170 1234567"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('empAddressLabel')}</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Musterstraße 12, 10115 Berlin"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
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
                  {t('empSave')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Employee Modal */}
      {isEditModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-panel modal-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Edit2 className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{t('empEdit')}</h3>
              </div>
              <button 
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditingEmployee(null);
                  resetForm();
                }}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleUpdateEmployee} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('empFirstName')}</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Maximilian"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('empLastName')}</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Mustermann"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('loginEmail')} *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="m.mustermann@zenomix.de"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('empRoleRbac')}</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  >
                    <option value="Admin">{t('admin')}</option>
                    <option value="Manager">{t('manager')}</option>
                    <option value="Mitarbeiter">{t('mitarbeiter')}</option>
                    <option value="Buchhalter">{t('buchhalter')}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('empDepartment')}</label>
                  <input
                    type="text"
                    required
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="Recruiting & Personaldienst"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('empPositionTitle')}</label>
                  <input
                    type="text"
                    required
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    placeholder="Senior Personalberater"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 xs:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('empGrossSalary')}</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={salary}
                    onChange={(e) => setSalary(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('empContractType')}</label>
                  <select
                    required
                    value={employmentType}
                    onChange={(e) => setEmploymentType(e.target.value as EmploymentType)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  >
                    <option value="Vollzeit">{t('contractFulltime')}</option>
                    <option value="Teilzeit">{t('contractParttime')}</option>
                    <option value="Minijob">{t('contractMinijob')}</option>
                    <option value="Werkstudent">{t('contractWerkstudent')}</option>
                    <option value="Freelance">{t('contractFreelance')}</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('empVacationDays')}</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={vacationDaysTotal}
                    onChange={(e) => setVacationDaysTotal(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('empPhoneLabel')}</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+49 170 1234567"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('empAddressLabel')}</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Musterstraße 12, 10115 Berlin"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setEditingEmployee(null);
                    resetForm();
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs"
                >
                  {t('save')}
                </button>
              </div>
            </form>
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
