import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdminFromRequest } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const admin = await getAuthenticatedAdminFromRequest(req);
  if (!admin) {
    return NextResponse.json(
      { authenticated: false },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    );
  }
  return NextResponse.json(
    { authenticated: true, admin: { username: admin.username, role: admin.role } },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}
