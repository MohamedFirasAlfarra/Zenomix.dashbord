import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { readStoredTheme, resolveTheme } from './hooks/useTheme';

/**
 * Farbschema so früh wie möglich anwenden.
 *
 * Bewusst hier statt als Inline-Skript in index.html: ein Inline-Skript
 * müsste in der Content-Security-Policy per SHA-256-Hash freigegeben werden.
 * Dieser Hash bricht bei jeder noch so kleinen Änderung am Skript –
 * einschließlich der Einrückung – und zwar lautlos. Das ist eine
 * Wartungsfalle, die den geringen Gewinn nicht rechtfertigt.
 *
 * Da das Markup vor dem Mounten von React ohnehin leer ist, fällt der
 * Unterschied praktisch nicht auf.
 */
const resolved = resolveTheme(readStoredTheme());
document.documentElement.classList.toggle('dark', resolved === 'dark');
document.documentElement.style.colorScheme = resolved;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
