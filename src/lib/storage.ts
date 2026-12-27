import { ServiceRequest, Technician, UnionNotice } from '../types/akdtu';

export const HERO_BANNER_IMAGE = '/src/assets/images/hero_kerala_dish_1798274496796.jpg';

export function resolveTechnicianPhoto(photoKey: string | undefined): string | null {
  if (!photoKey) return null;
  if (
    photoKey.startsWith('http://') ||
    photoKey.startsWith('https://') ||
    photoKey.startsWith('/src/assets/')
  ) {
    return photoKey;
  }
  return null;
}

const KEYS = {
  technicians: 'akdtu_demo_technicians_v2',
  requests: 'akdtu_demo_requests_v2',
  notices: 'akdtu_demo_notices_v2',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts.
  }
}

export const localStore = {
  getTechnicians: (): Technician[] =>
    safeRead<Technician[]>(KEYS.technicians, []),
  setTechnicians: (items: Technician[]): void => safeWrite(KEYS.technicians, items),

  getRequests: (): ServiceRequest[] =>
    safeRead<ServiceRequest[]>(KEYS.requests, []),
  setRequests: (items: ServiceRequest[]): void => safeWrite(KEYS.requests, items),

  getNotices: (): UnionNotice[] =>
    safeRead<UnionNotice[]>(KEYS.notices, []),
  setNotices: (items: UnionNotice[]): void => safeWrite(KEYS.notices, items),
};

export function cleanPhoneDigits(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}

export function buildTelUrl(phone: string): string {
  const digits = cleanPhoneDigits(phone);
  return `tel:${digits.startsWith('91') && digits.length === 12 ? `+${digits}` : digits}`;
}

export function buildWhatsAppUrl(phone: string, message?: string): string {
  let digits = cleanPhoneDigits(phone);
  if (digits.length === 10) digits = `91${digits}`;
  const query = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${query}`;
}

export function formatDateShort(value: unknown): string {
  if (!value) return 'Recent';
  if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    const d = (value as { toDate: () => Date }).toDate();
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  const parsed = new Date(String(value));
  if (Number.isNaN(parsed.getTime())) return 'Recent';
  return parsed.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AK';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
