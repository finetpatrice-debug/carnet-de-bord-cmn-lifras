const STORAGE_KEY = 'cmn_lifras_login_ratelimit_v1';

interface RateLimitState {
  failures: number;
  lockedUntilMs: number;
}

let memoryState: RateLimitState = { failures: 0, lockedUntilMs: 0 };

function readState(): RateLimitState {
  try {
    if (typeof localStorage === 'undefined') return { ...memoryState };
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { failures: 0, lockedUntilMs: 0 };
    const parsed = JSON.parse(raw) as Partial<RateLimitState>;
    return {
      failures:
        typeof parsed.failures === 'number' && Number.isFinite(parsed.failures)
          ? Math.max(0, Math.floor(parsed.failures))
          : 0,
      lockedUntilMs:
        typeof parsed.lockedUntilMs === 'number' &&
        Number.isFinite(parsed.lockedUntilMs)
          ? Math.max(0, parsed.lockedUntilMs)
          : 0,
    };
  } catch {
    return { ...memoryState };
  }
}

function writeState(state: RateLimitState): void {
  memoryState = { ...state };
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function computeLockoutSeconds(failures: number): number {
  if (failures >= 10) return 600;
  if (failures >= 8) return 120;
  if (failures >= 5) return 30;
  return 0;
}

export function getLoginLockoutRemainingSeconds(nowMs = Date.now()): number {
  const state = readState();
  if (state.lockedUntilMs <= nowMs) return 0;
  return Math.ceil((state.lockedUntilMs - nowMs) / 1000);
}

export function recordLoginFailure(nowMs = Date.now()): {
  failures: number;
  lockedSeconds: number;
} {
  const prev = readState();
  const failures = prev.failures + 1;
  const lockedSeconds = computeLockoutSeconds(failures);
  const lockedUntilMs =
    lockedSeconds > 0 ? nowMs + lockedSeconds * 1000 : prev.lockedUntilMs;
  writeState({ failures, lockedUntilMs });
  return { failures, lockedSeconds };
}

export function resetLoginRateLimit(): void {
  memoryState = { failures: 0, lockedUntilMs: 0 };
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore
  }
}

export function formatLockoutMessage(remainingSeconds: number): string {
  const safe = Math.max(0, Math.ceil(remainingSeconds));
  if (safe >= 60) {
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return secs > 0
      ? `Trop de tentatives échouées. Veuillez patienter ${mins} min ${secs} s avant de réessayer.`
      : `Trop de tentatives échouées. Veuillez patienter ${mins} min avant de réessayer.`;
  }
  return `Trop de tentatives échouées. Veuillez patienter ${safe} seconde${safe > 1 ? 's' : ''} avant de réessayer.`;
}
