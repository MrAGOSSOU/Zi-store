import { NextResponse } from 'next/server';
import { generateCsrfToken, setCsrfCookie } from '@/lib/auth';

export async function GET() {
  const token = generateCsrfToken();
  const res = NextResponse.json({ csrfToken: token }, { status: 200 });
  setCsrfCookie(res, token);
  res.headers.set('Cache-Control', 'no-store');
  return res;
}
