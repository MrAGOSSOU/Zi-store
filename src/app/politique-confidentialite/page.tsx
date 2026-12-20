import React from 'react';
import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { BRAND } from '@/data/products';

export const metadata: Metadata = {
  title: 'Politique de confidentialité | ZI STORE',
};

export default function PolitiqueConfidentialitePage() {
  return (
    <>
      <Header solidByDefault />
      <main className="pt-28 pb-20 bg-ivory min-h-screen">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-surface border border-mineral p-8 sm:p-10 shadow-botanical space-y-6">
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-forest">
              Politique de confidentialité
            </h1>

            <section className="space-y-2 text-sm sm:text-base text-forest/80 leading-relaxed">
              <h2 className="font-serif text-xl font-semibold text-forest">Données collectées</h2>
              <p>
                Lors d’une commande sur la boutique officielle {BRAND.name}, nous recueillons
                uniquement les informations nécessaires au traitement et à la livraison : nom et
                prénom, numéro de téléphone, numéro WhatsApp, pays, ville, quartier et adresse
                précise.
              </p>
            </section>

            <section className="space-y-2 text-sm sm:text-base text-forest/80 leading-relaxed">
              <h2 className="font-serif text-xl font-semibold text-forest">
                Finalité et confidentialité
              </h2>
              <p>
                Vos coordonnées sont utilisées exclusivement par l’équipe ZI STORE pour confirmer
                votre commande, valider les frais de livraison selon votre quartier et assurer
                l’acheminement de votre colis. Aucune information client n’est exposée publiquement
                ni revendue à des tiers.
              </p>
            </section>

            <section className="space-y-2 text-sm sm:text-base text-forest/80 leading-relaxed">
              <h2 className="font-serif text-xl font-semibold text-forest">Vos droits</h2>
              <p>
                Vous pouvez demander l’accès, la rectification ou la suppression de vos données en
                contactant notre équipe sur WhatsApp au {BRAND.whatsappPrimary}.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
