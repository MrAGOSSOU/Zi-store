'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import {
  formatPriceFCFA,
  getProductsByCollection,
  Product,
} from '@/data/products';
import { useStore } from '@/context/StoreContext';

interface LuxuryKitCardProps {
  product: Product;
  photoAspectClass: string;
  accentLabel?: string;
}

function LuxuryKitCard({
  product,
  photoAspectClass,
  accentLabel,
}: LuxuryKitCardProps) {
  const [expanded, setExpanded] = useState(false);
  const { openDirectOrder } = useStore();

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.48 }}
      className="group flex flex-col rounded-[1.75rem] bg-surface border border-beige/95 hover:border-forest/30 overflow-hidden shadow-botanical hover:shadow-botanical-lg transition-all duration-500"
    >
      {/* Photographie officielle complète du kit (unique, sans doublon) */}
      <Link
        href={`/produits/${product.slug}`}
        className={`relative ${photoAspectClass} w-full bg-ivory overflow-hidden block`}
        aria-label={`Découvrir le ${product.name}`}
      >
        {product.image && (
          <Image
            src={product.image}
            alt={product.imageAlt}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        )}

        <span className="absolute top-4 left-4 rounded-full bg-surface/94 backdrop-blur-sm border border-beige px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-forest">
          {product.productCount} produits
        </span>
      </Link>

      {/* Hiérarchie éditoriale Aura Botanica */}
      <div className="flex flex-col flex-1 p-6 sm:p-7">
        <div className="flex items-baseline justify-between gap-3">
          <Link href={`/produits/${product.slug}`} className="min-w-0">
            <h3 className="font-serif text-2xl sm:text-[1.7rem] font-medium text-forest group-hover:text-natural transition-colors leading-snug">
              {product.name}
            </h3>
          </Link>
          <p className="text-lg sm:text-xl font-bold text-forest tracking-tight whitespace-nowrap">
            {formatPriceFCFA(product.price)}
          </p>
        </div>

        <p className="mt-1.5 text-xs tracking-[0.04em] text-forest/65">
          {product.creamSizeLabel ? (
            <span className="text-amber font-semibold">{product.creamSizeLabel}</span>
          ) : accentLabel ? (
            <span>{accentLabel}</span>
          ) : (
            <span>Coffret officiel · {product.productCount} soins complémentaires</span>
          )}
        </p>

        {/* Composition officielle exacte */}
        <div className="mt-5 pt-4 border-t border-beige/85 flex-1">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="w-full flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-forest/65 hover:text-forest transition-colors"
          >
            <span>Composition détaillée</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-forest/55 transition-transform duration-200 ${
                expanded ? 'rotate-180' : ''
              }`}
            />
          </button>

          {expanded ? (
            <ul className="mt-3 space-y-1.5 text-[13px] text-forest/80">
              {product.composition.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span
                    className="w-1.5 h-1.5 rounded-full mt-2 shrink-0 bg-natural"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-forest/72 leading-relaxed">
              {product.composition.join(' · ')}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={() => openDirectOrder(product.id, 1)}
            className="flex-1 inline-flex items-center justify-center rounded-full bg-forest hover:bg-deep text-ivory py-3.5 px-5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-all shadow-sm"
          >
            COMMANDER
          </button>

          <Link
            href={`/produits/${product.slug}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-forest/22 bg-ivory hover:border-forest/55 hover:bg-surface text-forest py-3.5 px-5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-all"
          >
            <span>VOIR LE KIT</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

export function GammesCatalogSections() {
  const minceurKits = getProductsByCollection('minceur');
  const ventrePlatKits = getProductsByCollection('ventre-plat');
  const duoNourriceKits = getProductsByCollection('duo-nourrice');

  return (
    <div id="tous-nos-kits">
      {/* =================================================================== */}
      {/* GAMME 01 — MINCEUR (2 kits uniques · Fond Albâtre doux #FAF7F1)     */}
      {/* =================================================================== */}
      <section
        id="gamme-minceur"
        className="py-20 sm:py-24 bg-surface border-t border-beige/75 scroll-mt-20"
      >
        <div id="collection-minceur" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 max-w-5xl mx-auto">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-amber mb-3">
                <span className="w-6 h-px bg-amber/70" aria-hidden="true" />
                <span>GAMME 01 · PERTE DE POIDS</span>
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-medium text-forest leading-[1.06]">
                Gamme Minceur
              </h2>
              <p className="mt-3 text-sm sm:text-base text-forest/72 leading-relaxed">
                Deux kits officiels réunissant Poudre Minceur &amp; Détox, Thé Amaigrissant, Thé
                Ventre Plat et soins corporels externes.
              </p>
            </div>
            <Link
              href="/collections/minceur"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-forest hover:text-natural transition-colors shrink-0"
            >
              <span>Page collection</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {minceurKits.map((kit) => (
              <LuxuryKitCard
                key={kit.id}
                product={kit}
                photoAspectClass="aspect-square"
                accentLabel={`Formule Minceur · ${kit.productCount} produits officiels`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* GAMME 02 — VENTRE PLAT (2 kits uniques · Fond Travertin #EBE3D5)    */}
      {/* =================================================================== */}
      <section
        id="gamme-ventre-plat"
        className="py-20 sm:py-24 bg-sand/75 border-t border-beige/80 scroll-mt-20"
      >
        <div id="collection-ventre-plat" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 max-w-5xl mx-auto">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-natural mb-3">
                <span className="w-6 h-px bg-natural/70" aria-hidden="true" />
                <span>GAMME 02 · CIBLER LE VENTRE</span>
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-medium text-forest leading-[1.06]">
                Gamme Ventre Plat
              </h2>
              <p className="mt-3 text-sm sm:text-base text-forest/72 leading-relaxed">
                Deux compositions élaborées autour de 2 sachets de Thé Ventre Plat, de la Poudre
                Minceur &amp; Détox et de nos soins corporels de massage.
              </p>
            </div>
            <Link
              href="/collections/ventre-plat"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-forest hover:text-natural transition-colors shrink-0"
            >
              <span>Page collection</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {ventrePlatKits.map((kit) => (
              <LuxuryKitCard
                key={kit.id}
                product={kit}
                photoAspectClass="aspect-[4/3]"
                accentLabel={`Double Thé Ventre Plat · ${kit.productCount} produits officiels`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* GAMME 03 — DUO NOURRICE (3 duos uniques · Fond Lin chaud #F4EFE6)   */}
      {/* =================================================================== */}
      <section
        id="gamme-duo-nourrice"
        className="py-20 sm:py-24 bg-ivory border-t border-beige/80 scroll-mt-20"
      >
        <div id="collection-duo-nourrice" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-brandrose mb-3">
                <span className="w-6 h-px bg-brandrose/55" aria-hidden="true" />
                <span>GAMME 03 · SOINS APRÈS LA GROSSESSE</span>
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-medium text-forest leading-[1.06]">
                Gamme Duo Nourrice
              </h2>
              <p className="mt-3 text-sm sm:text-base text-forest/72 leading-relaxed">
                Trois formats de crème (Grande, Moyenne ou Petite) toujours accompagnés de l’Huile
                Ventre Plat — 100 % soins externes, sans boisson à ingérer.
              </p>
            </div>
            <Link
              href="/collections/duo-nourrice"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-forest hover:text-brandrose transition-colors shrink-0"
            >
              <span>Page collection</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Les 3 duos uniques (sans bloc dupliqué au-dessus) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {duoNourriceKits.map((kit) => (
              <LuxuryKitCard
                key={kit.id}
                product={kit}
                photoAspectClass="aspect-[11/12]"
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
