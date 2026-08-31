import React, { useMemo } from 'react';
import {
  Bell,
  X,
  Clock,
  FileText,
  Calendar,
  CheckCircle2,
  Info,
  MapPin,
  ShieldCheck,
  ArrowRight,
} from './icons';
import { useApp } from '../context/AppContext';
import { useRouter } from '../router';
import { resolveRouteId, getRouteById, canAccess } from '../routes';
import type { NotificationItem } from '../types';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const ICONS: Record<NotificationItem['type'], React.ComponentType<{ className?: string }>> = {
  leave: Calendar,
  payroll: FileText,
  shift: Clock,
  task: CheckCircle2,
  gps: MapPin,
  system: Info,
};

const ICON_TONE: Record<NotificationItem['type'], string> = {
  leave: 'text-amber-600 bg-amber-50',
  payroll: 'text-emerald-600 bg-emerald-50',
  shift: 'text-blue-600 bg-blue-50',
  task: 'text-indigo-600 bg-indigo-50',
  gps: 'text-emerald-600 bg-emerald-50',
  system: 'text-slate-600 bg-slate-100',
};

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ isOpen, onClose }) => {
  const {
    t,
    notifications,
    // Korrigierte Namen: vorher wurden markNotificationAsRead /
    // markAllNotificationsAsRead aufgerufen – die gibt es im Kontext nicht,
    // was beim Klick auf eine Benachrichtigung zum Absturz geführt hat.
    markNotificationRead,
    markAllNotificationsRead,
    activeCompany,
    currentRole,
    locale,
  } = useApp();
  const { navigate } = useRouter();

  const companyNotifications = useMemo(
    () => notifications.filter((n) => n.companyId === activeCompany.id),
    [notifications, activeCompany.id],
  );

  const unreadCount = companyNotifications.filter((n) => !n.read).length;

  /**
   * Zeitstempel je Sprache formatieren.
   * Vorher standen im Datensatz feste deutsche Zeichenketten ("Vor 15 Min.").
   * Jetzt liegt ein ISO-Datum vor und die Anzeige folgt der Oberflächensprache
   * – inklusive arabischer Ziffern und korrekter Pluralformen.
   */
  const formatRelative = (iso: string): string => {
    const diffMs = Date.now() - new Date(iso).getTime();
    const minutes = Math.round(diffMs / 60000);

    if (Number.isNaN(minutes)) return iso;

    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    if (Math.abs(minutes) < 60) return rtf.format(-minutes, 'minute');
    const hours = Math.round(minutes / 60);
    if (Math.abs(hours) < 24) return rtf.format(-hours, 'hour');
    const days = Math.round(hours / 24);
    if (Math.abs(days) < 7) return rtf.format(-days, 'day');

    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(
      new Date(iso),
    );
  };

  if (!isOpen) return null;

  const handleClick = (notif: NotificationItem) => {
    markNotificationRead(notif.id);
    // linkTab enthielt alte Bezeichner ('timeTracking', 'leaveManagement' …);
    // resolveRouteId übersetzt jede Variante in eine gültige Route.
    const targetId = resolveRouteId(notif.linkTab);
    const target = getRouteById(targetId);
    if (target && canAccess(target, currentRole)) {
      navigate(targetId);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t('notifications')}
    >
      <div
        className="drawer-right flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Kopf */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 p-4 sm:p-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Bell className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900">{t('notifications')}</h2>
              <p className="truncate text-xs text-slate-500">
                {unreadCount > 0 ? `${unreadCount} ${t('unread')}` : t('allRead')}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {unreadCount > 0 && (
              <button
                onClick={markAllNotificationsRead}
                className="compact-touch rounded-lg px-2.5 py-1.5 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-50"
              >
                {t('markAllAsRead')}
              </button>
            )}
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              aria-label={t('close')}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Liste */}
        <div className="flex-1 space-y-2.5 overflow-y-auto p-4 scrollbar-thin">
          {companyNotifications.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center p-8 text-center">
              <Bell className="mb-3 h-11 w-11 text-slate-300" />
              <p className="text-sm font-semibold text-slate-700">{t('noNotifications')}</p>
              <p className="mt-1 text-xs text-slate-500">{t('searchScopeHint')}</p>
            </div>
          ) : (
            companyNotifications.map((notif) => {
              const Icon = ICONS[notif.type] || Info;
              const target = getRouteById(resolveRouteId(notif.linkTab));
              const reachable = target ? canAccess(target, currentRole) : false;

              return (
                <button
                  key={notif.id}
                  onClick={() => handleClick(notif)}
                  className={`w-full space-y-1.5 rounded-2xl border p-3.5 text-left transition-all ${
                    notif.read
                      ? 'border-slate-200 bg-white opacity-80 hover:opacity-100'
                      : 'border-blue-200 bg-blue-50/40 shadow-2xs hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <span className={`mt-0.5 shrink-0 rounded-lg p-1.5 ${ICON_TONE[notif.type]}`}>
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <h3 className="min-w-0 text-xs font-bold leading-snug text-slate-900">
                        {t(notif.titleKey, notif.titleParams)}
                      </h3>
                    </div>
                    {!notif.read && (
                      <span
                        className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-600"
                        aria-label={t('unread')}
                      />
                    )}
                  </div>

                  <p className="pl-9 text-xs leading-relaxed text-slate-600">
                    {t(notif.descriptionKey, notif.descriptionParams)}
                  </p>

                  <div className="flex items-center justify-between gap-2 pl-9 pt-1 text-[10px] text-slate-500">
                    <time dateTime={notif.timestamp}>{formatRelative(notif.timestamp)}</time>
                    {reachable && target && (
                      <span className="flex items-center gap-1 font-semibold text-blue-600">
                        {t('openItem')}
                        <ArrowRight className="h-3 w-3 rtl-flip" />
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Fuß */}
        <div className="shrink-0 space-y-2.5 border-t border-slate-200 bg-slate-50 p-4 safe-bottom">
          <p className="flex items-start gap-1.5 text-[10px] leading-relaxed text-slate-500">
            <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0 text-slate-400" />
            {t('notifLocalOnly', { code: activeCompany.code })}
          </p>
          <button onClick={onClose} className="btn btn-secondary w-full py-2.5 text-sm">
            {t('close')}
          </button>
        </div>
      </div>
    </div>
  );
};
