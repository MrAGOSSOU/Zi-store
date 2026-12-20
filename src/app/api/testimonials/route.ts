import { NextResponse } from 'next/server';
import { listTestimonialsFromDb } from '@/lib/db';

export async function GET() {
  try {
    const testimonials = await listTestimonialsFromDb(true);
    return NextResponse.json({ testimonials }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: 'Impossible de charger les témoignages.' },
      { status: 500 }
    );
  }
}
