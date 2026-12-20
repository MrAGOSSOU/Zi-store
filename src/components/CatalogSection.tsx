'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Check, Eye, ShoppingBag, Sparkles } from 'lucide-react';
import { COLLECTIONS, formatPriceFCFA, PRODUCTS } from '@/data/products';
import { useStore } from '@/context/StoreContext';
import { KitImageFrame } from './KitImageFrame';

const FILTER_TABS = [
  { slug: 'tous', label: 'Tous nos kits (7)' },
  ...COLLECTIONS.map((c) => ({ slug: c.slug, label: `${c.title} (${c.kitCount})` })),
];

export function CatalogSection() {
  const {
    activeCollectionFilter,
    setActiveCollectionFilter,
    openDirectOrder,
    addToCart,
    openCart,
  } = useStore();

  const filteredProducts = useMemo(() => {
    if (activeCollectionFilter === 'tous') return PRODUCTS;
    return PRODUCTS.filter((p) => p.collection === activeCollectionFilter);
  }, [activeCollectionFilter]);

  return (
    <section id="kits" className="py-20 sm:py-24 lg:py-28 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* En-tête du catalogue */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-lightgreen/75 border border-sage/30 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-forest mb-4">
              <Sparkles className="w-3.5 h-3.5 text-natural" />
              <span>Catalogue officiel ZI STORE</span>
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-forest leading-tight">
              Nos 7 kits bien-être naturel
            </h2>
            <p className="mt-3 text-base text-forest/75 leading-relaxed">
              Tarifs transparents en FCFA, photographies officielles de chaque coffret et
              paiement directement à la livraison.
            </p>
          </div>

          {/* Filtres de collections */}
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filtrer par collection"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = activeCollectionFilter === tab.slug;
              return (
                <button
                  key={tab.slug}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCollectionFilter(tab.slug)}
                  className={`rounded-full px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all border ${
                    isActive
                      ? 'bg-forest text-white border-forest shadow-sm'
                      : 'bg-offwhite text-forest/80 border-sage/30 hover:border-natural hover:text-forest'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grille Produits : 3 desktop / 2 tablet / 1 mobile */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
          {filteredProducts.map((product, idx) => {
            const hasVerifiedDiscount =
              product.compareAtPrice !== null &&
              product.compareAtPrice > product.price &&
              product.discountPercent !== null;

            return (
              <motion.article
                key={product.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.3) }}
                className="group flex flex-col rounded-3xl bg-white border border-sage/25 overflow-hidden shadow-sm hover:shadow-botanical-lg hover:border-sage/55 transition-all duration-300"
              >
                {/* Photographie officielle du kit */}
                <Link
                  href={`/produits/${product.slug}`}
                  className="relative aspect-[4/3] w-full bg-offwhite overflow-hidden block"
                  aria-label={`Voir la fiche de ${product.name}`}
                >
                  <KitImageFrame
                    src={product.image}
                    alt={product.imageAlt}
                    kitName={product.name}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />

                  {/* Badges */}
                  <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex items-start justify-between gap-2 pointer-events-none">
                    {product.badge && (
                      <span className="rounded-full bg-white/92 backdrop-blur-sm border border-sage/25 px-3 py-1 text-[11px] font-semibold text-forest shadow-sm">
                        {product.badge}
                      </span>
                    )}
                    {hasVerifiedDiscount && (
                      <span className="rounded-full bg-brandrose text-white px-3 py-1 text-xs font-bold shadow-sm">
                        -{product.discountPercent} %
                      </span>
                    )}
                  </div>

                  {/* Indicateur rapide au survol */}
                  <div className="absolute bottom-3 right-3 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-forest/90 backdrop-blur-sm text-white px-3.5 py-1.5 text-xs font-medium shadow">
                      <Eye className="w-3.5 h-3.5" />
                      Voir la fiche
                    </span>
                  </div>
                </Link>

                {/* Corps de la carte */}
                <div className="flex flex-col flex-1 p-6">
                  <div className="flex items-center justify-between gap-2 text-xs text-natural font-semibold uppercase tracking-[0.14em]">
                    <span>{product.collectionLabel}</span>
                    {product.available && (
                      <span className="inline-flex items-center gap-1 text-natural normal-case tracking-normal font-medium">
                        <Check className="w-3.5 h-3.5" />
                        Disponible
                      </span>
                    )}
                  </div>

                  <Link href={`/produits/${product.slug}`} className="mt-2 block">
                    <h3 className="font-serif text-2xl font-semibold text-forest group-hover:text-natural transition-colors">
                      {product.name}
                    </h3>
                  </Link>

                  <p className="mt-2.5 text-sm text-forest/75 leading-relaxed flex-1">
                    {product.shortDescription}
                  </p>

                  {/* Aperçu rapide composition */}
                  <div className="mt-4 pt-3.5 border-t border-sage/20">
                    <p className="text-[11px] uppercase tracking-[0.12em] font-semibold text-forest/55 mb-1.5">
                      Contenu du coffret
                    </p>
                    <p className="text-xs text-forest/80 line-clamp-2">
                      {product.composition.join(' · ')}
                    </p>
                  </div>

                  {/* Prix immédiatement visible */}
                  <div className="mt-5 flex items-baseline justify-between gap-3">
                    <div>
                      {hasVerifiedDiscount && product.compareAtPrice !== null && (
                        <p className="text-sm text-forest/45 line-through font-medium">
                          {formatPriceFCFA(product.compareAtPrice)}
                        </p>
                      )}
                      <p className="text-2xl font-bold text-forest tracking-tight">
                        {formatPriceFCFA(product.price)}
                      </p>
                    </div>
                    <Link
                      href={`/produits/${product.slug}`}
                      className="text-xs font-semibold text-natural hover:text-forest underline underline-offset-4 transition-colors"
                    >
                      Détails du kit
                    </Link>
                  </div>

                  {/* Actions */}
                  <div className="mt-5 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => openDirectOrder(product.id, 1)}
                      className="flex-1 rounded-full bg-forest text-white py-3.5 px-5 text-sm font-semibold hover:bg-deep active:scale-[0.99] transition-all shadow-sm"
                    >
                      Commander
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(product.id, 1);
                        openCart();
                      }}
                      aria-label={`Ajouter ${product.name} au panier`}
                      title="Ajouter au panier"
                      className="p-3.5 rounded-full border border-sage/40 bg-offwhite text-forest hover:bg-lightgreen hover:border-natural transition-colors"
                    >
                      <ShoppingBag className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
