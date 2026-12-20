import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdminFromRequest, verifyCsrfRequest } from '@/lib/auth';
import { parseItemsJson, updateOrderInDb } from '@/lib/db';
import { checkRateLimit, getClientIdentifier } from '@/lib/rateLimit';
import { updateOrderSchema } from '@/lib/validation';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const clientId = getClientIdentifier(req);
  const limit = checkRateLimit(`admin-orders-patch:${clientId}`, 60, 60 * 1000);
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

  const { id } = await context.params;
  const orderId = Number(id);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    return NextResponse.json({ error: 'Identifiant de commande invalide.' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Format de requête invalide.' }, { status: 400 });
  }

  const parsed = updateOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Données de mise à jour invalides.', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const result = await updateOrderInDb({
      orderId,
      status: parsed.data.status,
      finalDeliveryFee: parsed.data.finalDeliveryFee,
      deliveryFeeReason: parsed.data.deliveryFeeReason,
      adminNotes: parsed.data.adminNotes,
      adminUsername: admin.username,
    });

    if (!result) {
      return NextResponse.json({ error: 'Commande introuvable.' }, { status: 404 });
    }

    return NextResponse.json(
      {
        order: {
          ...result.order,
          items: parseItemsJson(result.order.items_json),
          deliveryFeeHistory: result.deliveryFeeHistory,
          statusHistory: result.statusHistory,
        },
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return NextResponse.json(
      { error: 'Impossible de mettre à jour la commande.' },
      { status: 500 }
    );
  }
}
