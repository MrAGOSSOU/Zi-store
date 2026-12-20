import { NextResponse } from 'next/server';
import { getDeliveryZonesFromDb } from '@/lib/db';

export async function GET() {
  try {
    const zones = await getDeliveryZonesFromDb();
    return NextResponse.json(
      {
        zones: zones.map((z) => ({
          id: z.id,
          label: z.label,
          city: z.city,
          estimatedFee: z.estimated_fee,
          note: z.note,
        })),
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Impossible de charger les zones de livraison.' },
      { status: 500 }
    );
  }
}
