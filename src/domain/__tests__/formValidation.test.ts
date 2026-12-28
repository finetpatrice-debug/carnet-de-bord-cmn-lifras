import { describe, expect, it } from 'vitest';
import {
  FIELD_LIMITS,
  clampInteger,
  isValidEmail,
  isValidEventDate,
  resolveStrictCandidateForViewer,
  sanitizeTextField,
  validatePasswordStrength,
} from '../formValidation';
import type { Profile } from '../types';

function makeProfile(overrides: Partial<Profile> & { id: string; email: string; role: Profile['role'] }): Profile {
  return {
    cohort_id: 'cohort-2026',
    sponsor_mn_id: null,
    last_name: 'Test',
    first_name: 'User',
    birth_date: '1990-01-01',
    street_address: null,
    postal_code: null,
    city: null,
    phone_landline: null,
    phone_gsm: null,
    febras_number: '00001',
    cfps_year: 2020,
    mf_year: 2022,
    dives_count: 100,
    club_name: 'LIFRAS',
    club_president: null,
    club_head_instructor: null,
    club_head_gsm: null,
    photo_storage_path: null,
    aliases: [],
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

describe('Validation des formulaires & Isolation stricte des données (Étape 2)', () => {
  it('1. Valide strictement les adresses e-mail (vides, espaces, invalides, trop longues)', () => {
    expect(isValidEmail('')).toBe(false);
    expect(isValidEmail('   ')).toBe(false);
    expect(isValidEmail('sans-arobase.be')).toBe(false);
    expect(isValidEmail('a@b')).toBe(false);
    expect(isValidEmail(`${'a'.repeat(115)}@lifras.be`)).toBe(false);
    expect(isValidEmail('sophie.lejeune@lifras.be')).toBe(true);
    expect(isValidEmail('  sophie.lejeune@lifras.be  ')).toBe(true);
  });

  it('2. Refuse les mots de passe vides, uniquement espaces, trop courts ou trop longs', () => {
    expect(validatePasswordStrength('')).not.toBeNull();
    expect(validatePasswordStrength('      ')).not.toBeNull();
    expect(validatePasswordStrength('12345')).not.toBeNull();
    expect(validatePasswordStrength('a'.repeat(FIELD_LIMITS.PASSWORD_MAX + 1))).not.toBeNull();
    expect(validatePasswordStrength('Securite2026!')).toBeNull();
  });

  it('3. Tronque les textes trop longs et borne les nombres aberrants', () => {
    const huge = 'x'.repeat(5000);
    expect(sanitizeTextField(`  ${huge}  `, FIELD_LIMITS.COMMENT_MAX)).toHaveLength(
      FIELD_LIMITS.COMMENT_MAX
    );
    expect(clampInteger(Number.NaN, 0, 50000)).toBe(0);
    expect(clampInteger(-42, 0, 50000)).toBe(0);
    expect(clampInteger(999999, 0, 50000)).toBe(50000);
    expect(clampInteger(1910, 1950, 2035)).toBe(1950);
    expect(clampInteger(2024.6, 1950, 2035)).toBe(2025);
  });

  it('4. Valide les dates d’évaluation', () => {
    expect(isValidEventDate('')).toBe(false);
    expect(isValidEventDate('28/12/2026')).toBe(false);
    expect(isValidEventDate('1999-05-01')).toBe(false);
    expect(isValidEventDate('2026-02-31')).toBe(false);
    expect(isValidEventDate('2026-12-28')).toBe(true);
  });

  it('5. Empêche absolument un CMN_CANDIDATE de voir le dossier d’un autre candidat', () => {
    const candA = makeProfile({ id: 'cand-a', email: 'a@lifras.be', role: 'CMN_CANDIDATE' });
    const candB = makeProfile({ id: 'cand-b', email: 'b@lifras.be', role: 'CMN_CANDIDATE' });
    const missingCand = makeProfile({ id: 'cand-c', email: 'c@lifras.be', role: 'CMN_CANDIDATE' });
    const admin = makeProfile({ id: 'mn-admin', email: 'admin@lifras.be', role: 'ADMIN_DTF' });

    // Candidat B demande explicitement l'ID de A -> ne reçoit que B
    expect(resolveStrictCandidateForViewer([candA, candB], candB, 'cand-a')?.id).toBe('cand-b');
    // Candidat C absent de la liste -> reçoit null, JAMAIS candA (candidates[0])
    expect(resolveStrictCandidateForViewer([candA, candB], missingCand, 'cand-a')).toBeNull();
    // Administrateur peut consulter n'importe quel candidat demandé
    expect(resolveStrictCandidateForViewer([candA, candB], admin, 'cand-b')?.id).toBe('cand-b');
    // Visiteur non authentifié -> null
    expect(resolveStrictCandidateForViewer([candA, candB], null, 'cand-a')).toBeNull();
  });
});
