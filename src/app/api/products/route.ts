import { NextResponse } from 'next/server';
import { COLLECTIONS, PRODUCTS } from '@/data/products';

export async function GET() {
  return NextResponse.json(
    {
      products: PRODUCTS,
      collections: COLLECTIONS,
    },
    { status: 200 }
  );
}
