'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, ChevronDown, Leaf, Package } from 'lucide-react';
import { formatPriceFCFA, getProductsByCollection, Product } from '@/data/products';
import { KitImageFrame } from './KitImageFrame';

interface CompactKitCardProps {
  product: Product;
  ctaLabel?: string;
  expandableComposition?: boolean;
}

function EditorialKitCard({
  product,
  ctaLabel = 'Voir le kit',
  expandableComposition = false,
}: CompactKitCardProps) {
  const [showFullComp, setShowFullComp] = useState(!expandableComposition);

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45 }}
      className="group flex flex-col rounded-2xl bg-surface border border-mineral overflow-hidden shadow-botanical hover:shadow-botanical-lg hover:border-forest/20 transition-all duration-300"
    >
      <Link
        href={`/produits/${product.slug}`}
        className="relative aspect-[4/3] w-full bg-ivory overflow-hidden block"
        aria-label={`${ctaLabel} — ${product.name}`}
      >
        <KitImageFrame
          src={product.image}
          alt={product.imageAlt}
          kitName={product.name}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute top-3.5 left-3.5 z-20 inline-flex items-center gap-1.5 rounded-full bg-surface/95 backdrop-blur-sm border border-mineral px-3.5 py-1 text-xs font-semibold text-forest shadow-sm">
          <Package className="w-3.5 h-3.5 text-forest" />
          <span>{product.productCount} produits</span>
        </div>
      </Link>

      <div className="flex flex-col flex-1 p-6 sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <Link href={`/produits/${product.slug}`} className="block">
            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-forest group-hover:text-natural transition-colors">
              {product.name}
            </h3>
          </Link>
          <p className="text-xl font-bold text-forest whitespace-nowrap">
            {formatPriceFCFA(product.price)}
          </p>
        </div>

        <p className="mt-2 inline-flex items-center self-start rounded-full bg-sagelight/70 px-3 py-0.5 text-xs font-medium text-forest">
          {product.productCount} produits inclus
        </p>

        {/* Composition exacte consultable */}
        <div className="mt-4 pt-3.5 border-t border-mineral flex-1">
          {expandableComposition ? (
            <>
              <button
                type="button"
                onClick={() => setShowFullComp((v) => !v)}
                aria-expanded={showFullComp}
                className="w-full flex items-center justify-between text-xs font-semibold uppercase tracking-[0.12em] text-forest/70 hover:text-forest transition-colors"
              >
                <span>Composition détaillée</span>
                <ChevronDown
                  className={`w-4 h-4 text-natural transition-transform duration-200 ${
                    showFullComp ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {showFullComp ? (
                <ul className="mt-3 space-y-1.5 text-xs sm:text-sm text-forest/80">
                  {product.composition.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-natural shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-forest/70 line-clamp-2">
                  {product.composition.join(' · ')}
                </p>
              )}
            </>
          ) : (
            <>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-forest/55 mb-2">
                Composition exacte
              </p>
              <ul className="space-y-1.5 text-xs sm:text-sm text-forest/80">
                {product.composition.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-natural shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <Link
          href={`/produits/${product.slug}`}
          className="mt-6 inline-flex items-center justify-center gap-2 w-full rounded-full bg-forest text-ivory py-3.5 px-5 text-sm font-semibold hover:bg-deep transition-colors shadow-sm"
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </motion.article>
  );
}

export function EditorialCollectionsHome() {
  const minceurKits = getProductsByCollection('minceur');
  const ventrePlatKits = getProductsByCollection('ventre-plat');
  const duoNourriceKits = getProductsByCollection('duo-nourrice');

  return (
    <div id="collections">
      {/* =================================================================== */}
      {/* SECTION 1 — COLLECTION MINCEUR (Fond Ivoire chaud #F5F0E7)          */}
      {/* =================================================================== */}
      <section
        id="collection-minceur"
        className="py-20 sm:py-24 lg:py-28 bg-ivory scroll-mt-20"
      >
        <div id="tous-nos-kits" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Texte & Formules à gauche (Mobile en premier) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-5"
            >
              <span className="inline-flex items-center gap-2 rounded-full bg-sagelight px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-forest">
                <Leaf className="w-3.5 h-3.5 text-forest" />
                COLLECTION MINCEUR
              </span>

              <h2 className="mt-5 font-serif text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold text-forest leading-[1.12]">
                Retrouvez votre routine minceur.
              </h2>

              <p className="mt-4 text-base sm:text-lg text-forest/75 leading-relaxed">
                Découvrez nos kits réunissant plusieurs produits pour accompagner votre routine
                bien-être.
              </p>

              {/* Aperçu structuré des deux formules */}
              <div className="mt-7 divide-y divide-mineral border-y border-mineral">
                {minceurKits.map((kit) => (
                  <Link
                    key={kit.id}
                    href={`/produits/${kit.slug}`}
                    className="py-4 flex items-center justify-between gap-4 group"
                  >
                    <div>
                      <p className="font-serif text-lg font-semibold text-forest group-hover:text-natural transition-colors">
                        {kit.name}
                      </p>
                      <p className="text-xs text-forest/65 mt-0.5">{kit.productCount} produits</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-base sm:text-lg font-bold text-forest">
                        {formatPriceFCFA(kit.price)}
                      </span>
                      <ArrowRight className="w-4 h-4 text-forest/70 group-hover:text-forest group-hover:translate-x-1 transition-all" />
                    </div>
                  </Link>
                ))}
              </div>

              <div className="mt-8">
                <Link
                  href="/collections/minceur"
                  className="inline-flex items-center gap-2.5 rounded-full bg-forest text-ivory px-7 py-3.5 text-sm font-semibold hover:bg-deep transition-colors shadow-sm"
                >
                  <span>Découvrir les kits</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>

            {/* Grande photographie officielle à droite (Image produit/Kit minceur VIP 18500.png) */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="lg:col-span-7"
            >
              <div className="relative aspect-[16/10] w-full rounded-[2rem] overflow-hidden bg-surface border border-mineral shadow-botanical-lg">
                <Image
                  src="/images/products/kit-minceur-vip.webp"
                  alt="Kit Minceur VIP officiel ZI STORE — Collection Minceur"
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
                />
              </div>
            </motion.div>
          </div>

          {/* 2 cartes compactes comparatives sous la présentation */}
          <div className="mt-14 pt-12 border-t border-mineral">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-7 max-w-5xl mx-auto">
              {minceurKits.map((kit) => (
                <EditorialKitCard
                  key={kit.id}
                  product={kit}
                  ctaLabel="Voir le kit"
                  expandableComposition
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION 2 — COLLECTION VENTRE PLAT (Fond Beige minéral #E9DFCF)     */}
      {/* =================================================================== */}
      <section
        id="collection-ventre-plat"
        className="py-20 sm:py-24 lg:py-28 bg-mineral border-t border-forest/10 scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Texte & Offres (Mobile en premier, Desktop à droite) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55 }}
              className="order-1 lg:order-2 lg:col-span-5"
            >
              <span className="inline-flex items-center gap-2 rounded-full bg-sagelight px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-forest">
                <Leaf className="w-3.5 h-3.5 text-forest" />
                COLLECTION VENTRE PLAT
              </span>

              <h2 className="mt-5 font-serif text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold text-forest leading-[1.12]">
                Prenez soin de votre silhouette.
              </h2>

              <p className="mt-4 text-base sm:text-lg text-forest/75 leading-relaxed">
                Explorez nos différentes formules de soins et de produits dédiés à votre routine
                ventre plat.
              </p>

              {/* Aperçu structuré des deux formules */}
              <div className="mt-7 divide-y divide-forest/15 border-y border-forest/15">
                {ventrePlatKits.map((kit) => (
                  <Link
                    key={kit.id}
                    href={`/produits/${kit.slug}`}
                    className="py-4 flex items-center justify-between gap-4 group"
                  >
                    <div>
                      <p className="font-serif text-lg font-semibold text-forest group-hover:text-natural transition-colors">
                        {kit.name}
                      </p>
                      <p className="text-xs text-forest/65 mt-0.5">{kit.productCount} produits</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-base sm:text-lg font-bold text-forest">
                        {formatPriceFCFA(kit.price)}
                      </span>
                      <ArrowRight className="w-4 h-4 text-forest/70 group-hover:text-forest group-hover:translate-x-1 transition-all" />
                    </div>
                  </Link>
                ))}
              </div>

              <div className="mt-8">
                <Link
                  href="/collections/ventre-plat"
                  className="inline-flex items-center gap-2.5 rounded-full bg-forest text-ivory px-7 py-3.5 text-sm font-semibold hover:bg-deep transition-colors shadow-sm"
                >
                  <span>Découvrir les kits</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>

            {/* Grande photographie officielle à gauche sur desktop (Image produit/Kit ventre plat VIP 18500.png) */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="order-2 lg:order-1 lg:col-span-7"
            >
              <div className="relative aspect-[16/10] w-full rounded-[2rem] overflow-hidden bg-surface border border-forest/10 shadow-botanical-lg">
                <Image
                  src="/images/products/kit-ventre-plat-vip.webp"
                  alt="Kit Ventre Plat VIP officiel ZI STORE — Collection Ventre Plat"
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
                />
              </div>
            </motion.div>
          </div>

          {/* 2 cartes comparatives sous la présentation */}
          <div className="mt-14 pt-12 border-t border-forest/15">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-7 max-w-5xl mx-auto">
              {ventrePlatKits.map((kit) => (
                <EditorialKitCard
                  key={kit.id}
                  product={kit}
                  ctaLabel="Voir le kit"
                  expandableComposition
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION 3 — COLLECTION DUO NOURRICE (Fond Ivoire chaud #F5F0E7)     */}
      {/* =================================================================== */}
      <section
        id="collection-duo-nourrice"
        className="py-20 sm:py-24 lg:py-28 bg-ivory border-t border-mineral scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête éditorial large */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-sagelight px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-forest">
              <Leaf className="w-3.5 h-3.5 text-forest" />
              COLLECTION DUO NOURRICE
            </span>

            <h2 className="mt-5 font-serif text-3xl sm:text-4xl lg:text-[3rem] font-semibold text-forest leading-[1.12]">
              Votre routine de soins, à votre rythme.
            </h2>

            <p className="mt-4 text-base sm:text-lg text-forest/75 leading-relaxed">
              Découvrez nos différentes formules et choisissez celle qui correspond à vos besoins et
              à votre budget.
            </p>
          </motion.div>

          {/* Grande composition photographique (exclusivement les photos officielles de Image produit/) */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-14"
          >
            <div className="md:col-span-7 relative aspect-[16/10] rounded-[2rem] overflow-hidden bg-surface border border-mineral shadow-botanical">
              <Image
                src="/images/products/duo-nourrice-caviar.webp"
                alt="Duo Nourrice Caviar officiel ZI STORE"
                fill
                sizes="(max-width: 768px) 100vw, 58vw"
                className="object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
              />
              <div className="absolute bottom-4 left-4 rounded-full bg-surface/95 backdrop-blur-sm border border-mineral px-4 py-1.5 text-xs font-semibold text-forest shadow-sm">
                Duo Nourrice Caviar · 6 500 FCFA
              </div>
            </div>

            <div className="md:col-span-5 relative aspect-[16/10] md:aspect-auto rounded-[2rem] overflow-hidden bg-surface border border-mineral shadow-botanical">
              <Image
                src="/images/products/duo-nourrice-simple.webp"
                alt="Duo Nourrice Simple officiel ZI STORE"
                fill
                sizes="(max-width: 768px) 100vw, 42vw"
                className="object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
              />
              <div className="absolute bottom-4 left-4 rounded-full bg-surface/95 backdrop-blur-sm border border-mineral px-4 py-1.5 text-xs font-semibold text-forest shadow-sm">
                Duo Nourrice Simple · 4 500 FCFA
              </div>
            </div>
          </motion.div>

          {/* 3 cartes comparatives alignées */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {duoNourriceKits.map((kit) => (
              <EditorialKitCard
                key={kit.id}
                product={kit}
                ctaLabel="Découvrir l’offre"
                expandableComposition={false}
              />
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/collections/duo-nourrice"
              className="inline-flex items-center gap-2 text-sm font-semibold text-forest hover:text-natural transition-colors"
            >
              <span>Voir la page complète Collection Duo Nourrice</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
