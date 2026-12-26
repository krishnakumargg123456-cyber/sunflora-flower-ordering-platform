import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

export interface AuthenticatedRequest extends Request {
  authUserId?: string;
  authEmail?: string;
  authRole?: 'customer' | 'admin' | 'manager';
  authMethod?: 'clerk_jwt';
}

interface JwkKey {
  kid?: string;
  kty: string;
  n: string;
  e: string;
  alg?: string;
  use?: string;
}

const jwksCache: {
  domain: string;
  keys: JwkKey[];
  fetchedAt: number;
} = {
  domain: '',
  keys: [],
  fetchedAt: 0,
};

const JWKS_TTL_MS = 1000 * 60 * 30; // 30 minutes

/**
 * Extracts the Clerk Frontend API domain from a publishable key
 * (`pk_test_<base64>` or `pk_live_<base64>`).
 */
export function getClerkFrontendDomain(): string | null {
  const raw = (process.env.VITE_CLERK_PUBLISHABLE_KEY || process.env.CLERK_PUBLISHABLE_KEY || '').trim();
  const match = /^pk_(?:test|live)_(.+)$/.exec(raw);
  if (!match) return null;
  try {
    const decoded = Buffer.from(match[1], 'base64').toString('utf8').replace(/\$$/, '').trim();
    if (/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(decoded)) {
      return decoded;
    }
    return null;
  } catch {
    return null;
  }
}

export function isClerkConfigured(): boolean {
  return Boolean(getClerkFrontendDomain());
}

export function isClerkBackendSecretConfigured(): boolean {
  const secret = (process.env.CLERK_SECRET_KEY || '').trim();
  return /^sk_(test|live)_/.test(secret);
}

function base64UrlToBuffer(input: string): Buffer {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + pad, 'base64');
}

async function fetchJwksKeys(domain: string, forceRefresh = false): Promise<JwkKey[]> {
  const fresh =
    !forceRefresh &&
    jwksCache.domain === domain &&
    jwksCache.keys.length > 0 &&
    Date.now() - jwksCache.fetchedAt < JWKS_TTL_MS;
  if (fresh) return jwksCache.keys;

  const res = await fetch(`https://${domain}/.well-known/jwks.json`, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`Could not fetch Clerk JWKS (${res.status})`);
  }
  const data = (await res.json()) as { keys?: JwkKey[] };
  const keys = Array.isArray(data.keys) ? data.keys : [];
  jwksCache.domain = domain;
  jwksCache.keys = keys;
  jwksCache.fetchedAt = Date.now();
  return keys;
}

export async function verifyClerkJwt(token: string): Promise<{ userId: string; email?: string }> {
  const domain = getClerkFrontendDomain();
  if (!domain) {
    throw new Error('Clerk publishable key is not configured on the server.');
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed bearer token.');
  }

  const [headerB64, payloadB64, sigB64] = parts;
  const header = JSON.parse(base64UrlToBuffer(headerB64).toString('utf8')) as {
    alg?: string;
    kid?: string;
  };
  const payload = JSON.parse(base64UrlToBuffer(payloadB64).toString('utf8')) as {
    sub?: string;
    iss?: string;
    exp?: number;
    nbf?: number;
    email?: string;
  };

  if (header.alg !== 'RS256') {
    throw new Error('Unsupported JWT signing algorithm.');
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== 'number' || payload.exp < nowSec - 10) {
    throw new Error('Session token has expired.');
  }
  if (typeof payload.nbf === 'number' && payload.nbf > nowSec + 30) {
    throw new Error('Session token is not yet valid.');
  }
  if (!payload.sub || typeof payload.sub !== 'string') {
    throw new Error('Token is missing user subject.');
  }
  if (payload.iss && !payload.iss.includes(domain)) {
    throw new Error('Token issuer does not match this Clerk instance.');
  }

  let keys = await fetchJwksKeys(domain);
  let jwk = keys.find((k) => (header.kid ? k.kid === header.kid : k.kty === 'RSA'));
  if (!jwk && header.kid) {
    keys = await fetchJwksKeys(domain, true);
    jwk = keys.find((k) => k.kid === header.kid);
  }
  if (!jwk) {
    throw new Error('Signing key not found in Clerk JWKS.');
  }

  const publicKey = crypto.createPublicKey({
    key: {
      kty: jwk.kty,
      n: jwk.n,
      e: jwk.e,
    },
    format: 'jwk',
  });

  const signingInput = Buffer.from(`${headerB64}.${payloadB64}`, 'utf8');
  const signature = base64UrlToBuffer(sigB64);
  const valid = crypto.verify('RSA-SHA256', signingInput, publicKey, signature);
  if (!valid) {
    throw new Error('Invalid token signature.');
  }

  return {
    userId: payload.sub,
    email: typeof payload.email === 'string' ? payload.email : undefined,
  };
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      ok: false,
      error: 'Authentication required. Please sign in to continue.',
    });
    return;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    res.status(401).json({
      ok: false,
      error: 'Missing session token.',
    });
    return;
  }

  try {
    const verified = await verifyClerkJwt(token);
    req.authUserId = verified.userId;
    req.authEmail = verified.email;
    req.authMethod = 'clerk_jwt';
    next();
  } catch (err) {
    res.status(401).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Invalid or expired session token.',
    });
  }
}

export async function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) {
      try {
        const verified = await verifyClerkJwt(token);
        req.authUserId = verified.userId;
        req.authEmail = verified.email;
        req.authMethod = 'clerk_jwt';
      } catch {
        // leave unauthenticated
      }
    }
  }
  next();
}
