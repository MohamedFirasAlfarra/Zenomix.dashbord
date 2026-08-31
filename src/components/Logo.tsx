import React from 'react';

/**
 * MARKENLOGO
 * =============================================================
 * Umschaltung nach Bildschirmbreite, wie angefordert:
 *
 *   < 1024 px (klein/mittel) → vollständiges Wortmarken-Logo
 *   ≥ 1024 px (groß)         → nur die Bildmarke
 *
 * Hinweis: Das ist die Umkehrung der sonst üblichen Praxis (Bildmarke
 * klein, Wortmarke groß). Für diese Oberfläche ergibt es aber Sinn:
 * die Seitenleiste lässt sich auf großen Bildschirmen auf 80 px
 * einklappen, und dort passt ausschließlich die Bildmarke.
 *
 * Umgesetzt mit zwei <img>-Elementen und CSS-Sichtbarkeit statt einer
 * JavaScript-Abfrage der Fensterbreite. Grund: kein Umschalt-Flackern
 * beim ersten Rendern und keine Neuberechnung bei jeder Größenänderung.
 *
 * Beide Dateien liegen unter public/brand/ – keine externe Quelle,
 * damit die Content-Security-Policy und der Grundsatz "keine
 * Drittanbieter-Anfragen" gewahrt bleiben.
 */

interface LogoProps {
  /** Höhe in Tailwind-Klassen, z. B. 'h-9' */
  className?: string;
  /**
   * Erzwingt eine Variante, unabhängig von der Bildschirmbreite.
   * Wird für die eingeklappte Seitenleiste und die Anmeldemaske gebraucht.
   */
  variant?: 'responsive' | 'full' | 'mark';
}

const ALT = 'Zenomix';

export const Logo: React.FC<LogoProps> = ({ className = 'h-9', variant = 'responsive' }) => {
  if (variant === 'full') {
    return (
      <img
        src="/brand/logo-full.png"
        srcSet="/brand/logo-full.png 1x, /brand/logo-full@2x.png 2x"
        alt={ALT}
        className={`${className} w-auto object-contain`}
        draggable={false}
      />
    );
  }

  if (variant === 'mark') {
    return (
      <img
        src="/brand/logo-mark.png"
        srcSet="/brand/logo-mark.png 1x, /brand/logo-mark@2x.png 2x"
        alt={ALT}
        className={`${className} aspect-square w-auto object-contain`}
        draggable={false}
      />
    );
  }

  return (
    <>
      {/* Klein und mittel: vollständige Wortmarke */}
      <img
        src="/brand/logo-full.png"
        srcSet="/brand/logo-full.png 1x, /brand/logo-full@2x.png 2x"
        alt={ALT}
        className={`${className} w-auto object-contain lg:hidden`}
        draggable={false}
      />
      {/* Groß: nur die Bildmarke */}
      <img
        src="/brand/logo-mark.png"
        srcSet="/brand/logo-mark.png 1x, /brand/logo-mark@2x.png 2x"
        alt={ALT}
        /* aria-hidden, weil die kleine Variante denselben Alternativtext
           trägt – sonst liest der Screenreader "Zenomix" doppelt vor. */
        aria-hidden="true"
        className={`hidden ${className} aspect-square w-auto object-contain lg:block`}
        draggable={false}
      />
    </>
  );
};
