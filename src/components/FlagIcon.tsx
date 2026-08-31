import React from 'react';
import type { Language } from '../types';

// Inline-SVG-Flaggen – keine externen Ressourcen, DSGVO-konform (kein CDN-Aufruf)
export const FlagIcon: React.FC<{ code: Language; className?: string }> = ({
  code,
  className = 'h-5 w-7',
}) => {
  const cls = `${className} shrink-0 overflow-hidden rounded shadow-sm ring-1 ring-black/10`;

  if (code === 'de') {
    // Deutschland: Schwarz-Rot-Gold
    return (
      <svg className={cls} viewBox="0 0 5 3" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="5" height="1" y="0" fill="#000000" />
        <rect width="5" height="1" y="1" fill="#DD0000" />
        <rect width="5" height="1" y="2" fill="#FFCE00" />
      </svg>
    );
  }

  if (code === 'en') {
    // Union Jack (Vereinigtes Königreich)
    return (
      <svg className={cls} viewBox="0 0 60 30" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="60" height="30" fill="#012169" />
        {/* Diagonales Andreaskreuz weiß */}
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
        {/* Diagonales Patrickskreuz rot */}
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="4" />
        {/* Georgskreuz weiß (Rand) */}
        <path d="M30,0 V30 M0,15 H60" stroke="#fff" strokeWidth="10" />
        {/* Georgskreuz rot */}
        <path d="M30,0 V30 M0,15 H60" stroke="#C8102E" strokeWidth="6" />
      </svg>
    );
  }

  if (code === 'ar') {
    // Syrische Unabhängigkeitsflagge (neue Flagge): Grün-Weiß-Schwarz + 3 rote Sterne
    return (
      <svg className={cls} viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="900" height="200" y="0"   fill="#007A3D" />
        <rect width="900" height="200" y="200" fill="#FFFFFF" />
        <rect width="900" height="200" y="400" fill="#000000" />
        {/* Linker Stern */}
        <polygon
          fill="#CE1126"
          points="270,250 281.76,283.82 317.55,284.55 289.02,306.18 299.39,340.45 270,320 240.61,340.45 250.98,306.18 222.45,284.55 258.24,283.82"
        />
        {/* Mittlerer Stern */}
        <polygon
          fill="#CE1126"
          points="450,250 461.76,283.82 497.55,284.55 469.02,306.18 479.39,340.45 450,320 420.61,340.45 430.98,306.18 402.45,284.55 438.24,283.82"
        />
        {/* Rechter Stern */}
        <polygon
          fill="#CE1126"
          points="630,250 641.76,283.82 677.55,284.55 649.02,306.18 659.39,340.45 630,320 600.61,340.45 610.98,306.18 582.45,284.55 618.24,283.82"
        />
      </svg>
    );
  }

  return null;
};
