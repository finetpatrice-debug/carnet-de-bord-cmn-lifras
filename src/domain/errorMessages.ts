const DEFAULT_ERROR_FALLBACK =
  'Une erreur inattendue est survenue. Veuillez réessayer.';

const CHUNK_ERROR_PATTERNS = [
  /ChunkLoadError/i,
  /Failed to fetch dynamically imported module/i,
  /Importing a module script failed/i,
  /Loading chunk [\w-]+ failed/i,
  /error loading dynamically imported module/i,
];

const NETWORK_ERROR_PATTERNS = [
  /Failed to fetch/i,
  /NetworkError/i,
  /Load failed/i,
  /network request failed/i,
  /ERR_INTERNET_DISCONNECTED/i,
  /\boffline\b/i,
];

const TIMEOUT_ERROR_PATTERNS = [
  /\btimeout\b/i,
  /timed out/i,
  /AbortError/i,
];

const AUTH_ERROR_PATTERNS = [
  /permission denied/i,
  /row-level security/i,
  /\bJWT\b/i,
  /\b401\b/,
  /\b403\b/,
  /unauthorized/i,
  /invalid login credentials/i,
];

const QUOTA_ERROR_PATTERNS = [
  /QuotaExceededError/i,
  /\bquota\b/i,
];

const RAW_JS_ERROR_PATTERNS = [
  /\bTypeError:/i,
  /\bReferenceError:/i,
  /\bSyntaxError:/i,
  /Unexpected token/i,
  /Cannot read propert/i,
  /is not a function/i,
  /undefined is not/i,
];

function extractRawMessage(err: unknown): string {
  if (err instanceof Error) {
    return `${err.name ? `${err.name}: ` : ''}${err.message}`.trim();
  }
  if (typeof err === 'string') {
    return err.trim();
  }
  if (err && typeof err === 'object' && 'message' in err) {
    const msg = (err as { message?: unknown }).message;
    if (typeof msg === 'string') return msg.trim();
  }
  return '';
}

export function isChunkLoadError(err: unknown): boolean {
  const raw = extractRawMessage(err);
  if (!raw) return false;
  return CHUNK_ERROR_PATTERNS.some((pattern) => pattern.test(raw));
}

export function formatFriendlyError(
  err: unknown,
  fallback: string = DEFAULT_ERROR_FALLBACK
): string {
  const raw = extractRawMessage(err);
  const plain =
    err instanceof Error
      ? err.message.trim()
      : typeof err === 'string'
        ? err.trim()
        : err && typeof err === 'object' && 'message' in err && typeof (err as { message?: unknown }).message === 'string'
          ? (err as { message: string }).message.trim()
          : '';

  if (!raw && !plain) return fallback;

  if (isChunkLoadError(err)) {
    return 'Une nouvelle version de l’application est disponible. Veuillez recharger la page.';
  }

  if (NETWORK_ERROR_PATTERNS.some((p) => p.test(raw))) {
    return 'Connexion au serveur impossible. Vérifiez votre accès Internet et réessayez.';
  }

  if (TIMEOUT_ERROR_PATTERNS.some((p) => p.test(raw))) {
    return 'Le serveur met trop de temps à répondre. Veuillez réessayer dans quelques instants.';
  }

  if (AUTH_ERROR_PATTERNS.some((p) => p.test(raw))) {
    return 'Accès refusé ou session expirée. Veuillez vous reconnecter.';
  }

  if (QUOTA_ERROR_PATTERNS.some((p) => p.test(raw))) {
    return 'Espace de stockage local saturé sur votre appareil. Libérez un peu d’espace puis réessayez.';
  }

  if (RAW_JS_ERROR_PATTERNS.some((p) => p.test(raw))) {
    return fallback;
  }

  if (plain.length > 0 && plain.length <= 220) {
    return plain;
  }

  return fallback;
}
