import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { NextRequest, NextResponse } from 'next/server';
import type { UserPublic } from './types';

export const SESSION_COOKIE_NAME = 'atlas_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

// Persist fallback signing secret in .atlas-data/.session-secret so sessions survive dev server restarts
const globalForSecret = globalThis as typeof globalThis & { __atlasSessionSecret?: Buffer };
function getSigningKey(): Buffer {
  const envSecret = process.env.ATLAS_SESSION_SECRET;
  if (envSecret && envSecret.trim().length >= 16) {
    return crypto.createHash('sha256').update(envSecret.trim()).digest();
  }
  if (globalForSecret.__atlasSessionSecret) {
    return globalForSecret.__atlasSessionSecret;
  }
  try {
    const dataDir = path.resolve(process.cwd(), '.atlas-data');
    const secretFile = path.resolve(dataDir, '.session-secret');
    if (fs.existsSync(secretFile)) {
      const hex = fs.readFileSync(secretFile, 'utf8').trim();
      if (/^[0-9a-f]{64}$/i.test(hex)) {
        globalForSecret.__atlasSessionSecret = Buffer.from(hex, 'hex');
        return globalForSecret.__atlasSessionSecret;
      }
    }
    fs.mkdirSync(dataDir, { recursive: true });
    const generated = crypto.randomBytes(32);
    fs.writeFileSync(secretFile, generated.toString('hex'), { encoding: 'utf8', mode: 0o600 });
    globalForSecret.__atlasSessionSecret = generated;
    return generated;
  } catch {
    globalForSecret.__atlasSessionSecret = crypto.randomBytes(32);
    return globalForSecret.__atlasSessionSecret;
  }
}

export function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

export function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

const OWNER_EMAILS = new Set<string>([
  'a18286583@gmail.com',
  'thabtbdallhalshybs@gmail.com',
]);

export function isOwnerEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  const configured = (process.env.ATLAS_OWNER_EMAIL || '').trim().toLowerCase();
  if (configured && normalized === configured) return true;
  return OWNER_EMAILS.has(normalized);
}

export interface SessionPayload {
  uid: string;
  name: string;
  email: string;
  roleTitle: string;
  initials: string;
  isOwner: boolean;
  exp: number;
}

export function signSessionToken(user: UserPublic): string {
  const payload: SessionPayload = {
    uid: user.id,
    name: user.name,
    email: user.email,
    roleTitle: user.roleTitle,
    initials: user.initials,
    isOwner: Boolean(user.isOwner || isOwnerEmail(user.email)),
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningKey()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSigningKey())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!decoded.uid || typeof decoded.exp !== 'number' || decoded.exp < Date.now()) {
      return null;
    }
    return {
      ...decoded,
      isOwner: Boolean(decoded.isOwner || (typeof decoded.email === 'string' && isOwnerEmail(decoded.email))),
    };
  } catch {
    return null;
  }
}

export function getSessionFromRequest(req: NextRequest): SessionPayload | null {
  const authHeader = req.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const bearerToken = authHeader.slice(7).trim();
    const verified = verifySessionToken(bearerToken);
    if (verified) return verified;
  }
  const cookieToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(cookieToken);
}

export function isTrustedMutationRequest(req: NextRequest): boolean {
  // Requests carrying an explicit Bearer token or custom AJAX header are protected against CSRF
  const authHeader = req.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) return true;
  if (req.headers.get('x-requested-with') === 'TechAtlas') return true;

  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      return originHost === host;
    } catch {
      return false;
    }
  }
  return false;
}

export function attachSessionCookie(req: NextRequest, res: NextResponse, token: string): void {
  const proto = req.headers.get('x-forwarded-proto') || req.nextUrl.protocol.replace(':', '');
  const isHttps = proto === 'https';

  if (isHttps) {
    res.headers.append(
      'Set-Cookie',
      `${SESSION_COOKIE_NAME}=${token}; Path=/; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}; HttpOnly; Secure; SameSite=None; Partitioned`
    );
  } else {
    res.headers.append(
      'Set-Cookie',
      `${SESSION_COOKIE_NAME}=${token}; Path=/; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}; HttpOnly; SameSite=Lax`
    );
  }
}

export function clearSessionCookie(req: NextRequest, res: NextResponse): void {
  const proto = req.headers.get('x-forwarded-proto') || req.nextUrl.protocol.replace(':', '');
  const isHttps = proto === 'https';
  if (isHttps) {
    res.headers.append(
      'Set-Cookie',
      `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
    );
  } else {
    res.headers.append(
      'Set-Cookie',
      `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`
    );
  }
}
