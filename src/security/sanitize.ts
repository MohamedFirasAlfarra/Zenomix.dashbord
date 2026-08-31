/**
 * EINGABE-BEREINIGUNG & VALIDIERUNG
 * -------------------------------------------------------------
 * React escaped Text-Nodes bereits automatisch, aber:
 *  - Freitext aus Chat/Notizen kann in Exporte, PDFs oder E-Mails wandern
 *  - URLs mit javascript:-Schema sind trotz React gefährlich
 *  - Dateinamen können Pfad-Traversal enthalten
 * Deshalb wird jede Nutzereingabe zentral bereinigt (Defense in Depth).
 */

/** Entfernt Steuerzeichen und begrenzt die Länge. */
export const sanitizeText = (input: string, maxLength = 2000): string => {
  if (typeof input !== 'string') return '';
  return input
    // Steuerzeichen (außer \n \t) entfernen
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    // Zero-Width & bidirektionale Override-Zeichen (Trojan-Source-Angriffe)
    .replace(/[\u200B-\u200D\u202A-\u202E\u2066-\u2069\uFEFF]/g, '')
    .slice(0, maxLength)
    .trim();
};

/** HTML-Sonderzeichen maskieren – für alles, was NICHT durch React gerendert wird. */
export const escapeHtml = (input: string): string =>
  String(input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/** Lässt nur http(s) und mailto zu – blockiert javascript: / data: / vbscript:. */
export const safeUrl = (url: string): string => {
  try {
    const parsed = new URL(url, window.location.origin);
    if (['http:', 'https:', 'mailto:'].includes(parsed.protocol)) return parsed.href;
    return '#';
  } catch {
    return '#';
  }
};

/** Verhindert Pfad-Traversal und unerwünschte Zeichen in Dateinamen. */
export const safeFileName = (name: string): string =>
  sanitizeText(name, 180)
    .replace(/[/\\]/g, '_')
    .replace(/\.{2,}/g, '.')
    .replace(/[<>:"|?*\u0000]/g, '')
    .replace(/^\.+/, '') || 'datei';

export const isValidEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(email.trim()) && email.length <= 254;

/** Deutsche IBAN inkl. Mod-97-Prüfsumme (ISO 13616). */
export const isValidIban = (iban: string): boolean => {
  const clean = iban.replace(/\s+/g, '').toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(clean)) return false;
  const rearranged = clean.slice(4) + clean.slice(0, 4);
  const numeric = rearranged.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  // Mod 97 stückweise, um BigInt-Overflow zu vermeiden
  let remainder = 0;
  for (const digit of numeric) {
    remainder = (remainder * 10 + Number(digit)) % 97;
  }
  return remainder === 1;
};

/** Deutsche Telefonnummer (grob, tolerant gegenüber Formatierung). */
export const isValidPhoneDe = (phone: string): boolean =>
  /^(\+49|0)[\d\s\-/()]{6,20}$/.test(phone.trim());

/** Passwortstärke gemäß SECURITY_POLICY. */
export interface PasswordCheck {
  valid: boolean;
  score: 0 | 1 | 2 | 3 | 4;
  issues: string[];
}

export const checkPassword = (
  pw: string,
  policy: { minLength: number; requireUpper: boolean; requireLower: boolean; requireDigit: boolean; requireSymbol: boolean },
): PasswordCheck => {
  const issues: string[] = [];
  if (pw.length < policy.minLength) issues.push(`Mindestens ${policy.minLength} Zeichen`);
  if (policy.requireUpper && !/[A-ZÄÖÜ]/.test(pw)) issues.push('Mindestens ein Großbuchstabe');
  if (policy.requireLower && !/[a-zäöüß]/.test(pw)) issues.push('Mindestens ein Kleinbuchstabe');
  if (policy.requireDigit && !/\d/.test(pw)) issues.push('Mindestens eine Ziffer');
  if (policy.requireSymbol && !/[^\w\s]/.test(pw)) issues.push('Mindestens ein Sonderzeichen');

  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-ZÄÖÜ]/.test(pw) && /[a-zäöüß]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^\w\s]/.test(pw)) score++;

  return { valid: issues.length === 0, score: Math.min(score, 4) as 0 | 1 | 2 | 3 | 4, issues };
};
