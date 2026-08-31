import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

/**
 * Sicherheits-Header für den Entwicklungs- und Preview-Server.
 * Auf dem Produktivserver (nginx/Apache/IONOS) müssen dieselben Header
 * konfiguriert werden – siehe SECURITY.md.
 */
const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'geolocation=(self), camera=(), microphone=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
};

export default defineConfig(({ command }) => ({
  plugins: [react(), tailwindcss()],

  /**
   * base: '' erzeugt relative Asset-Pfade.
   * Damit läuft der Build sowohl unter zenomix.de/ als auch in einem
   * Unterverzeichnis (z. B. GitHub Pages /Zenomix/) ohne Anpassung.
   */
  /**
   * GitHub Pages stellt das Projekt unter /Zenomix.dashbord/ bereit.
   * Im Build-Modus wird der korrekte Unterpfad gesetzt; lokal bleibt '/'.
   */
  base: command === 'build' ? '/Zenomix.dashbord/' : '/',

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  server: {
    port: 3000,
    host: true,
    headers: securityHeaders,
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  },

  preview: {
    port: 4173,
    headers: securityHeaders,
  },

  build: {
    target: 'es2022',
    // Sourcemaps im Produktivbuild deaktiviert: sie geben sonst den
    // kompletten Quelltext inkl. Kommentaren an jeden Besucher preis.
    sourcemap: false,
    cssMinify: true,
    rollupOptions: {
      output: {
        // Getrennte Chunks -> Browser muss beim Update nicht alles neu laden
        manualChunks: {
          react: ['react', 'react-dom'],
          charts: ['recharts'],
          icons: ['@fortawesome/react-fontawesome', '@fortawesome/free-solid-svg-icons'],
        },
      },
    },
    chunkSizeWarningLimit: 900,
  },
}));
