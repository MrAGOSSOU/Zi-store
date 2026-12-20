import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ProductDetailView } from '@/components/ProductDetailView';
import { BRAND, formatPriceFCFA, getProductById, PRODUCTS } from '@/data/products';

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductById(slug);
  if (!product) {
    return { title: 'Produit introuvable | ZI STORE' };
  }
  return {
    title: `${product.name} (${product.productCount} produits) — ${formatPriceFCFA(product.price)} | ZI STORE`,
    description: `${product.shortDescription} Composition officielle et paiement à la livraison au Bénin.`,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductById(slug);
  if (!product) {
    notFound();
  }

  // Données structurées JSON-LD (issues exclusivement des données statiques vérifiées de products.ts)
  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    ...(product.image ? { image: product.image } : {}),
    brand: { '@type': 'Brand', name: BRAND.name },
    category: product.collectionLabel,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'XOF',
      price: product.price,
      availability: product.available
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Safe static catalog JSON-LD with '<' escaped to prevent script breakout
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productSchema).replace(/</g, '\\u003c'),
        }}
      />
      <Header solidByDefault />
      <ProductDetailView product={product} />
      <Footer />
    </>
  );
}
