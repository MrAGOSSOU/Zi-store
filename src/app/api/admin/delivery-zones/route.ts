import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdminFromRequest, verifyCsrfRequest } from '@/lib/auth';
import { getDeliveryZonesFromDb, updateDeliveryZoneInDb } from '@/lib/db';
import { checkRateLimit, getClientIdentifier } from '@/lib/rateLimit';
import { deliveryZoneUpdateSchema } from '@/lib/validation';

export async function GET(req: NextRequest) {
  const admin = await getAuthenticatedAdminFromRequest(req);
  if (!admin || admin.role !== 'admin') {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }
  const zones = await getDeliveryZonesFromDb();
  return NextResponse.json(
    { zones },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function PATCH(req: NextRequest) {
  const clientId = getClientIdentifier(req);
  const limit = checkRateLimit(`admin-zones:${clientId}`, 40, 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Trop de requêtes.' }, { status: 429 });
  }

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

  const parsed = deliveryZoneUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Tarif de livraison invalide.' }, { status: 400 });
  }

  const updated = await updateDeliveryZoneInDb(
    parsed.data.id,
    parsed.data.estimatedFee,
    parsed.data.note ?? null
  );

  if (!updated) {
    return NextResponse.json({ error: 'Zone introuvable.' }, { status: 404 });
  }

  const zones = await getDeliveryZonesFromDb();
  return NextResponse.json(
    { zones },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}
