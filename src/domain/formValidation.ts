import type { Profile } from './types';

export const FIELD_LIMITS = {
  EMAIL: 120,
  PASSWORD_MIN: 6,
  PASSWORD_MAX: 128,
  NAME: 60,
  CLUB: 80,
  FEBRAS: 20,
  PHONE: 25,
  ADDRESS: 120,
  CITY: 60,
  POSTAL_CODE: 12,
  COMMENT_MIN: 10,
  COMMENT_MAX: 2000,
  PRESIDENT_NAME: 80,
  MAX_PHOTO_BYTES: 10 * 1024 * 1024,
} as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isValidEmail(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > FIELD_LIMITS.EMAIL) return false;
  return EMAIL_PATTERN.test(trimmed);
}

export function validatePasswordStrength(raw: string): string | null {
  if (raw.trim().length < FIELD_LIMITS.PASSWORD_MIN) {
    return `Le mot de passe doit comporter au moins ${FIELD_LIMITS.PASSWORD_MIN} caractères (hors espaces).`;
  }
  if (raw.length > FIELD_LIMITS.PASSWORD_MAX) {
    return `Le mot de passe ne peut pas dépasser ${FIELD_LIMITS.PASSWORD_MAX} caractères.`;
  }
  return null;
}

export function clampInteger(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  const rounded = Math.round(value);
  return Math.max(min, Math.min(max, rounded));
}

export function sanitizeTextField(raw: string, maxLen: number): string {
  return raw.trim().slice(0, maxLen);
}

export function isValidEventDate(dateStr: string): boolean {
  const trimmed = dateStr.trim();
  if (!ISO_DATE_PATTERN.test(trimmed)) return false;
  const [yStr, mStr, dStr] = trimmed.split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  const day = Number(dStr);
  const maxYear = new Date().getFullYear() + 1;
  if (year < 2020 || year > maxYear) return false;
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

/**
 * Résout strictement le candidat visible dans le Tableau de Bord :
 * - Un CMN_CANDIDATE ne voit JAMAIS le dossier d'un autre candidat (jamais de repli sur candidates[0]).
 * - Un ADMIN_DTF ou MN_EVALUATOR peut consulter le candidat sélectionné (avec repli sur candidates[0]).
 */
export function resolveStrictCandidateForViewer(
  candidates: Profile[],
  viewer: Profile | null,
  requestedCandidateId: string | null
): Profile | null {
  if (!viewer) return null;

  if (viewer.role === 'CMN_CANDIDATE') {
    const viewerEmail = (viewer.email ?? '').trim().toLowerCase();
    const own = candidates.find(
      (c) =>
        c.id === viewer.id ||
        (viewerEmail.length > 0 &&
          (c.email ?? '').trim().toLowerCase() === viewerEmail)
    );
    return own ?? null;
  }

  return (
    candidates.find((c) => c.id === requestedCandidateId) ??
    candidates[0] ??
    null
  );
}
