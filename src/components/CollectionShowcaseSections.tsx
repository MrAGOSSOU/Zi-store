'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { COLLECTIONS, getProductsByCollection } from '@/data/products';
import { KitCard } from './KitCard';

export function CollectionShowcaseSections() {
  const minceur = COLLECTIONS[0];
  const ventrePlat = COLLECTIONS[1];
  const duoNourrice = COLLECTIONS[2];

  const minceurKits = getProductsByCollection('minceur');
  const ventrePlatKits = getProductsByCollection('ventre-plat');
  const duoNourriceKits = getProductsByCollection('duo-nourrice');

  return (
    <div id="tous-nos-kits">
      {/* SECTION 3 — COLLECTION MINCEUR (2 kits) */}
      <section className="py-20 sm:py-24 bg-white border-t border-sage/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-natural">
                Collection 01 · 2 kits
              </span>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-forest">
                {minceur.title}
              </h2>
              <p className="mt-2 text-base text-forest/75">{minceur.subtitle}</p>
            </div>
            <Link
              href="/collections/minceur"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-natural transition-colors"
            >
              <span>Voir la page Collection Minceur</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {minceurKits.map((kit) => (
              <KitCard key={kit.id} product={kit} />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4 — COLLECTION VENTRE PLAT (2 kits) */}
      <section className="py-20 sm:py-24 bg-offwhite border-t border-sage/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-natural">
                Collection 02 · 2 kits
              </span>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-forest">
                {ventrePlat.title}
              </h2>
              <p className="mt-2 text-base text-forest/75">{ventrePlat.subtitle}</p>
            </div>
            <Link
              href="/collections/ventre-plat"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-natural transition-colors"
            >
              <span>Voir la page Collection Ventre Plat</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {ventrePlatKits.map((kit) => (
              <KitCard key={kit.id} product={kit} />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5 — COLLECTION DUO NOURRICE (3 kits) */}
      <section className="py-20 sm:py-24 bg-white border-t border-sage/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-natural">
                Collection 03 · 3 kits
              </span>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-forest">
                {duoNourrice.title}
              </h2>
              <p className="mt-2 text-base text-forest/75">{duoNourrice.subtitle}</p>
            </div>
            <Link
              href="/collections/duo-nourrice"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-natural transition-colors"
            >
              <span>Voir la page Collection Duo Nourrice</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
            {duoNourriceKits.map((kit) => (
              <KitCard key={kit.id} product={kit} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
