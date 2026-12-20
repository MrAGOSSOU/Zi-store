import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createOrderInDb, getEstimatedDeliveryFeeFromDb } from '@/lib/db';
import { getProductById } from '@/data/products';
import { createOrderSchema } from '@/lib/validation';
import { checkRateLimit, getClientIdentifier } from '@/lib/rateLimit';

export async function POST(req: NextRequest) {
  const clientId = getClientIdentifier(req);
  const limit = checkRateLimit(`order:${clientId}`, 12, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Trop de demandes envoyées. Veuillez réessayer dans quelques instants.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Format de requête invalide.' }, { status: 400 });
  }

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Veuillez vérifier les informations saisies.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // Résolution et calcul des prix côté serveur uniquement (source centrale PRODUCTS)
  const resolvedItems: Array<{
    productId: string;
    name: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }> = [];

  for (const item of data.items) {
    const product = getProductById(item.productId);
    if (!product || !product.available) {
      return NextResponse.json(
        { error: 'Un produit sélectionné est indisponible ou introuvable.' },
        { status: 400 }
      );
    }
    resolvedItems.push({
      productId: product.id,
      name: product.name,
      unitPrice: product.price,
      quantity: item.quantity,
      lineTotal: product.price * item.quantity,
    });
  }

  const subtotal = resolvedItems.reduce((sum, i) => sum + i.lineTotal, 0);
  const totalQuantity = resolvedItems.reduce((sum, i) => sum + i.quantity, 0);
  const primaryItem = resolvedItems[0];
  const randomSuffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const orderNumber = `ZS-${datePart}-${randomSuffix}`;

  try {
    const estimatedDeliveryFee = await getEstimatedDeliveryFeeFromDb(data.city);
    const estimatedTotal = subtotal + estimatedDeliveryFee;

    await createOrderInDb({
      orderNumber,
      customerName: data.customerName,
      phone: data.phone,
      whatsapp: data.whatsapp,
      country: data.country,
      city: data.city,
      neighborhood: data.neighborhood,
      address: data.address,
      items: resolvedItems,
      primaryProductId: primaryItem.productId,
      primaryProductName:
        resolvedItems.length > 1
          ? `${primaryItem.name} (+${resolvedItems.length - 1})`
          : primaryItem.name,
      unitPrice: primaryItem.unitPrice,
      quantity: totalQuantity,
      subtotal,
      estimatedDeliveryFee,
      estimatedTotal,
    });

    return NextResponse.json(
      {
        order: {
          orderNumber,
          items: resolvedItems,
          subtotal,
          estimatedDeliveryFee,
          estimatedTotal,
          status: 'Nouvelle commande',
          city: data.city,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de l’enregistrement de votre commande.' },
      { status: 500 }
    );
  }
}
