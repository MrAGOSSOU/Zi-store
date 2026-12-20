import { NextRequest, NextResponse } from 'next/server';
import {
  clearSessionCookie,
  getAuthenticatedAdminFromRequest,
  invalidateAllAdminSessions,
  verifyCsrfRequest,
} from '@/lib/auth';

export async function POST(req: NextRequest) {
  if (!verifyCsrfRequest(req)) {
    return NextResponse.json({ error: 'Jeton de sécurité invalide.' }, { status: 403 });
  }

  const admin = await getAuthenticatedAdminFromRequest(req);
  if (admin) {
    await invalidateAllAdminSessions(admin.id);
  }

  const res = NextResponse.json({ ok: true }, { status: 200 });
  clearSessionCookie(res);
  res.headers.set('Cache-Control', 'no-store');
  return res;
}
