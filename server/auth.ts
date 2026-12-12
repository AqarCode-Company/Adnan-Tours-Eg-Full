import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { db } from './db.ts';

// Keep signing secret in env or runtime-generated memory fallback (never hardcoded)
const SIGNING_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

export const ALL_PERMISSIONS = [
  'inquiries.read',
  'inquiries.update',
  'inquiries.assign',
  'inquiries.export',
  'bookings.read',
  'bookings.update',
  'customers.read',
  'customers.export',
  'hotels.create',
  'hotels.update',
  'hotels.delete',
  'trips.create',
  'trips.update',
  'trips.delete',
  'cars.manage',
  'offers.manage',
  'content.manage',
  'media.manage',
  'users.manage',
  'reports.read',
  'settings.manage',
  'audit.read',
] as const;

export type PermissionCode = (typeof ALL_PERMISSIONS)[number];

export const ROLE_PERMISSIONS: Record<string, readonly PermissionCode[]> = {
  'Super Admin': ALL_PERMISSIONS,
  Admin: ALL_PERMISSIONS.filter((p) => p !== 'users.manage'),
  Manager: [
    'inquiries.read',
    'inquiries.update',
    'inquiries.assign',
    'inquiries.export',
    'bookings.read',
    'bookings.update',
    'customers.read',
    'customers.export',
    'hotels.create',
    'hotels.update',
    'trips.create',
    'trips.update',
    'cars.manage',
    'offers.manage',
    'reports.read',
    'audit.read',
  ],
  'Sales Agent': ['inquiries.read', 'inquiries.update', 'bookings.read', 'bookings.update', 'customers.read'],
  'Content Editor': [
    'hotels.create',
    'hotels.update',
    'trips.create',
    'trips.update',
    'cars.manage',
    'offers.manage',
    'content.manage',
    'media.manage',
  ],
  'Customer Support': ['inquiries.read', 'inquiries.update', 'bookings.read', 'customers.read'],
};

export interface StaffUserSession {
  id: string;
  email: string;
  fullName: string;
  roles: string[];
  permissions: PermissionCode[];
}

interface TokenPayload {
  sub: string;
  email: string;
  role: string;
  exp: number;
}

export function signAccessToken(user: { id: string; email: string; role: string }): {
  accessToken: string;
  expiresAtUtc: string;
} {
  const expMs = Date.now() + 8 * 60 * 60 * 1000;
  const payload: TokenPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    exp: expMs,
  };
  const headerB64 = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(`${headerB64}.${payloadB64}`)
    .digest('base64url');

  return {
    accessToken: `${headerB64}.${payloadB64}.${sig}`,
    expiresAtUtc: new Date(expMs).toISOString(),
  };
}

export function verifyAccessToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, sigB64] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(`${headerB64}.${payloadB64}`)
    .digest();

  let providedSig: Buffer;
  try {
    providedSig = Buffer.from(sigB64, 'base64url');
  } catch {
    return null;
  }

  if (providedSig.length !== expectedSig.length || !crypto.timingSafeEqual(providedSig, expectedSig)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed.sub || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export interface AuthedRequest extends Request {
  staffUser?: StaffUserSession;
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization ?? '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ title: 'Unauthorized', status: 401, detail: 'Missing bearer access token.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const decoded = verifyAccessToken(token);
  if (!decoded) {
    res.status(401).json({ title: 'Unauthorized', status: 401, detail: 'Invalid or expired access token.' });
    return;
  }

  const row = db
    .prepare('SELECT id, email, full_name, role, is_active FROM staff_users WHERE id = ?')
    .get(decoded.sub) as
    | { id: string; email: string; full_name: string; role: string; is_active: number }
    | undefined;

  if (!row || row.is_active !== 1) {
    res.status(401).json({ title: 'Unauthorized', status: 401, detail: 'Account disabled or not found.' });
    return;
  }

  const permissions = [...(ROLE_PERMISSIONS[row.role] ?? [])];
  req.staffUser = {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    roles: [row.role],
    permissions,
  };
  next();
}

export function requirePermission(permission: PermissionCode) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    if (!req.staffUser) {
      res.status(401).json({ title: 'Unauthorized', status: 401 });
      return;
    }
    if (!req.staffUser.permissions.includes(permission)) {
      res.status(403).json({
        title: 'Forbidden',
        status: 403,
        detail: `Missing required permission: ${permission}`,
      });
      return;
    }
    next();
  };
}
