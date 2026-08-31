import React from 'react';
import { Compass, Lock, ArrowLeft, Home } from './icons';
import { Link, useRouter } from '../router';
import { useApp } from '../context/AppContext';
import type { UserRole } from '../types';

/** Angezeigt, wenn der URL-Pfad zu keiner bekannten Route passt. */
export const NotFoundView: React.FC = () => {
  const { path, back } = useRouter();
  const { t } = useApp();

  return (
    <div className="flex min-h-[55vh] items-center justify-center view-enter">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs sm:p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <Compass className="h-6 w-6" />
        </div>
        <p className="font-mono text-3xl font-bold text-slate-300">404</p>
        <h2 className="mt-2 text-base font-bold text-slate-900">{t('notFoundTitle')}</h2>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-700">
            {path || '/'}
          </code>{' '}
          {t('notFoundBody')}
        </p>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <button onClick={back} className="btn btn-secondary flex-1">
            <ArrowLeft className="h-3.5 w-3.5 rtl-flip" />
            {t('goBack')}
          </button>
          <Link to="dashboard" className="btn btn-primary flex-1">
            <Home className="h-3.5 w-3.5" />
            {t('goDashboard')}
          </Link>
        </div>
      </div>
    </div>
  );
};

/** Angezeigt, wenn die Rolle keinen Zugriff auf die Route hat (RBAC). */
export const AccessDeniedView: React.FC<{ role: UserRole; allowed: UserRole[] }> = ({ role, allowed }) => {
  const { t } = useApp();
  return (
  <div className="flex min-h-[55vh] items-center justify-center view-enter">
    <div className="w-full max-w-md rounded-2xl border border-amber-200 bg-white p-6 text-center shadow-xs sm:p-8">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
        <Lock className="h-6 w-6" />
      </div>
      <h2 className="text-base font-bold text-slate-900">{t('accessDeniedTitle')}</h2>
      <p className="mt-2 text-xs leading-relaxed text-slate-600">
        <strong className="text-slate-800">{role}</strong> — {t('accessDeniedBody')}{' '}
        <strong className="text-slate-800">{allowed.join(', ')}</strong>
      </p>
      <p className="mt-3 rounded-xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500">
        {t('accessDeniedLogged')}
      </p>

      <Link to="dashboard" className="btn btn-primary mt-5 w-full">
        <Home className="h-3.5 w-3.5" />
        {t('goDashboard')}
      </Link>
    </div>
  </div>
  );
};
