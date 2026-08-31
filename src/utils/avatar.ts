/**
 * LOKALE INITIALEN-AVATARE
 * -------------------------------------------------------------
 * Vorher wurden alle Profilbilder von images.unsplash.com geladen.
 * Das ist aus zwei Gründen ein Problem:
 *
 *  1. DATENSCHUTZ – identisch zur Google-Fonts-Problematik:
 *     Bei jedem Seitenaufruf wird die IP-Adresse der Beschäftigten an
 *     einen US-Dienst übertragen, ohne Rechtsgrundlage und ohne
 *     Auftragsverarbeitungsvertrag (Art. 44 ff. DSGVO).
 *
 *  2. TECHNISCH – die Content-Security-Policy erlaubt keine externen
 *     Bildquellen. Die Bilder wären schlicht nicht erschienen.
 *
 * Außerdem erzeugte EmployeesView beim Anlegen neuer Mitarbeiter eine
 * zufällige Unsplash-Foto-ID – die in aller Regel gar nicht existiert.
 *
 * Lösung: Avatare werden lokal als SVG-Data-URI erzeugt. Keine
 * Netzwerkanfrage, funktioniert offline, kein Drittlandtransfer.
 */

/** Deterministischer Hash, damit dieselbe Person immer dieselbe Farbe bekommt. */
const hashString = (input: string): number => {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
};

/**
 * Farbpaare (Hintergrund / Schrift) aus der Zenomix-Palette.
 * Alle Kombinationen erreichen mindestens 4,5:1 Kontrast (WCAG AA).
 */
const PALETTE: { bg: string; fg: string }[] = [
  { bg: '#1d4ed8', fg: '#ffffff' }, // Blau
  { bg: '#4338ca', fg: '#ffffff' }, // Indigo
  { bg: '#0f766e', fg: '#ffffff' }, // Petrol
  { bg: '#b45309', fg: '#ffffff' }, // Bernstein
  { bg: '#9f1239', fg: '#ffffff' }, // Rose
  { bg: '#4c1d95', fg: '#ffffff' }, // Violett
  { bg: '#065f46', fg: '#ffffff' }, // Smaragd
  { bg: '#334155', fg: '#ffffff' }, // Schiefer
];

/** Extrahiert bis zu zwei Initialen – auch für arabische Namen geeignet. */
export const getInitials = (firstName: string, lastName = ''): string => {
  const clean = (s: string) => s.trim().replace(/^(Dr\.|Prof\.|Mag\.)\s*/i, '');
  const a = clean(firstName);
  const b = clean(lastName);

  if (a && b) return (a[0] + b[0]).toUpperCase();
  if (a) {
    const parts = a.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return a.slice(0, 2).toUpperCase();
  }
  return '??';
};

/**
 * Erzeugt einen Avatar als SVG-Data-URI.
 * Bewusst encodeURIComponent statt btoa: btoa scheitert an Umlauten
 * und arabischen Zeichen ("InvalidCharacterError").
 */
export const initialsAvatar = (firstName: string, lastName = ''): string => {
  const initials = getInitials(firstName, lastName);
  const seed = hashString(`${firstName}${lastName}`.toLowerCase() || 'zenomix');
  const { bg, fg } = PALETTE[seed % PALETTE.length];

  // Leichter Farbverlauf für etwas mehr Tiefe
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" role="img">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
<stop offset="0%" stop-color="${bg}" stop-opacity="1"/>
<stop offset="100%" stop-color="${bg}" stop-opacity="0.82"/>
</linearGradient></defs>
<rect width="96" height="96" fill="url(#g)"/>
<text x="48" y="49" fill="${fg}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="38" font-weight="600" text-anchor="middle" dominant-baseline="central">${initials}</text>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/\n/g, ''))}`;
};

/** Rückfallwert, wenn kein Name vorliegt. */
export const FALLBACK_AVATAR = initialsAvatar('N', 'N');
