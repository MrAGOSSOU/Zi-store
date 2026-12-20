import React from 'react';
import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { OrderPageForm } from '@/components/OrderPageForm';

export const metadata: Metadata = {
  title: 'Commander votre kit — Paiement à la livraison | ZI STORE',
  description:
    'Passez commande en ligne de votre kit ZI STORE avec paiement à la livraison au Bénin.',
};

export default async function CommanderPage({
  searchParams,
}: {
  searchParams: Promise<{ kit?: string }>;
}) {
  const { kit } = await searchParams;

  return (
    <>
      <Header solidByDefault />
      <main className="pt-28 pb-20 bg-ivory min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-flex items-center rounded-full bg-sagelight px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-forest mb-4">
              Paiement à la livraison · Bénin
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-forest">
              Formulaire de commande
            </h1>
            <p className="mt-3 text-base text-forest/75">
              Vérifiez votre kit, renseignez votre adresse et validez. Notre équipe vous contactera
              pour confirmer les frais définitifs et la livraison.
            </p>
          </div>

          <OrderPageForm initialKitSlug={kit} />
        </div>
      </main>
      <Footer />
    </>
  );
}
