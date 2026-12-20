'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ClipboardCheck, Headphones, Leaf, Truck } from 'lucide-react';

const COMMITMENTS = [
  {
    icon: Leaf,
    title: 'Sélection de produits',
    description:
      'Des coffrets réunissant infusions végétales, poudre détox et soins externes choisis avec soin pour accompagner votre quotidien.',
  },
  {
    icon: Headphones,
    title: 'Accompagnement client',
    description:
      'Notre équipe reste disponible par téléphone et WhatsApp pour vous orienter vers le kit adapté à votre routine et répondre à vos questions.',
  },
  {
    icon: ClipboardCheck,
    title: 'Commande simple',
    description:
      'Commandez en quelques clics sans carte bancaire : vous renseignez votre adresse et vous réglez directement à la livraison.',
  },
  {
    icon: Truck,
    title: 'Livraison organisée',
    description:
      'Livraison structurée à Cotonou, Abomey-Calavi, Porto-Novo et vers les autres villes du Bénin, avec confirmation préalable des frais.',
  },
];

export function CommitmentsSection() {
  return (
    <section id="bienfaits" className="py-20 sm:py-24 bg-forest text-white relative overflow-hidden">
      {/* Accent botanique subtil */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-natural/25 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-sage/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-flex items-center gap-2 rounded-full border border-sage/35 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-lightgreen mb-4">
            Nos engagements
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-white leading-tight">
            Une expérience sereine, de la sélection jusqu’à votre porte
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
          {COMMITMENTS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="rounded-3xl border border-sage/25 bg-deep/55 backdrop-blur-sm p-7 hover:border-lightgreen/50 transition-all"
              >
                <div className="w-12 h-12 rounded-2xl bg-natural/30 border border-sage/35 flex items-center justify-center text-lightgreen mb-5">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-white">{item.title}</h3>
                <p className="mt-3 text-sm text-offwhite/80 leading-relaxed">{item.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
