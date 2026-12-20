import { NextResponse } from 'next/server';
import { listFaqsFromDb } from '@/lib/db';

export async function GET() {
  try {
    const faqs = await listFaqsFromDb();
    return NextResponse.json({ faqs }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: 'Impossible de charger les questions fréquentes.' },
      { status: 500 }
    );
  }
}
