// Pure JWT inspection logic — no verification (that needs the secret, which
// must never be typed into a web tool), just honest structural decoding.

export interface JwtDecodeResult {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  claims: JwtClaim[];
}

export interface JwtClaim {
  key: string;
  label: string;
  value: string;
  // 'expired' | 'valid' | 'future' for time claims, null otherwise
  temporalState: 'expired' | 'valid' | 'future' | null;
}

const TIME_CLAIMS: Record<string, string> = {
  exp: 'Expiration time',
  iat: 'Issued at',
  nbf: 'Not valid before',
};

const CLAIM_LABELS: Record<string, string> = {
  iss: 'Issuer',
  sub: 'Subject',
  aud: 'Audience',
  jti: 'JWT ID',
  ...TIME_CLAIMS,
};

function base64UrlDecode(segment: string): string {
  const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export function decodeJwt(token: string, now: number = Date.now()): JwtDecodeResult {
  const trimmed = token.trim();
  const parts = trimmed.split('.');
  if (parts.length !== 3 || parts.some((p) => p.length === 0)) {
    throw new Error('A JWT has exactly three dot-separated segments (header.payload.signature)');
  }

  let header: Record<string, unknown>;
  let payload: Record<string, unknown>;
  try {
    header = JSON.parse(base64UrlDecode(parts[0]));
  } catch {
    throw new Error('The header segment is not valid base64url-encoded JSON');
  }
  try {
    payload = JSON.parse(base64UrlDecode(parts[1]));
  } catch {
    throw new Error('The payload segment is not valid base64url-encoded JSON');
  }
  if (typeof header !== 'object' || header === null || Array.isArray(header)) {
    throw new Error('The JWT header must be a JSON object');
  }
  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
    throw new Error('The JWT payload must be a JSON object');
  }

  const claims: JwtClaim[] = [];
  for (const [key, raw] of Object.entries(payload)) {
    if (key in TIME_CLAIMS && typeof raw === 'number') {
      const ms = raw * 1000;
      let temporalState: JwtClaim['temporalState'] = null;
      if (key === 'exp') temporalState = ms < now ? 'expired' : 'valid';
      else if (key === 'nbf') temporalState = ms > now ? 'future' : 'valid';
      else temporalState = 'valid';
      claims.push({
        key,
        label: CLAIM_LABELS[key],
        value: `${new Date(ms).toISOString()} (${raw})`,
        temporalState,
      });
    } else {
      claims.push({
        key,
        label: CLAIM_LABELS[key] ?? key,
        value: typeof raw === 'object' ? JSON.stringify(raw) : String(raw),
        temporalState: null,
      });
    }
  }

  return { header, payload, signature: parts[2], claims };
}
