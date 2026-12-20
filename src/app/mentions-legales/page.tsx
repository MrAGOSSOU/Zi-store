import React from 'react';
import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { BRAND } from '@/data/products';

export const metadata: Metadata = {
  title: 'Mentions légales | ZI STORE',
};

export default function MentionsLegalesPage() {
  return (
    <>
      <Header solidByDefault />
      <main className="pt-28 pb-20 bg-ivory min-h-screen">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-surface border border-mineral p-8 sm:p-10 shadow-botanical space-y-6">
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-forest">
              Mentions légales
            </h1>

            <section className="space-y-2 text-sm sm:text-base text-forest/80 leading-relaxed">
              <h2 className="font-serif text-xl font-semibold text-forest">Éditeur du site</h2>
              <p>
                Le présent site est la boutique e-commerce officielle de <strong>{BRAND.name}</strong>{' '}
                (« {BRAND.slogan} »).
              </p>
              <p>Adresse : {BRAND.address}.</p>
              <p>
                Contact téléphonique et WhatsApp : {BRAND.whatsappPrimary} (lignes complémentaires :{' '}
                {BRAND.whatsappSecondary.join(' / ')}).
              </p>
            </section>

            <section className="space-y-2 text-sm sm:text-base text-forest/80 leading-relaxed">
              <h2 className="font-serif text-xl font-semibold text-forest">
                Propriété intellectuelle
              </h2>
              <p>
                Le logo officiel, les photographies de produits, textes et visuels présents sur ce
                site sont la propriété exclusive de ZI STORE. Toute reproduction ou utilisation non
                autorisée est interdite.
              </p>
            </section>

            <section className="space-y-2 text-sm sm:text-base text-forest/80 leading-relaxed">
              <h2 className="font-serif text-xl font-semibold text-forest">
                Nature des produits
              </h2>
              <p>
                Les infusions, poudres et soins externes proposés par ZI STORE sont destinés à
                accompagner une routine quotidienne de bien-être. Ils ne constituent pas des
                médicaments et ne se substituent pas à un avis médical professionnel.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
