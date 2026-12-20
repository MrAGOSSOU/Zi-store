'use client';

import React from 'react';
import {
  Banknote,
  ClipboardCheck,
  Headphones,
  MessageCircle,
  PhoneCall,
  Truck,
} from 'lucide-react';
import { BRAND } from '@/data/products';

const COMMITMENTS = [
  {
    icon: ClipboardCheck,
    title: 'Commande simple',
    description: 'Sélectionnez votre kit et renseignez vos coordonnées en quelques instants.',
  },
  {
    icon: Headphones,
    title: 'Accompagnement dédié',
    description: 'Notre équipe à Cotonou vous conseille avec attention selon votre objectif.',
  },
  {
    icon: PhoneCall,
    title: 'Confirmation avant envoi',
    description: 'Nous vérifions toujours votre adresse et le montant final avec vous.',
  },
  {
    icon: Banknote,
    title: 'Paiement à la livraison',
    description: 'Aucun paiement en ligne requis : vous réglez directement à la réception.',
  },
  {
    icon: Truck,
    title: 'Livraison organisée',
    description: 'Cotonou, Abomey-Calavi, Porto-Novo et autres villes du Bénin.',
  },
];

export function ReassuranceContactSection() {
  return (
    <section id="bienfaits" className="py-24 sm:py-28 bg-forest text-ivory">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-beige mb-3">
              <span className="w-6 h-px bg-beige/60" aria-hidden="true" />
              <span>La maison ZI STORE</span>
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-medium text-ivory leading-[1.08]">
              Commander en toute sérénité
            </h2>
          </div>
          <p className="text-sm text-ivory/75 max-w-md leading-relaxed">
            Des engagements opérationnels concrets, sans promesses exagérées, pour une expérience
            d’achat fluide et transparente.
          </p>
        </div>

        {/* 5 engagements opérationnels avec filets fins sauge */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 pt-2 border-t border-ivory/15">
          {COMMITMENTS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="pt-6 flex flex-col">
                <div className="w-10 h-10 rounded-full border border-beige/30 bg-deep/60 text-beige flex items-center justify-center mb-4">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="font-serif text-xl font-medium text-ivory leading-snug">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-ivory/72 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Bloc éditorial d'aide au choix sur WhatsApp */}
        <div className="rounded-[2rem] bg-surface text-forest border border-beige p-8 sm:p-11 shadow-botanical-lg flex flex-col lg:flex-row items-center justify-between gap-7">
          <div className="text-center lg:text-left max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brandrose">
              Conseil personnalisé · {BRAND.whatsappPrimary}
            </p>
            <h3 className="mt-2.5 font-serif text-3xl sm:text-4xl font-medium text-forest">
              Vous avez besoin d’aide pour choisir ?
            </h3>
            <p className="mt-3 text-sm sm:text-base text-forest/75 leading-relaxed">
              Notre équipe est disponible pour vous orienter vers le kit correspondant à vos
              attentes.
            </p>
          </div>

          <a
            href={`https://wa.me/${BRAND.whatsappWaMe}?text=${encodeURIComponent(
              'Bonjour ZI STORE, j’aimerais être orienté(e) pour choisir le kit qui correspond à mon objectif.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 rounded-full bg-forest hover:bg-brandrose text-ivory px-7 py-4 text-xs font-semibold uppercase tracking-[0.16em] transition-colors shadow-sm whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4" />
            <span>CONTACTER ZI STORE SUR WHATSAPP</span>
          </a>
        </div>
      </div>
    </section>
  );
}
