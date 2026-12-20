import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdminFromRequest, verifyCsrfRequest } from '@/lib/auth';
import { deleteFaqInDb, listFaqsFromDb, upsertFaqInDb } from '@/lib/db';
import { faqPayloadSchema } from '@/lib/validation';

export async function GET(req: NextRequest) {
  const admin = await getAuthenticatedAdminFromRequest(req);
  if (!admin || admin.role !== 'admin') {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }
  const faqs = await listFaqsFromDb();
  return NextResponse.json({ faqs }, { status: 200, headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(req: NextRequest) {
  if (!verifyCsrfRequest(req)) {
    return NextResponse.json({ error: 'Jeton de sécurité invalide.' }, { status: 403 });
  }
  const admin = await getAuthenticatedAdminFromRequest(req);
  if (!admin || admin.role !== 'admin') {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
  }

  const parsed = faqPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Question ou réponse invalide.' }, { status: 400 });
  }

  const faqs = await upsertFaqInDb(parsed.data);
  return NextResponse.json({ faqs }, { status: 200, headers: { 'Cache-Control': 'no-store' } });
}

export async function DELETE(req: NextRequest) {
  if (!verifyCsrfRequest(req)) {
    return NextResponse.json({ error: 'Jeton de sécurité invalide.' }, { status: 403 });
  }
  const admin = await getAuthenticatedAdminFromRequest(req);
  if (!admin || admin.role !== 'admin') {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: 'ID invalide.' }, { status: 400 });
  }

  const faqs = await deleteFaqInDb(id);
  return NextResponse.json({ faqs }, { status: 200, headers: { 'Cache-Control': 'no-store' } });
}
