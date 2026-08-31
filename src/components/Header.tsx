import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  Play,
  Square,
  Coffee,
  Sparkles,
  Check,
  ChevronDown,
  Menu,
  Shield,
  Loader2,
  X,
  MapPin,
  Sun,
  Moon,
  Monitor,
} from './icons';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useTheme, ThemeMode } from '../hooks/useTheme';
import { GlobalSearchResults } from './GlobalSearchResults';
import { FlagIcon } from './FlagIcon';
import type { Language } from '../types';

interface HeaderProps {
  onOpenMenu: () => void;
  onToggleNotifications: () => void;
  onOpenAiAssistant: () => void;
}

const LANGUAGES: { code: Language; name: string; flag: string }[] = [
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'ar', name: 'العربية', flag: '🇸🇾' },
];

const THEME_OPTIONS: { value: ThemeMode; labelKey: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { value: 'light', labelKey: 'themeLight', icon: Sun },
  { value: 'dark', labelKey: 'themeDark', icon: Moon },
  { value: 'system', labelKey: 'themeSystem', icon: Monitor },
];

export const Header: React.FC<HeaderProps> = ({ onOpenMenu, onToggleNotifications, onOpenAiAssistant }) => {
  const {
    language,
    setLanguage,
    t,
    currentTimeStatus,
    liveWorkedSeconds,
    clockIn,
    clockOut,
    toggleBreak,
    gpsFetching,
    currentGPS,
    unreadNotificationsCount,
    searchQuery,
    setSearchQuery,
    currentUser,
    currentRole,
  } = useApp();
  const { hasConsent } = useAuth();
  const { mode: themeMode, setMode: setThemeMode } = useTheme();

  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isThemeOpen, setIsThemeOpen] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) searchRef.current?.focus();
  }, [isSearchOpen]);

  const formatSeconds = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const statusDot =
    currentTimeStatus === 'Eingestempelt'
      ? 'bg-emerald-500'
      : currentTimeStatus === 'Pause'
      ? 'bg-amber-500'
      : 'bg-slate-400';

  const statusLabel =
    currentTimeStatus === 'Eingestempelt'
      ? t('clockedIn')
      : currentTimeStatus === 'Pause'
      ? t('onBreak')
      : t('clockedOut');

  return (
    <header
      id="zenomix-header"
      className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-slate-200 bg-white/95 px-3 shadow-2xs backdrop-blur sm:gap-3 sm:px-4 lg:px-6"
    >
      {/* Menü (nur mobil) */}
      <button
        onClick={onOpenMenu}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700 transition-colors hover:bg-slate-200 lg:hidden"
        aria-label={t('openMenu')}
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Suche – ab md immer sichtbar, darunter aufklappbar */}
      <div className="relative hidden max-w-md flex-1 md:block">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          id="global-search-input"
          type="search"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setShowResults(true);
          }}
          onFocus={() => setShowResults(true)}
          placeholder={t('searchPlaceholder')}
          aria-label={t('searchPlaceholder')}
          role="combobox"
          aria-expanded={showResults}
          className="w-full rounded-xl border border-slate-200 bg-slate-100/80 py-2 pl-9 pr-9 text-sm text-slate-800 outline-none transition-all placeholder:text-slate-400 hover:bg-slate-100 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/10"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="compact-touch absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-600"
            aria-label={t('clearSearch')}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        {showResults && <GlobalSearchResults onClose={() => setShowResults(false)} />}
      </div>

      {/* Mobile Suche als Overlay */}
      {isSearchOpen && (
        <div className="absolute inset-x-0 top-0 z-40 flex h-16 items-center gap-2 border-b border-slate-200 bg-white px-3 md:hidden">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            ref={searchRef}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-slate-400"
          />
          <GlobalSearchResults onClose={() => setIsSearchOpen(false)} />
          <button
            onClick={() => {
              setIsSearchOpen(false);
              setSearchQuery('');
            }}
            className="shrink-0 rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label={t('close')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Rechte Werkzeugleiste */}
      <div className="ml-auto flex min-w-0 items-center gap-1.5 sm:gap-2 lg:gap-3">
        {/* Stempeluhr */}
        <div className="flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-100/90 p-1.5 px-2 text-xs sm:px-3">
          <span
            className={`h-2.5 w-2.5 shrink-0 rounded-full ${statusDot} ${
              currentTimeStatus !== 'Ausgestempelt' ? 'animate-pulse' : ''
            }`}
            aria-hidden="true"
          />

          {/* Statustext & Zähler – ab sm sichtbar */}
          <div className="hidden flex-col sm:flex">
            <span className="text-[11px] font-semibold leading-tight text-slate-800">{statusLabel}</span>
            <span className="font-mono text-[10px] tabular-nums text-slate-500">
              {formatSeconds(liveWorkedSeconds)}
            </span>
          </div>

          {/* Auf sehr kleinen Displays nur der Zähler */}
          <span className="font-mono text-[11px] tabular-nums text-slate-700 sm:hidden">
            {formatSeconds(liveWorkedSeconds)}
          </span>

          <span className="mx-0.5 hidden h-4 w-px bg-slate-300 xs:block" aria-hidden="true" />

          <div className="flex items-center gap-1">
            {currentTimeStatus === 'Ausgestempelt' ? (
              <button
                id="header-clock-in-btn"
                onClick={() => clockIn()}
                disabled={gpsFetching}
                className="compact-touch flex items-center gap-1 rounded-lg bg-emerald-600 px-2 py-1.5 text-[11px] font-medium text-white shadow-2xs transition-colors hover:bg-emerald-700 disabled:opacity-50 sm:px-2.5"
                title="Einstempeln"
              >
                {gpsFetching ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Play className="h-3 w-3 fill-current" />
                )}
                <span className="hidden lg:inline">{t('clockInNow')}</span>
              </button>
            ) : (
              <>
                <button
                  id="header-toggle-break-btn"
                  onClick={() => toggleBreak()}
                  className={`compact-touch flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium transition-colors ${
                    currentTimeStatus === 'Pause'
                      ? 'bg-amber-600 text-white hover:bg-amber-700'
                      : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                  }`}
                  title={currentTimeStatus === 'Pause' ? t('endBreak') : t('startBreak')}
                >
                  <Coffee className="h-3 w-3" />
                  <span className="hidden lg:inline">
                    {currentTimeStatus === 'Pause' ? t('endBreak') : t('startBreak')}
                  </span>
                </button>

                <button
                  id="header-clock-out-btn"
                  onClick={() => clockOut()}
                  className="compact-touch flex items-center gap-1 rounded-lg bg-rose-600 px-2 py-1.5 text-[11px] font-medium text-white shadow-2xs transition-colors hover:bg-rose-700 sm:px-2.5"
                  title="Ausstempeln"
                >
                  <Square className="h-3 w-3 fill-current" />
                  <span className="hidden lg:inline">{t('clockOutNow')}</span>
                </button>
              </>
            )}
          </div>

          {/* GPS-Anzeige nur, wenn die Einwilligung vorliegt */}
          {hasConsent('gpsTracking') && currentGPS && (
            <span
              className="ml-0.5 hidden items-center gap-1 text-[10px] font-medium text-emerald-700 xl:flex"
              title={currentGPS.address}
            >
              <MapPin className="h-3 w-3" />
              GPS
            </span>
          )}
        </div>

        {/* Suche (mobil) */}
        <button
          onClick={() => setIsSearchOpen(true)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200 md:hidden"
          aria-label={t('search')}
        >
          <Search className="h-4 w-4" />
        </button>

        {/* KI */}
        <button
          id="header-ai-assistant-btn"
          onClick={onOpenAiAssistant}
          className="hidden h-10 items-center gap-1 rounded-xl border border-indigo-200/70 bg-indigo-50 px-2.5 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100 sm:flex"
          title={t('aiAssistant')}
        >
          <Sparkles className="h-4 w-4 text-indigo-600" />
          <span className="hidden xl:inline">AI HR</span>
        </button>

        {/* Farbschema */}
        <div className="relative">
          <button
            id="theme-switcher-btn"
            onClick={() => setIsThemeOpen((v) => !v)}
            aria-expanded={isThemeOpen}
            aria-label={t('colorScheme')}
            title={t('colorScheme')}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700 transition-colors hover:bg-slate-200"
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
              <div className="animate-dropdown absolute right-0 top-full z-50 mt-2 w-44 space-y-0.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {t('colorScheme')}
                </div>
                {THEME_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = themeMode === opt.value;
                  return (
                    <button
                      key={opt.value}
                      onClick={() => {
                        setThemeMode(opt.value);
                        setIsThemeOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs transition-colors ${
                        active
                          ? 'bg-blue-50 font-semibold text-blue-700'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Icon className="h-3.5 w-3.5" />
                        {t(opt.labelKey)}
                      </span>
                      {active && <Check className="h-3.5 w-3.5 text-blue-600" />}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Sprache */}
        <div className="relative">
          <button
            id="language-switcher-btn"
            onClick={() => setIsLangOpen((v) => !v)}
            aria-expanded={isLangOpen}
            className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200"
            aria-label={t('language')}
          >
            <FlagIcon code={language} />
            <span className="text-[11px] uppercase">{language}</span>
            <ChevronDown className="hidden h-3 w-3 text-slate-400 sm:block" />
          </button>

          {isLangOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setIsLangOpen(false)} />
              <div className="animate-dropdown absolute right-0 top-full z-50 mt-2 w-44 space-y-0.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {t('language')}
                </div>
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    id={`lang-opt-${l.code}`}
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
                      <span>{l.name}</span>
                    </span>
                    {language === l.code && <Check className="h-3.5 w-3.5 text-blue-600" />}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Benachrichtigungen */}
        <button
          id="notification-bell-btn"
          onClick={onToggleNotifications}
          className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700 transition-colors hover:bg-slate-200"
          aria-label={`${t('notifications')}${
            unreadNotificationsCount > 0 ? ` (${unreadNotificationsCount} ${t('unread')})` : ''
          }`}
        >
          <Bell className="h-4 w-4 text-slate-600" />
          {unreadNotificationsCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white shadow-2xs">
              {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
            </span>
          )}
        </button>

        {/* Profil – ab lg */}
        <div className="hidden items-center gap-2 border-l border-slate-200 pl-2 lg:flex">
          <img
            src={currentUser.avatar}
            alt=""
            loading="lazy"
            className="h-8 w-8 rounded-lg object-cover ring-1 ring-slate-200"
          />
          <div className="flex flex-col text-left">
            <span className="text-xs font-bold leading-tight text-slate-800">
              {currentUser.firstName} {currentUser.lastName}
            </span>
            <span className="flex items-center gap-1 text-[10px] font-medium text-blue-600">
              <Shield className="h-2.5 w-2.5" />
              {currentRole}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
