import React from 'react';
import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { BRAND } from '@/data/products';

export const metadata: Metadata = {
  title: 'Conditions générales | ZI STORE',
};

export default function ConditionsGeneralesPage() {
  return (
    <>
      <Header solidByDefault />
      <main className="pt-28 pb-20 bg-ivory min-h-screen">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-surface border border-mineral p-8 sm:p-10 shadow-botanical space-y-6">
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-forest">
              Conditions générales de commande
            </h1>

            <section className="space-y-2 text-sm sm:text-base text-forest/80 leading-relaxed">
              <h2 className="font-serif text-xl font-semibold text-forest">
                1. Tarifs et commande
              </h2>
              <p>
                Les prix des kits ZI STORE sont exprimés en Francs CFA (FCFA) et correspondent aux
                tarifs officiels affichés sur le catalogue. Aucune carte bancaire n’est requise en
                ligne : le règlement s’effectue à la livraison.
              </p>
            </section>

            <section className="space-y-2 text-sm sm:text-base text-forest/80 leading-relaxed">
              <h2 className="font-serif text-xl font-semibold text-forest">
                2. Frais de livraison estimatifs et validation finale
              </h2>
              <p>
                Les tarifs indicatifs de livraison au Bénin sont de 1 000 FCFA (Cotonou), 1 300 FCFA
                (Porto-Novo), 1 500 FCFA (Abomey-Calavi) et 2 000 FCFA (autres villes). Ces frais
                sont estimatifs : l’équipe {BRAND.name} vérifie l’adresse exacte et le quartier puis
                contacte systématiquement le client pour confirmer le montant définitif avant toute
                expédition.
              </p>
            </section>

            <section className="space-y-2 text-sm sm:text-base text-forest/80 leading-relaxed">
              <h2 className="font-serif text-xl font-semibold text-forest">
                3. Accompagnement client
              </h2>
              <p>
                Pour toute question relative à votre commande ou au suivi de livraison, notre équipe
                est joignable au {BRAND.whatsappPrimary} ou à {BRAND.address}.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
