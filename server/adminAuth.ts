import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

export const ADMIN_COOKIE_NAME = 'sf_admin_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours
const RATE_LIMIT_WINDOW_MS = 1000 * 60 * 15; // 15 minutes
const MAX_FAILED_ATTEMPTS = 5;

const revokedJtis = new Set<string>();
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

export interface AdminSessionPayload {
  sub: string;
  email: string;
  role: 'owner_admin';
  jti: string;
  iat: number;
  exp: number;
}

export interface AdminRequest extends Request {
  adminSession?: AdminSessionPayload;
}

function getConfiguredAdmin() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = (process.env.ADMIN_PASSWORD || '').trim();
  const passwordHash = (process.env.ADMIN_PASSWORD_HASH || '').trim();
  const configured = Boolean(email && (password || passwordHash));
  return { email, password, passwordHash, configured };
}

function getSigningSecret(): string {
  const explicit = (process.env.ADMIN_SESSION_SECRET || '').trim();
  if (explicit.length >= 16) return explicit;
  const fallbackSeed = [
    process.env.ADMIN_EMAIL || '',
    process.env.ADMIN_PASSWORD || '',
    process.env.ADMIN_PASSWORD_HASH || '',
    process.env.CLERK_SECRET_KEY || '',
    'sunflora-private-admin-session-v1',
  ].join('|');
  return crypto.createHash('sha256').update(fallbackSeed).digest('hex');
}

export function isAdminAuthConfigured(): boolean {
  return getConfiguredAdmin().configured;
}

function timingSafeShaEqual(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function verifyPassword(inputPassword: string, plainSecret: string, scryptHash: string): boolean {
  if (scryptHash && scryptHash.includes(':')) {
    const [salt, storedHex] = scryptHash.split(':');
    if (salt && storedHex) {
      const derived = crypto.scryptSync(inputPassword, salt, storedHex.length / 2);
      const expected = Buffer.from(storedHex, 'hex');
      if (derived.length === expected.length) {
        return crypto.timingSafeEqual(derived, expected);
      }
    }
    return false;
  }
  if (!plainSecret) return false;
  return timingSafeShaEqual(inputPassword, plainSecret);
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function base64UrlDecode(input: string): Buffer {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + pad, 'base64');
}

function signToken(payload: AdminSessionPayload): string {
  const body = base64UrlEncode(JSON.stringify(payload));
  const sig = base64UrlEncode(
    crypto.createHmac('sha256', getSigningSecret()).update(body).digest()
  );
  return `${body}.${sig}`;
}

function verifyToken(token: string): AdminSessionPayload | null {
  if (!token || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', getSigningSecret()).update(body).digest()
  );
  if (!timingSafeShaEqual(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(base64UrlDecode(body).toString('utf8')) as AdminSessionPayload;
    if (parsed.role !== 'owner_admin' || !parsed.email || !parsed.jti) return null;
    if (typeof parsed.exp !== 'number' || parsed.exp <= Date.now()) return null;
    if (revokedJtis.has(parsed.jti)) return null;
    const cfg = getConfiguredAdmin();
    if (!cfg.configured || !timingSafeShaEqual(parsed.email.toLowerCase(), cfg.email)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

/**
 * Extracts ONLY the private admin session token (cookie or X-Admin-Token header).
 * Intentionally ignores Clerk's Authorization Bearer header so customer logins
 * can NEVER grant access to the admin panel.
 */
export function extractAdminToken(req: Request): string | null {
  const headerToken = req.headers['x-admin-token'];
  if (typeof headerToken === 'string' && headerToken.trim()) {
    return headerToken.trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[ADMIN_COOKIE_NAME] || null;
}

export function getAdminSession(req: Request): AdminSessionPayload | null {
  const token = extractAdminToken(req);
  if (!token) return null;
  return verifyToken(token);
}

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

export function checkRateLimit(req: Request): { blocked: boolean; retryMinutes: number } {
  const ip = getClientIp(req);
  const entry = failedAttempts.get(ip);
  if (!entry) return { blocked: false, retryMinutes: 0 };
  if (entry.resetAt <= Date.now()) {
    failedAttempts.delete(ip);
    return { blocked: false, retryMinutes: 0 };
  }
  if (entry.count >= MAX_FAILED_ATTEMPTS) {
    return {
      blocked: true,
      retryMinutes: Math.max(1, Math.ceil((entry.resetAt - Date.now()) / 60000)),
    };
  }
  return { blocked: false, retryMinutes: 0 };
}

function registerFailedAttempt(req: Request): number {
  const ip = getClientIp(req);
  const now = Date.now();
  const prev = failedAttempts.get(ip);
  if (!prev || prev.resetAt <= now) {
    failedAttempts.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return MAX_FAILED_ATTEMPTS - 1;
  }
  const nextCount = prev.count + 1;
  failedAttempts.set(ip, { count: nextCount, resetAt: prev.resetAt });
  return Math.max(0, MAX_FAILED_ATTEMPTS - nextCount);
}

function clearFailedAttempts(req: Request): void {
  failedAttempts.delete(getClientIp(req));
}

function setAdminCookie(res: Response, token: string): void {
  const maxAgeSec = Math.floor(SESSION_TTL_MS / 1000);
  const secureFlag = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAgeSec}${secureFlag}`
  );
}

export function clearAdminCookie(res: Response): void {
  const secureFlag = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${ADMIN_COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secureFlag}`
  );
}

export function handleAdminLogin(req: Request, res: Response): void {
  const cfg = getConfiguredAdmin();
  if (!cfg.configured) {
    res.status(503).json({
      ok: false,
      code: 'ADMIN_NOT_CONFIGURED',
      error:
        'Private Admin credentials are not configured yet. Add ADMIN_EMAIL and ADMIN_PASSWORD to your .env file and restart the server.',
    });
    return;
  }

  const limit = checkRateLimit(req);
  if (limit.blocked) {
    res.status(429).json({
      ok: false,
      error: `Too many failed attempts. Please wait ${limit.retryMinutes} minute(s) before trying again.`,
    });
    return;
  }

  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!email || !password) {
    res.status(400).json({ ok: false, error: 'Enter both admin email and password.' });
    return;
  }

  const emailMatches = timingSafeShaEqual(email, cfg.email);
  const passMatches = verifyPassword(password, cfg.password, cfg.passwordHash);

  if (!emailMatches || !passMatches) {
    const remaining = registerFailedAttempt(req);
    res.status(401).json({
      ok: false,
      error:
        remaining > 0
          ? `Invalid admin email or password. (${remaining} attempt${remaining === 1 ? '' : 's'} remaining)`
          : 'Invalid credentials. Login temporarily locked for 15 minutes.',
    });
    return;
  }

  clearFailedAttempts(req);
  const now = Date.now();
  const session: AdminSessionPayload = {
    sub: 'sunflora-owner-admin',
    email: cfg.email,
    role: 'owner_admin',
    jti: crypto.randomBytes(16).toString('hex'),
    iat: now,
    exp: now + SESSION_TTL_MS,
  };
  const token = signToken(session);
  setAdminCookie(res, token);

  res.json({
    ok: true,
    admin: {
      email: session.email,
      role: session.role,
      expiresAt: new Date(session.exp).toISOString(),
    },
  });
}

export function handleAdminLogout(req: Request, res: Response): void {
  const session = getAdminSession(req);
  if (session?.jti) {
    revokedJtis.add(session.jti);
  }
  clearAdminCookie(res);
  res.json({ ok: true });
}

export function handleAdminMe(req: Request, res: Response): void {
  const configured = isAdminAuthConfigured();
  const session = getAdminSession(req);
  if (!session) {
    res.json({
      ok: true,
      configured,
      authenticated: false,
      admin: null,
    });
    return;
  }
  res.json({
    ok: true,
    configured,
    authenticated: true,
    admin: {
      email: session.email,
      role: session.role,
      expiresAt: new Date(session.exp).toISOString(),
    },
  });
}

export function requirePrivateAdmin(
  req: AdminRequest,
  res: Response,
  next: NextFunction
): void {
  if (!isAdminAuthConfigured()) {
    res.status(503).json({
      ok: false,
      code: 'ADMIN_NOT_CONFIGURED',
      error: 'Private Admin credentials are not configured in .env.',
    });
    return;
  }
  const session = getAdminSession(req);
  if (!session) {
    res.status(401).json({
      ok: false,
      code: 'ADMIN_AUTH_REQUIRED',
      error: 'Private admin authentication required. Customer login cannot access this area.',
    });
    return;
  }
  req.adminSession = session;
  next();
}
