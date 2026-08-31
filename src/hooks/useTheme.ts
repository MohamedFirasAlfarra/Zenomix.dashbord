import { useState, useEffect, useCallback } from 'react';

/**
 * FARBSCHEMA-VERWALTUNG
 * -------------------------------------------------------------
 * Drei Zustände: hell, dunkel und "System" (folgt der Einstellung des
 * Betriebssystems). "System" ist die Voreinstellung, weil Nutzerinnen und
 * Nutzer diese Wahl in der Regel bereits einmal getroffen haben.
 *
 * Die Umschaltung setzt die Klasse `dark` auf <html>. Sämtliche Farben
 * werden in index.css darüber aufgelöst – die Komponenten selbst müssen
 * nichts über das Farbschema wissen.
 *
 * Datenschutz: die Auswahl ist eine reine Darstellungspräferenz ohne
 * Personenbezug und darf nach § 25 Abs. 2 TDDDG ohne Einwilligung
 * gespeichert werden (technisch erforderlich für die gewünschte Funktion).
 */

export type ThemeMode = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'zenomix.theme';
// Benutzerdefiniertes Ereignis, das alle useTheme-Instanzen synchronisiert,
// wenn die Auflösung (hell/dunkel) über eine beliebige Instanz geändert wird.
const THEME_SYNC_EVENT = 'zenomix:theme-resolved';

export const readStoredTheme = (): ThemeMode => {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' || value === 'system' ? value : 'system';
  } catch {
    return 'system';
  }
};

const systemPrefersDark = (): boolean =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-color-scheme: dark)').matches === true;

export const resolveTheme = (mode: ThemeMode): 'light' | 'dark' =>
  mode === 'system' ? (systemPrefersDark() ? 'dark' : 'light') : mode;

const applyTheme = (resolved: 'light' | 'dark') => {
  const root = document.documentElement;
  root.classList.toggle('dark', resolved === 'dark');
  // Damit native Bedienelemente (Scrollbalken, Datumsauswahl) mitziehen
  root.style.colorScheme = resolved;

  // Farbe der Browserleiste auf Mobilgeräten anpassen
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', resolved === 'dark' ? '#0b0f17' : '#ffffff');

  // Alle useTheme-Instanzen (z. B. Sidebar, Header) benachrichtigen,
  // damit sie ihre lokalen resolved-States synchron aktualisieren.
  window.dispatchEvent(new CustomEvent(THEME_SYNC_EVENT, { detail: resolved }));
};

export const useTheme = () => {
  const [mode, setMode] = useState<ThemeMode>(readStoredTheme);
  const [resolved, setResolved] = useState<'light' | 'dark'>(() => resolveTheme(readStoredTheme()));

  // Alle useTheme-Instanzen synchronisieren, wenn eine andere Instanz das Thema ändert
  useEffect(() => {
    const onSync = (e: Event) => {
      setResolved((e as CustomEvent<'light' | 'dark'>).detail);
    };
    window.addEventListener(THEME_SYNC_EVENT, onSync);
    return () => window.removeEventListener(THEME_SYNC_EVENT, onSync);
  }, []);

  useEffect(() => {
    const next = resolveTheme(mode);
    setResolved(next);
    applyTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      /* Speicher blockiert – Auswahl gilt nur für diese Sitzung */
    }
  }, [mode]);

  // Auf Änderungen der Systemeinstellung reagieren, solange "System" aktiv ist
  useEffect(() => {
    if (mode !== 'system') return;
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      const next = query.matches ? 'dark' : 'light';
      setResolved(next);
      applyTheme(next);
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, [mode]);

  const cycle = useCallback(() => {
    setMode((current) => (current === 'light' ? 'dark' : current === 'dark' ? 'system' : 'light'));
  }, []);

  return { mode, resolved, setMode, cycle };
};
