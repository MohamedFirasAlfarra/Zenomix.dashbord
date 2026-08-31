import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw, Home } from './icons';

interface Props {
  children: ReactNode;
  /** Wechselt dieser Wert, wird der Fehlerzustand zurückgesetzt (z. B. bei Routenwechsel) */
  resetKey?: string;
}

interface State {
  hasError: boolean;
  message: string;
}

/**
 * FEHLERGRENZE
 * -------------------------------------------------------------
 * Ohne diese Komponente führt ein einziger Laufzeitfehler in irgendeiner
 * View zu einer komplett weißen Seite – genau das ist vorher passiert,
 * weil z. B. markNotificationAsRead nicht existierte.
 *
 * Datenschutzhinweis: Fehlermeldungen werden bewusst NICHT an einen
 * externen Dienst (Sentry o. ä.) gesendet – das wäre eine Auftragsverarbeitung
 * und bräuchte einen AV-Vertrag nach Art. 28 DSGVO.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unbekannter Fehler' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Nur lokale Konsolenausgabe für die Entwicklung
    console.error('[Zenomix] Fehler in Komponente:', error, info.componentStack);
  }

  componentDidUpdate(prevProps: Props) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, message: '' });
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex min-h-[60vh] items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-sm sm:p-8">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <AlertTriangle className="h-6 w-6" />
          </div>
          {/* Bewusst dreisprachig fest verdrahtet: die Fehlergrenze fängt auch
              Fehler ab, bei denen der Übersetzungskontext selbst nicht
              verfügbar ist – ein t()-Aufruf würde dann erneut abstürzen. */}
          <h2 className="text-base font-bold text-slate-900">
            Dieser Bereich konnte nicht geladen werden
          </h2>
          <p className="text-xs text-slate-500">
            This section could not be loaded · تعذر تحميل هذا القسم
          </p>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Ein unerwarteter Fehler ist aufgetreten. Ihre Daten sind davon nicht betroffen.
          </p>

          <details className="mt-4 text-left">
            <summary className="cursor-pointer text-[11px] font-semibold text-slate-500 hover:text-slate-700">
              Technische Details
            </summary>
            <pre className="mt-2 max-h-32 overflow-auto rounded-lg bg-slate-50 p-3 text-[10px] leading-relaxed text-slate-600">
              {this.state.message}
            </pre>
          </details>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <button
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="btn btn-primary flex-1"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Erneut versuchen
            </button>
            <a href="#/dashboard" className="btn btn-secondary flex-1">
              <Home className="h-3.5 w-3.5" />
              Zum Dashboard
            </a>
          </div>
        </div>
      </div>
    );
  }
}
