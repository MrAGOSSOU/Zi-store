import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CollectionPageView } from '@/components/CollectionPageView';
import {
  COLLECTIONS,
  getCollectionBySlug,
  getProductsByCollection,
} from '@/data/products';

export function generateStaticParams() {
  return COLLECTIONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const collection = getCollectionBySlug(slug);
  if (!collection) {
    return { title: 'Collection introuvable | ZI STORE' };
  }
  return {
    title: `${collection.title} — Kits officiels | ZI STORE`,
    description: collection.bannerIntro,
  };
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const collection = getCollectionBySlug(slug);
  if (!collection) {
    notFound();
  }

  const kits = getProductsByCollection(collection.slug);

  return (
    <>
      <Header solidByDefault />
      <CollectionPageView collection={collection} kits={kits} />
      <Footer />
    </>
  );
}
