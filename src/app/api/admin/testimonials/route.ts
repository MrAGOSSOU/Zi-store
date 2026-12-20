import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdminFromRequest, verifyCsrfRequest } from '@/lib/auth';
import {
  createTestimonialInDb,
  deleteTestimonialInDb,
  listTestimonialsFromDb,
} from '@/lib/db';
import { testimonialPayloadSchema } from '@/lib/validation';

export async function GET(req: NextRequest) {
  const admin = await getAuthenticatedAdminFromRequest(req);
  if (!admin || admin.role !== 'admin') {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }
  const testimonials = await listTestimonialsFromDb(false);
  return NextResponse.json(
    { testimonials },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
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

  const parsed = testimonialPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Données du témoignage invalides.' }, { status: 400 });
  }

  const testimonials = await createTestimonialInDb({
    customerName: parsed.data.customerName,
    city: parsed.data.city || null,
    rating: parsed.data.rating ?? 5,
    quote: parsed.data.quote,
    verified: Boolean(parsed.data.verified),
  });

  return NextResponse.json(
    { testimonials },
    { status: 201, headers: { 'Cache-Control': 'no-store' } }
  );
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

  const testimonials = await deleteTestimonialInDb(id);
  return NextResponse.json(
    { testimonials },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}
