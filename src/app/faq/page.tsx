import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { FaqSection } from '@/components/FaqSection';

export const metadata: Metadata = {
  title: 'Questions fréquentes (FAQ) | ZI STORE',
  description:
    'Toutes les réponses sur nos 7 kits ZI STORE, leur composition, la commande et le paiement à la livraison au Bénin.',
};

export default function FaqPage() {
  return (
    <>
      <Header solidByDefault />
      <main className="pt-20 bg-ivory min-h-screen">
        <FaqSection />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pb-20 text-center">
          <p className="text-sm text-forest/75 mb-4">
            Vous avez une autre question sur un kit ou votre zone de livraison ?
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/contact"
              className="rounded-full border border-mineral bg-surface px-6 py-3 text-sm font-semibold text-forest hover:bg-sagelight transition-colors"
            >
              Nous contacter
            </Link>
            <Link
              href="/commander"
              className="rounded-full bg-forest text-ivory px-6 py-3 text-sm font-semibold hover:bg-deep transition-colors"
            >
              Passer commande
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
