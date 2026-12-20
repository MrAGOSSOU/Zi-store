'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    title: 'Choisissez votre kit',
    description:
      'Sélectionnez la gamme (Minceur, Ventre Plat ou Duo Nourrice) et la composition qui vous correspond.',
  },
  {
    number: '02',
    title: 'Remplissez le formulaire',
    description:
      'Indiquez vos coordonnées, votre ville, votre quartier et votre adresse précise de livraison.',
  },
  {
    number: '03',
    title: 'Confirmez votre commande',
    description:
      'Notre équipe vous contacte pour valider les détails, confirmer les frais définitifs et organiser la livraison.',
  },
];

export function HowToOrderSection() {
  return (
    <section className="py-24 sm:py-28 bg-sand/70 border-t border-beige/75">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="inline-flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-amber mb-3">
            <span className="w-5 h-px bg-amber/60" aria-hidden="true" />
            <span>Parcours d’achat</span>
            <span className="w-5 h-px bg-amber/60" aria-hidden="true" />
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-medium text-forest leading-[1.08]">
            Comment commander ?
          </h2>
          <p className="mt-3 text-sm sm:text-base text-forest/70">
            Trois étapes simples, sans paiement en ligne obligatoire.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-0 md:divide-x md:divide-beige">
          {STEPS.map((step) => (
            <div key={step.number} className="md:px-10 flex flex-col">
              <span className="font-serif italic text-4xl text-amber/85 leading-none mb-5">
                {step.number}
              </span>
              <h3 className="font-serif text-2xl font-medium text-forest">{step.title}</h3>
              <p className="mt-3 text-sm text-forest/75 leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 text-center">
          <Link
            href="/commander"
            className="inline-flex items-center gap-2.5 rounded-full bg-forest hover:bg-deep text-ivory px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] transition-colors shadow-botanical"
          >
            <span>Accéder au formulaire de commande</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
