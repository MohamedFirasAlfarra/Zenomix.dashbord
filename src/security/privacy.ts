import type { UserRole } from '../types';
import { SECURITY_POLICY } from './policy';

/**
 * DATENMINIMIERUNG & FELDBEZOGENE ZUGRIFFSKONTROLLE
 * -------------------------------------------------------------
 * Art. 5 Abs. 1 lit. c DSGVO: "dem Zweck angemessen und auf das notwendige Maß
 * beschränkt". Ein Manager braucht keine IBAN, ein Kollege keine
 * Sozialversicherungsnummer. Deshalb werden sensible Felder je nach Rolle
 * maskiert – auch in der Demo-Oberfläche.
 */

export type SensitiveField =
  | 'iban'
  | 'socialSecurityNumber'
  | 'salary'
  | 'taxClass'
  | 'address'
  | 'phone'
  | 'emergencyContact'
  | 'gpsExact';

/** Welche Rolle darf welches sensible Feld im Klartext sehen? */
const FIELD_ACCESS: Record<SensitiveField, UserRole[]> = {
  iban: ['Admin', 'Buchhalter'],
  socialSecurityNumber: ['Admin', 'Buchhalter'],
  salary: ['Admin', 'Buchhalter'],
  taxClass: ['Admin', 'Buchhalter'],
  address: ['Admin', 'Manager', 'Buchhalter'],
  phone: ['Admin', 'Manager', 'Buchhalter'],
  emergencyContact: ['Admin', 'Manager'],
  gpsExact: ['Admin'],
};

export const canViewField = (field: SensitiveField, role: UserRole, isOwnRecord = false): boolean => {
  // Betroffenenrecht: eigene Daten darf jede Person einsehen (Art. 15 DSGVO)
  if (isOwnRecord) return true;
  return FIELD_ACCESS[field].includes(role);
};

/** IBAN maskieren: DE89 **** **** **** **34 */
export const maskIban = (iban: string): string => {
  const clean = (iban || '').replace(/\s+/g, '');
  if (clean.length < 8) return '••••';
  return `${clean.slice(0, 4)} •••• •••• •••• ${clean.slice(-2)}`;
};

/** Sozialversicherungsnummer maskieren – nur letzte zwei Stellen sichtbar. */
export const maskSsn = (ssn: string): string => {
  const clean = (ssn || '').replace(/\s+/g, '');
  if (clean.length < 4) return '••••••••';
  return `${'•'.repeat(Math.max(clean.length - 2, 6))}${clean.slice(-2)}`;
};

export const maskSalary = (): string => '••••• €';

export const maskPhone = (phone: string): string => {
  const clean = (phone || '').replace(/\s+/g, '');
  if (clean.length < 5) return '•••••';
  return `${clean.slice(0, 4)} ••• ••${clean.slice(-1)}`;
};

export const maskAddress = (address: string): string => {
  // Nur PLZ/Ort behalten, Straße verbergen
  const parts = (address || '').split(',');
  return parts.length > 1 ? `••••••, ${parts[parts.length - 1].trim()}` : '••••••';
};

export const maskEmail = (email: string): string => {
  const [local, domain] = (email || '').split('@');
  if (!domain) return '•••••';
  const head = local.slice(0, 2);
  return `${head}${'•'.repeat(Math.max(local.length - 2, 3))}@${domain}`;
};

/**
 * Zentrale Hilfsfunktion für Views:
 * gibt entweder den Klartext oder die maskierte Variante zurück.
 */
export const protectedValue = (
  field: SensitiveField,
  value: string | number | undefined | null,
  role: UserRole,
  isOwnRecord = false,
): string => {
  const raw = value === undefined || value === null ? '' : String(value);
  if (canViewField(field, role, isOwnRecord)) {
    if (field === 'salary' && typeof value === 'number') {
      return `${value.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
    }
    return raw;
  }
  switch (field) {
    case 'iban':
      return maskIban(raw);
    case 'socialSecurityNumber':
      return maskSsn(raw);
    case 'salary':
      return maskSalary();
    case 'taxClass':
      return '•';
    case 'address':
      return maskAddress(raw);
    case 'phone':
      return maskPhone(raw);
    default:
      return '••••••';
  }
};

/**
 * GPS-Koordinaten bewusst unschärfer machen.
 * Art. 5 DSGVO + BAG: Zur Verifikation "war am Einsatzort" genügt ein grobes
 * Raster; metergenaue Dauerortung wäre unverhältnismäßig und mitbestimmungspflichtig.
 */
export const coarsenCoordinate = (value: number): number => {
  const factor = Math.pow(10, SECURITY_POLICY.gpsPrecisionDecimals);
  return Math.round(value * factor) / factor;
};

/** Entfernung zweier Punkte in Metern (Haversine) – für die Geofence-Prüfung. */
export const distanceMeters = (
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
): number => {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.sin(dLon / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
};
