'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Banknote,
  ClipboardCheck,
  Headphones,
  Layers,
  Package,
  Truck,
} from 'lucide-react';

const REASONS = [
  {
    icon: Package,
    title: 'Des kits composés de plusieurs produits',
    description:
      'Chaque formule réunit plusieurs soins complémentaires dans un même coffret prêt à intégrer à votre routine.',
  },
  {
    icon: Layers,
    title: 'Plusieurs formules adaptées à différents budgets',
    description:
      'Sept kits répartis en trois collections, accessibles de 4 500 FCFA à 18 500 FCFA selon vos besoins.',
  },
  {
    icon: ClipboardCheck,
    title: 'Une commande simple',
    description:
      'Choisissez votre kit, renseignez vos coordonnées en moins d’une minute et validez sans créer de compte.',
  },
  {
    icon: Headphones,
    title: 'Un accompagnement client',
    description:
      'Notre équipe à Cotonou vous conseille par appel ou WhatsApp avant et après votre commande.',
  },
  {
    icon: Truck,
    title: 'Une livraison organisée',
    description:
      'Livraison structurée à Cotonou, Abomey-Calavi, Porto-Novo et expédition vers les autres villes du Bénin.',
  },
  {
    icon: Banknote,
    title: 'Paiement à la livraison',
    description:
      'Aucun paiement en ligne obligatoire : vous réglez directement à la réception après confirmation.',
  },
];

export function WhyChooseSection() {
  return (
    <section
      id="bienfaits"
      className="py-20 sm:py-24 bg-mineral text-forest border-t border-forest/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-flex items-center gap-2 rounded-full bg-sagelight px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-forest mb-4">
            Nos engagements réels
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest leading-tight">
            Pourquoi choisir ZI STORE ?
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {REASONS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                className="rounded-2xl border border-forest/10 bg-surface p-7 shadow-botanical hover:border-forest/20 transition-all"
              >
                <div className="w-12 h-12 rounded-2xl bg-sagelight flex items-center justify-center text-forest mb-5">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-forest">{item.title}</h3>
                <p className="mt-2.5 text-sm text-forest/75 leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
