import { NextRequest, NextResponse } from 'next/server';
import {
  authenticateAdminCredentials,
  createAdminSession,
  setSessionCookie,
  verifyCsrfRequest,
} from '@/lib/auth';
import { checkRateLimit, getClientIdentifier } from '@/lib/rateLimit';
import { adminLoginSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  const clientId = getClientIdentifier(req);
  const limit = checkRateLimit(`admin-login:${clientId}`, 8, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Trop de tentatives de connexion. Réessayez plus tard.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } }
    );
  }

  if (!verifyCsrfRequest(req)) {
    return NextResponse.json({ error: 'Jeton de sécurité invalide.' }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
  }

  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Identifiants invalides.' }, { status: 400 });
  }

  const admin = await authenticateAdminCredentials(parsed.data.username, parsed.data.password);
  if (!admin) {
    return NextResponse.json({ error: 'Identifiant ou mot de passe incorrect.' }, { status: 401 });
  }

  const { token, expiresAt } = await createAdminSession(admin.id);
  const res = NextResponse.json(
    { admin: { username: admin.username, role: admin.role } },
    { status: 200 }
  );
  setSessionCookie(res, token, expiresAt);
  res.headers.set('Cache-Control', 'no-store');
  return res;
}
