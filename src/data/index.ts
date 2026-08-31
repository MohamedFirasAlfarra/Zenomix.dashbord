import type { DataSource } from './contracts';
import { createMemoryDataSource } from './memory';

/**
 * DATENQUELLEN-AUSWAHL
 * =============================================================
 * Das ist die EINZIGE Stelle, die beim Wechsel auf ein Backend
 * angefasst werden muss.
 *
 * Vorgehen bei der Umstellung auf PostgreSQL:
 *   1. src/data/http/index.ts anlegen, das dieselben Verträge aus
 *      contracts.ts gegen die REST- oder tRPC-Schnittstelle erfüllt
 *   2. Unten die Zeile umstellen
 *   3. Fertig – Domäne, Services und sämtliche Ansichten bleiben
 *      unverändert
 *
 * Genau dafür existiert die Abstraktion: Der Umstieg soll eine
 * Konfigurationsentscheidung sein, keine Neuentwicklung.
 */

export type DataSourceMode = 'memory' | 'http';

/**
 * Über eine Umgebungsvariable steuerbar (VITE_DATA_SOURCE).
 * Ohne Angabe bleibt es bei den Demodaten.
 */
const resolveMode = (): DataSourceMode => {
  const configured =
    typeof import.meta !== 'undefined'
      ? (import.meta as { env?: Record<string, string> }).env?.VITE_DATA_SOURCE
      : undefined;
  return configured === 'http' ? 'http' : 'memory';
};

let instance: DataSource | null = null;

export const getDataSource = (): DataSource => {
  if (instance) return instance;

  const mode = resolveMode();

  if (mode === 'http') {
    // Noch nicht implementiert – bewusst ein lauter Fehler statt eines
    // stillen Rückfalls auf Demodaten. Ein unbemerkter Fallback im
    // Produktivbetrieb würde bedeuten, dass Personaldaten scheinbar
    // gespeichert werden, tatsächlich aber verloren gehen.
    throw new Error(
      'VITE_DATA_SOURCE=http gesetzt, aber src/data/http ist noch nicht implementiert. ' +
        'Siehe README, Abschnitt "Anbindung an ein Backend".',
    );
  }

  instance = createMemoryDataSource();
  return instance;
};

/** Nur für Tests: erzwingt eine frische Datenquelle. */
export const resetDataSource = (): void => {
  instance = null;
};

export type { DataSource } from './contracts';
export type { Page, QueryOptions } from './contracts';
