import { beforeEach, describe, expect, it } from 'vitest';
import {
  computeLockoutSeconds,
  formatLockoutMessage,
  getLoginLockoutRemainingSeconds,
  recordLoginFailure,
  resetLoginRateLimit,
} from '../rateLimitService';

describe('Protection anti-force brute (rateLimitService)', () => {
  beforeEach(() => {
    resetLoginRateLimit();
  });

  it('1. Applique les paliers de verrouillage progressif attendus', () => {
    expect(computeLockoutSeconds(0)).toBe(0);
    expect(computeLockoutSeconds(4)).toBe(0);
    expect(computeLockoutSeconds(5)).toBe(30);
    expect(computeLockoutSeconds(7)).toBe(30);
    expect(computeLockoutSeconds(8)).toBe(120);
    expect(computeLockoutSeconds(9)).toBe(120);
    expect(computeLockoutSeconds(10)).toBe(600);
    expect(computeLockoutSeconds(25)).toBe(600);
  });

  it('2. Verrouille après 5 échecs, déverrouille après expiration et remet à zéro sur succès', () => {
    const t0 = 1_700_000_000_000;
    for (let i = 1; i <= 4; i += 1) {
      const st = recordLoginFailure(t0);
      expect(st.failures).toBe(i);
      expect(st.lockedSeconds).toBe(0);
    }
    expect(getLoginLockoutRemainingSeconds(t0)).toBe(0);

    const fifth = recordLoginFailure(t0);
    expect(fifth.failures).toBe(5);
    expect(fifth.lockedSeconds).toBe(30);
    expect(getLoginLockoutRemainingSeconds(t0 + 10_000)).toBe(20);
    expect(getLoginLockoutRemainingSeconds(t0 + 30_001)).toBe(0);

    expect(formatLockoutMessage(25)).toContain('25 seconde');
    expect(formatLockoutMessage(125)).toContain('2 min 5 s');

    resetLoginRateLimit();
    expect(getLoginLockoutRemainingSeconds(t0)).toBe(0);
    expect(recordLoginFailure(t0).failures).toBe(1);
  });
});
