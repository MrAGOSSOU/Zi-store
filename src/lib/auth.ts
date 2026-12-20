import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import {
  deleteAdminSessionsByAdminId,
  findActiveAdminBySessionHash,
  findAdminUserByUsername,
  insertAdminSessionInDb,
  verifyPassword,
} from '@/lib/db';

const IS_PROD = process.env.NODE_ENV === 'production';
export const SESSION_COOKIE_NAME = IS_PROD ? '__Host-zi_admin_session' : 'zi_admin_session';
export const CSRF_COOKIE_NAME = IS_PROD ? '__Host-zi_csrf' : 'zi_csrf';
const SESSION_TTL_HOURS = 8;

export interface AuthenticatedAdmin {
  id: number;
  username: string;
  role: string;
}

function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function generateCsrfToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function setCsrfCookie(res: NextResponse, token: string): void {
  res.cookies.set(CSRF_COOKIE_NAME, token, {
    httpOnly: false, // Requis pour le pattern Double Submit Cookie (lu par le client puis renvoyé dans X-CSRF-Token)
    secure: IS_PROD,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 8,
  });
}

export function verifyCsrfRequest(req: NextRequest): boolean {
  const cookieToken = req.cookies.get(CSRF_COOKIE_NAME)?.value;
  const headerToken = req.headers.get('x-csrf-token');
  if (!cookieToken || !headerToken) return false;
  const a = Buffer.from(cookieToken);
  const b = Buffer.from(headerToken);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function authenticateAdminCredentials(
  username: string,
  password: string
): Promise<AuthenticatedAdmin | null> {
  const row = await findAdminUserByUsername(username.trim());

  if (!row) {
    // Timing mitigation: perform dummy scrypt check even if user not found
    crypto.scryptSync(password, 'dummy-salt-mitigation', 64);
    return null;
  }

  if (!verifyPassword(password, row.password_hash)) {
    return null;
  }

  return { id: row.id, username: row.username, role: row.role };
}

export async function createAdminSession(
  adminId: number
): Promise<{ token: string; expiresAt: Date }> {
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = sha256(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_HOURS * 60 * 60 * 1000);

  await insertAdminSessionInDb(tokenHash, adminId, expiresAt);

  return { token, expiresAt };
}

export function setSessionCookie(res: NextResponse, token: string, expiresAt: Date): void {
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

export async function invalidateAllAdminSessions(adminId: number): Promise<void> {
  await deleteAdminSessionsByAdminId(adminId);
}

export async function getAdminFromToken(
  token: string | undefined
): Promise<AuthenticatedAdmin | null> {
  if (!token || token.length < 32) return null;
  const tokenHash = sha256(token);
  return findActiveAdminBySessionHash(tokenHash);
}

export async function getAuthenticatedAdminFromRequest(
  req: NextRequest
): Promise<AuthenticatedAdmin | null> {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  return getAdminFromToken(token);
}

export async function getAuthenticatedAdminFromServerCookies(): Promise<AuthenticatedAdmin | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return getAdminFromToken(token);
}
