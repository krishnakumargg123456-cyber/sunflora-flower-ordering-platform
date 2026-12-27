import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { getStorageStatus } from './db.js';

export const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');

const ALLOWED_IMAGE_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

export interface IntegrationStatusSummary {
  database: { mode: string; dbName: string; atlasConfigured: boolean };
  razorpay: { mode: 'live' | 'test' | 'unconfigured'; configured: boolean };
  razorpayWebhook: { configured: boolean };
  cloudinary: { configured: boolean; mode: 'cloudinary' | 'local-uploads' };
  email: { configured: boolean; provider: 'resend' | 'in-app-only' };
  clerkWebhook: { configured: boolean; mode: 'svix-verified' | 'manual-sync' };
}

export function getCloudinaryConfig() {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();
  const configured = Boolean(cloudName && apiKey && apiSecret);
  return { cloudName, apiKey, apiSecret, configured };
}

export function getIntegrationsStatus(razorpayMode: 'live' | 'test' | 'unconfigured', razorpayWebhookSet: boolean): IntegrationStatusSummary {
  const storage = getStorageStatus();
  const cloud = getCloudinaryConfig();
  const resendSet = Boolean((process.env.RESEND_API_KEY || '').trim());
  const clerkWebhookSet = Boolean((process.env.CLERK_WEBHOOK_SECRET || '').trim());

  return {
    database: {
      mode: storage.mode,
      dbName: storage.dbName,
      atlasConfigured: Boolean((process.env.MONGODB_URI || '').trim()),
    },
    razorpay: {
      mode: razorpayMode,
      configured: razorpayMode !== 'unconfigured',
    },
    razorpayWebhook: {
      configured: razorpayWebhookSet,
    },
    cloudinary: {
      configured: cloud.configured,
      mode: cloud.configured ? 'cloudinary' : 'local-uploads',
    },
    email: {
      configured: resendSet,
      provider: resendSet ? 'resend' : 'in-app-only',
    },
    clerkWebhook: {
      configured: clerkWebhookSet,
      mode: clerkWebhookSet ? 'svix-verified' : 'manual-sync',
    },
  };
}

export async function uploadImageAsset(input: {
  dataUrl: string;
  filename?: string;
  folder?: string;
}): Promise<{ ok: true; url: string; provider: 'cloudinary' | 'local'; fileId: string } | { ok: false; error: string }> {
  const match = String(input.dataUrl || '').match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!match) {
    return { ok: false, error: 'Please select a valid image file (JPG, PNG, WebP, GIF, or AVIF).' };
  }
  const mime = match[1].toLowerCase();
  const ext = ALLOWED_IMAGE_MIME[mime];
  if (!ext) {
    return { ok: false, error: `Unsupported image type "${mime}". Allowed: JPG, PNG, WebP, GIF, AVIF.` };
  }

  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0) {
    return { ok: false, error: 'Uploaded image file is empty.' };
  }
  if (buffer.length > 5 * 1024 * 1024) {
    return { ok: false, error: 'Image must be 5 MB or smaller.' };
  }

  const safeFolder = String(input.folder || 'sunflora')
    .toLowerCase()
    .replace(/[^a-z0-9/_-]/g, '')
    .slice(0, 40) || 'sunflora';

  const baseName = String(input.filename || 'bloom')
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36) || 'bloom';

  const fileId = `${baseName}-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;

  // Use Cloudinary signed REST upload when all 3 credentials are present
  const cloud = getCloudinaryConfig();
  if (cloud.configured) {
    try {
      const timestamp = Math.floor(Date.now() / 1000);
      const paramsToSign = `folder=${safeFolder}&public_id=${fileId}&timestamp=${timestamp}${cloud.apiSecret}`;
      const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

      const form = new FormData();
      form.append('file', `data:${mime};base64,${match[2]}`);
      form.append('api_key', cloud.apiKey);
      form.append('timestamp', String(timestamp));
      form.append('folder', safeFolder);
      form.append('public_id', fileId);
      form.append('signature', signature);

      const resp = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud.cloudName)}/image/upload`, {
        method: 'POST',
        body: form,
      });
      const json = (await resp.json()) as { secure_url?: string; public_id?: string; error?: { message?: string } };
      if (!resp.ok || !json.secure_url) {
        return { ok: false, error: json.error?.message || 'Cloudinary upload rejected.' };
      }
      return { ok: true, url: json.secure_url, provider: 'cloudinary', fileId: json.public_id || fileId };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Cloudinary upload failed.' };
    }
  }

  // Fallback: persist cleanly inside public/uploads/ so local dev & production both serve it at /uploads/<file>
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  const storedName = `${fileId}.${ext}`;
  const destPath = path.join(UPLOADS_DIR, storedName);
  if (!destPath.startsWith(UPLOADS_DIR)) {
    return { ok: false, error: 'Invalid upload destination path.' };
  }
  fs.writeFileSync(destPath, buffer);
  return { ok: true, url: `/uploads/${storedName}`, provider: 'local', fileId: storedName };
}

export async function sendStudioEmail(payload: {
  to: string;
  subject: string;
  text: string;
  html?: string;
}): Promise<{ sent: boolean; provider: 'resend' | 'in-app-only'; error?: string }> {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const recipient = String(payload.to || '').trim();
  if (!apiKey || !recipient || !recipient.includes('@')) {
    return { sent: false, provider: 'in-app-only' };
  }
  const from = (process.env.RESEND_FROM_EMAIL || 'SUNFLORA Mathura <onboarding@resend.dev>').trim();
  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [recipient],
        subject: payload.subject,
        text: payload.text,
        ...(payload.html ? { html: payload.html } : {}),
      }),
    });
    if (!resp.ok) {
      const errText = await resp.text();
      return { sent: false, provider: 'resend', error: errText.slice(0, 180) };
    }
    return { sent: true, provider: 'resend' };
  } catch (err) {
    return { sent: false, provider: 'resend', error: err instanceof Error ? err.message : 'Email dispatch failed.' };
  }
}

export function verifySvixWebhook(
  rawBody: string,
  headers: { id?: string; timestamp?: string; signature?: string },
  secret: string
): boolean {
  const msgId = headers.id || '';
  const ts = headers.timestamp || '';
  const sigHeader = headers.signature || '';
  if (!msgId || !ts || !sigHeader || !secret) return false;

  const tsNum = Number(ts);
  if (!Number.isFinite(tsNum) || Math.abs(Math.floor(Date.now() / 1000) - tsNum) > 300) {
    return false;
  }

  const secretKey = secret.startsWith('whsec_') ? secret.slice(6) : secret;
  let keyBytes: Buffer;
  try {
    keyBytes = Buffer.from(secretKey, 'base64');
  } catch {
    return false;
  }
  const signedContent = `${msgId}.${ts}.${rawBody}`;
  const expected = crypto.createHmac('sha256', keyBytes).update(signedContent, 'utf8').digest('base64');
  const expectedBuf = Buffer.from(expected, 'utf8');

  const candidates = sigHeader
    .split(' ')
    .map((part) => part.trim())
    .filter((part) => part.startsWith('v1,'))
    .map((part) => part.slice(3));

  for (const sig of candidates) {
    const sigBuf = Buffer.from(sig, 'utf8');
    if (sigBuf.length === expectedBuf.length && crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return true;
    }
  }
  return false;
}

export function toCsvCell(val: unknown): string {
  const s = String(val ?? '');
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function parseCsv(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  const clean = input.replace(/^\uFEFF/, '');
  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"' && clean[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && clean[i + 1] === '\n') i += 1;
      row.push(cell);
      cell = '';
      if (row.some((c) => c.trim().length > 0)) rows.push(row);
      row = [];
    } else {
      cell += ch;
    }
  }
  row.push(cell);
  if (row.some((c) => c.trim().length > 0)) rows.push(row);
  return rows;
}
