'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { formatPriceFCFA, PRODUCTS } from '@/data/products';
import { useStore } from '@/context/StoreContext';

export function OffersComparisonSection() {
  const { openDirectOrder } = useStore();

  return (
    <section id="comparaison" className="py-24 sm:py-28 bg-surface border-t border-beige/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-forest/65 mb-3">
              <span className="w-6 h-px bg-forest/35" aria-hidden="true" />
              <span>Vue d’ensemble des 7 compositions</span>
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-medium text-forest leading-[1.08]">
              Trouvez le kit qui vous correspond
            </h2>
          </div>
          <p className="text-sm text-forest/70 max-w-sm leading-relaxed">
            Tous nos tarifs sont officiels et identiques sur l’ensemble de la boutique. Paiement à
            la livraison au Bénin.
          </p>
        </div>

        {/* Desktop : Présentation éditoriale à filets fins (non-tableur) */}
        <div className="hidden lg:block border-t border-b border-beige divide-y divide-beige/80">
          <div className="grid grid-cols-12 gap-4 py-3.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-forest/55">
            <div className="col-span-3">Kit</div>
            <div className="col-span-2">Gamme</div>
            <div className="col-span-4">Composition exacte</div>
            <div className="col-span-1 text-right">Prix</div>
            <div className="col-span-2 text-right">Action</div>
          </div>

          {PRODUCTS.map((kit) => (
            <div
              key={kit.id}
              className="grid grid-cols-12 gap-4 py-5 items-center hover:bg-ivory/70 transition-colors px-2 -mx-2 rounded-xl"
            >
              <div className="col-span-3">
                <Link
                  href={`/produits/${kit.slug}`}
                  className="font-serif text-xl font-medium text-forest hover:text-brandrose transition-colors block"
                >
                  {kit.name}
                </Link>
                <span className="text-[11px] text-forest/55">{kit.productCount} produits</span>
              </div>

              <div className="col-span-2">
                <span
                  className={`inline-block rounded-full px-3 py-1 text-[11px] font-medium ${
                    kit.collection === 'duo-nourrice'
                      ? 'bg-brandblush text-brandrose'
                      : 'bg-ivory border border-beige text-forest'
                  }`}
                >
                  {kit.collectionLabel}
                </span>
              </div>

              <div className="col-span-4 text-xs text-forest/75 leading-relaxed">
                {kit.composition.join(' · ')}
              </div>

              <div className="col-span-1 text-right font-bold text-sm text-forest whitespace-nowrap">
                {formatPriceFCFA(kit.price)}
              </div>

              <div className="col-span-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => openDirectOrder(kit.id, 1)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-forest hover:bg-deep text-ivory px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors"
                >
                  <span>Commander</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Mobile & Tablette : Cartes comparatives sobres et aérées */}
        <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-4">
          {PRODUCTS.map((kit) => (
            <div
              key={kit.id}
              className="rounded-2xl bg-ivory/75 border border-beige p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`inline-block rounded-full px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                      kit.collection === 'duo-nourrice'
                        ? 'bg-brandblush text-brandrose'
                        : 'bg-surface border border-beige text-forest'
                    }`}
                  >
                    {kit.collectionLabel}
                  </span>
                  <span className="text-[11px] text-forest/60">{kit.productCount} produits</span>
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <Link
                    href={`/produits/${kit.slug}`}
                    className="font-serif text-xl font-medium text-forest hover:text-brandrose"
                  >
                    {kit.name}
                  </Link>
                  <span className="text-sm font-bold text-forest whitespace-nowrap">
                    {formatPriceFCFA(kit.price)}
                  </span>
                </div>

                <p className="mt-2.5 text-xs text-forest/75 leading-relaxed">
                  {kit.composition.join(' · ')}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-beige/70">
                <button
                  type="button"
                  onClick={() => openDirectOrder(kit.id, 1)}
                  className="flex-1 rounded-full bg-forest text-ivory py-2.5 px-4 text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-deep transition-colors"
                >
                  Commander
                </button>
                <Link
                  href={`/produits/${kit.slug}`}
                  className="rounded-full border border-forest/20 bg-surface px-4 py-2.5 text-[11px] font-semibold text-forest hover:border-forest/50 transition-colors"
                >
                  Détails
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
