import React, { useState } from 'react';
import {
  ShieldCheck,
  Briefcase,
  UserCircle2,
  Calculator,
  Loader2,
  AlertTriangle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Info,
  Copy,
  Check,
  ChevronDown,
  Sun,
  Moon,
  Monitor,
} from './icons';
import { useAuth, DEMO_CREDENTIALS } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { Logo } from './Logo';
import { FlagIcon } from './FlagIcon';
import { useTheme, ThemeMode } from '../hooks/useTheme';
import type { UserRole, Language } from '../types';

const ROLE_OPTIONS: { role: UserRole; icon: React.ComponentType<{ className?: string }>; descKey: string }[] = [
  { role: 'Admin', icon: ShieldCheck, descKey: 'roleAdminDesc' },
  { role: 'Manager', icon: Briefcase, descKey: 'roleManagerDesc' },
  { role: 'Mitarbeiter', icon: UserCircle2, descKey: 'roleEmployeeDesc' },
  { role: 'Buchhalter', icon: Calculator, descKey: 'roleAccountantDesc' },
];

const LANGUAGES: { code: Language; name: string; flag: string }[] = [
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'ar', name: 'العربية', flag: '🇸🇾' },
];

const THEME_OPTIONS: { value: ThemeMode; icon: React.ComponentType<{ className?: string }>; labelKey: string }[] = [
  { value: 'light', icon: Sun, labelKey: 'themeLight' },
  { value: 'dark', icon: Moon, labelKey: 'themeDark' },
  { value: 'system', icon: Monitor, labelKey: 'themeSystem' },
];

export const LoginView: React.FC = () => {
  const { login, isLocked, lockedUntil } = useAuth();
  // Sprache und Farbschema müssen bereits VOR der Anmeldung wählbar sein –
  // sonst muss man sich erst auf Deutsch durchklicken, um umstellen zu können.
  const { t, language, setLanguage } = useApp();
  const { mode: themeMode, setMode: setThemeMode } = useTheme();

  const [role, setRole] = useState<UserRole>('Admin');
  const [email, setEmail] = useState(DEMO_CREDENTIALS.users.Admin.email);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isThemeOpen, setIsThemeOpen] = useState(false);

  const handleRoleChange = (next: UserRole) => {
    setRole(next);
    setEmail(DEMO_CREDENTIALS.users[next].email);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || isLocked) return;
    setBusy(true);
    setError(null);
    const result = await login(email, password, role);
    if (!result.ok) setError(result.error || t('loginFailed'));
    setBusy(false);
  };

  const copyDemoPassword = async () => {
    try {
      await navigator.clipboard.writeText(DEMO_CREDENTIALS.password);
      setPassword(DEMO_CREDENTIALS.password);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setPassword(DEMO_CREDENTIALS.password);
    }
  };

  const lockMinutes = lockedUntil ? Math.max(1, Math.ceil((lockedUntil - Date.now()) / 60000)) : 0;

  return (
    <div className="relative flex min-h-dvh flex-col bg-slate-100 lg:flex-row">
      {/* Sprache & Farbschema – vor der Anmeldung erreichbar */}
      <div className="absolute end-3 top-3 z-30 flex items-center gap-2 sm:end-5 sm:top-5">
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setIsLangOpen((v) => !v);
              setIsThemeOpen(false);
            }}
            aria-expanded={isLangOpen}
            aria-label={t('language')}
            className="flex h-10 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-2.5 text-xs font-semibold text-white backdrop-blur transition-colors hover:bg-white/20 lg:border-slate-200 lg:bg-white lg:text-slate-700 lg:hover:bg-slate-50"
          >
            <FlagIcon code={language} />
            <span className="uppercase">{language}</span>
            <ChevronDown className="h-3 w-3 opacity-70" />
          </button>

          {isLangOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setIsLangOpen(false)} />
              <div className="animate-dropdown absolute end-0 top-full z-50 mt-2 w-44 space-y-0.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => {
                      setLanguage(l.code);
                      setIsLangOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs transition-colors ${
                      language === l.code
                        ? 'bg-blue-50 font-semibold text-blue-700'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <FlagIcon code={l.code} />
                      {l.name}
                    </span>
                    {language === l.code && <Check className="h-3.5 w-3.5 text-blue-600" />}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setIsThemeOpen((v) => !v);
              setIsLangOpen(false);
            }}
            aria-expanded={isThemeOpen}
            aria-label={t('colorScheme')}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/20 lg:border-slate-200 lg:bg-white lg:text-slate-700 lg:hover:bg-slate-50"
          >
            {themeMode === 'light' ? (
              <Moon className="h-4 w-4" />
            ) : themeMode === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Monitor className="h-4 w-4" />
            )}
          </button>

          {isThemeOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setIsThemeOpen(false)} />
              <div className="animate-dropdown absolute end-0 top-full z-50 mt-2 w-40 space-y-0.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                {THEME_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setThemeMode(opt.value);
                        setIsThemeOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs transition-colors ${
                        themeMode === opt.value
                          ? 'bg-blue-50 font-semibold text-blue-700'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Icon className="h-3.5 w-3.5" />
                        {t(opt.labelKey)}
                      </span>
                      {themeMode === opt.value && <Check className="h-3.5 w-3.5 text-blue-600" />}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Markenseite – auf Mobilgeräten als kompakter Kopfbereich */}
      <div className="relative flex shrink-0 flex-col justify-between overflow-hidden bg-slate-900 p-6 text-white sm:p-8 lg:w-[42%] lg:p-12">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 h-72 w-72 rounded-full bg-indigo-600/15 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          {/* Auf der Anmeldemaske immer die Wortmarke – hier ist Platz,
              und die Marke soll beim ersten Kontakt vollständig erscheinen. */}
          <Logo variant="full" className="h-9 sm:h-10" />
        </div>

        <div className="relative z-10 my-8 hidden lg:block">
          <h1 className="text-3xl font-bold leading-tight tracking-tight">{t('loginHeadline')}</h1>
          <ul className="mt-8 space-y-3 text-sm text-slate-300">
            {['loginFeature1', 'loginFeature2', 'loginFeature3', 'loginFeature4'].map((key) => (
              <li key={key} className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{t(key)}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 hidden text-[11px] leading-relaxed text-slate-500 lg:block">
          Zenomix Services UG (haftungsbeschränkt) · Emden ·{' '}
          <a href="#/datenschutz" className="underline underline-offset-2 hover:text-slate-300">
            {t('legalPrivacy')}
          </a>
        </p>
      </div>

      {/* Anmeldeformular */}
      <div className="flex flex-1 items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6">
              <h2 className="fluid-title font-bold tracking-tight text-slate-900">{t('loginTitle')}</h2>
              <p className="mt-1 text-xs text-slate-500">
                {t('loginSubtitle')}
              </p>
            </div>

            {/* Rollenauswahl (Demo-Funktion) */}
            <div className="mb-5">
              <span className="field-label">{t('loginProfile')}</span>
              <div className="grid grid-cols-2 gap-2">
                {ROLE_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const selected = opt.role === role;
                  return (
                    <button
                      key={opt.role}
                      type="button"
                      onClick={() => handleRoleChange(opt.role)}
                      aria-pressed={selected}
                      className={`flex items-start gap-2 rounded-xl border p-2.5 text-left transition-colors ${
                        selected
                          ? 'border-blue-600 bg-blue-50 text-blue-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${selected ? 'text-blue-600' : 'text-slate-400'}`} />
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold">{opt.role}</span>
                        <span className="mt-0.5 block text-[10px] leading-tight text-slate-500">{t(opt.descKey)}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label htmlFor="login-email" className="field-label">
                  {t('loginEmail')}
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="field-input pl-9"
                    placeholder="name@zenomix.de"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="field-label">
                  {t('loginPassword')}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="field-input pl-9 pr-11"
                    placeholder="••••••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="compact-touch absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                    aria-label={showPassword ? t('loginHidePassword') : t('loginShowPassword')}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {isLocked && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800"
                >
                  <Lock className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{t('loginLockedFor')} ({lockMinutes})</span>
                </div>
              )}

              <button type="submit" disabled={busy || isLocked} className="btn btn-primary w-full py-2.5 text-sm">
                {busy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t('loginChecking')}
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    {t('loginSubmit')}
                  </>
                )}
              </button>
            </form>

            {/* Demo-Hinweis */}
            <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-3">
              <div className="flex items-start gap-2">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <div className="min-w-0 flex-1 text-[11px] leading-relaxed text-blue-900">
                  <p className="font-semibold">{t('loginDemoAccess')}</p>
                  <p className="mt-0.5">
                    {t('loginDemoHint')}
                  </p>
                  <button
                    type="button"
                    onClick={copyDemoPassword}
                    className="compact-touch mt-1.5 inline-flex items-center gap-1.5 rounded-lg border border-blue-300 bg-white px-2 py-1 font-mono text-[11px] font-semibold text-blue-800 transition-colors hover:bg-blue-100"
                  >
                    {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {DEMO_CREDENTIALS.password}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-5 text-center text-[11px] leading-relaxed text-slate-500">
            {t('loginConsentNote')}{' '}
            <a href="#/datenschutz" className="font-medium text-blue-600 underline underline-offset-2">
              {t('legalPrivacy')}
            </a>
            <br />
            {t('loginAuditNote')}
          </p>
        </div>
      </div>
    </div>
  );
};
