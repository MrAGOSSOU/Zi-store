'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Leaf,
  Minus,
  Package,
  Plus,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import {
  BRAND,
  formatPriceFCFA,
  getProductsByCollection,
  Product,
} from '@/data/products';
import { useStore } from '@/context/StoreContext';
import { KitImageFrame } from './KitImageFrame';

interface ProductDetailViewProps {
  product: Product;
}

export function ProductDetailView({ product }: ProductDetailViewProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(product.image);
  const [quantity, setQuantity] = useState(1);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const { openDirectOrder, addToCart, openCart } = useStore();

  const siblingKits = getProductsByCollection(product.collection).filter(
    (p) => p.id !== product.id
  );

  return (
    <main className="pt-28 pb-20 bg-ivory min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Fil d'Ariane vers la collection */}
        <nav
          aria-label="Fil d'Ariane"
          className="mb-8 flex flex-wrap items-center gap-2 text-sm text-forest/70"
        >
          <Link
            href={`/collections/${product.collection}`}
            className="inline-flex items-center gap-1.5 font-medium text-forest hover:text-natural transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {product.collectionLabel}
          </Link>
          <span>/</span>
          <span className="font-semibold text-forest">{product.name}</span>
        </nav>

        {/* 1-6 : Galerie + Présentation commerciale & Composition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* 1. Galerie de photos officielles */}
          <div className="lg:col-span-6 space-y-4">
            <div
              className={`relative ${
                product.collection === 'duo-nourrice'
                  ? 'aspect-[11/12]'
                  : product.collection === 'minceur'
                  ? 'aspect-square'
                  : 'aspect-[4/3]'
              } w-full rounded-2xl overflow-hidden bg-surface border border-mineral shadow-botanical`}
            >
              <KitImageFrame
                src={selectedImage}
                alt={product.imageAlt}
                kitName={product.name}
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain bg-ivory"
              />

              <div className="absolute top-4 left-4 z-20 inline-flex items-center gap-1.5 rounded-full bg-surface/95 backdrop-blur-sm border border-mineral px-4 py-1.5 text-xs font-semibold text-forest shadow-sm">
                <Package className="w-3.5 h-3.5 text-forest" />
                <span>{product.productCount} produits inclus</span>
              </div>
            </div>

            {product.gallery.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {product.gallery.map((imgSrc, idx) => {
                  const active = imgSrc === selectedImage;
                  return (
                    <button
                      key={imgSrc}
                      type="button"
                      onClick={() => setSelectedImage(imgSrc)}
                      aria-label={`Afficher la vue ${idx + 1} de ${product.name}`}
                      className={`relative aspect-square rounded-2xl overflow-hidden bg-surface border-2 transition-all ${
                        active
                          ? 'border-forest ring-2 ring-forest/15'
                          : 'border-mineral opacity-80 hover:opacity-100'
                      }`}
                    >
                      <Image
                        src={imgSrc}
                        alt={`${product.name} — vue ${idx + 1}`}
                        fill
                        sizes="150px"
                        className="object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2-6 & 10. Infos du kit + Bouton "Commander ce kit" */}
          <div className="lg:col-span-6 bg-surface rounded-2xl border border-mineral p-6 sm:p-8 lg:p-10 shadow-botanical">
            <Link
              href={`/collections/${product.collection}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-sagelight px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-forest hover:bg-sagelight/80 transition-colors"
            >
              <Leaf className="w-3.5 h-3.5" />
              {product.collectionLabel}
            </Link>

            <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-forest leading-tight">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-4 pb-6 border-b border-mineral">
              <p className="text-3xl sm:text-4xl font-bold text-forest tracking-tight">
                {formatPriceFCFA(product.price)}
              </p>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sagelight px-3.5 py-1 text-xs font-semibold text-forest">
                <Package className="w-3.5 h-3.5 text-forest" />
                {product.productCount} produits inclus
              </span>
            </div>

            {/* 5. Présentation de l'offre */}
            <p className="mt-6 text-base text-forest/80 leading-relaxed">{product.description}</p>

            {/* 6. Composition détaillée */}
            <div className="mt-7 rounded-2xl bg-ivory border border-mineral p-5">
              <h2 className="font-serif text-lg font-semibold text-forest flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-forest" />
                Composition détaillée ({product.productCount} produits)
              </h2>
              <ul className="mt-3 space-y-2">
                {product.composition.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-forest/85">
                    <CheckCircle2 className="w-4 h-4 text-natural shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 10. Quantité & Bouton principal "Commander ce kit" */}
            <div className="mt-7 flex flex-col sm:flex-row gap-3.5">
              <div className="inline-flex items-center justify-between sm:justify-center rounded-full border border-mineral bg-ivory px-2 py-1.5">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Diminuer la quantité"
                  className="p-2 rounded-full text-forest hover:bg-surface transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold text-forest">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  aria-label="Augmenter la quantité"
                  className="p-2 rounded-full text-forest hover:bg-surface transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => openDirectOrder(product.id, quantity)}
                className="flex-1 rounded-full bg-forest text-ivory py-3.5 px-7 text-sm font-bold uppercase tracking-wider hover:bg-deep transition-all shadow-sm"
              >
                Commander ce kit · {formatPriceFCFA(product.price * quantity)}
              </button>

              <button
                type="button"
                onClick={() => {
                  addToCart(product.id, quantity);
                  openCart();
                }}
                aria-label="Ajouter au panier"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-mineral bg-ivory px-5 py-3.5 text-sm font-semibold text-forest hover:bg-sagelight transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="sm:hidden">Ajouter au panier</span>
              </button>
            </div>

            {/* Rassurance Paiement à la livraison */}
            <div className="mt-6 rounded-2xl bg-ivory border border-mineral p-4 flex items-start gap-3">
              <Truck className="w-5 h-5 text-forest shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-forest/80 leading-relaxed">
                <strong className="text-forest">Paiement à la livraison au Bénin.</strong> Frais
                estimatifs dès 1 000 FCFA à Cotonou. Le montant définitif est confirmé avec vous
                par notre équipe ({BRAND.whatsappPrimary}) avant expédition.
              </div>
            </div>
          </div>
        </div>

        {/* 7. Présentation des produits inclus */}
        <section className="mt-16 rounded-2xl bg-surface border border-mineral p-6 sm:p-10 shadow-botanical">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
            Présentation des produits inclus dans ce kit
          </h2>
          <p className="mt-2 text-sm text-forest/70">
            Chaque élément du {product.name} est conçu pour s’intégrer simplement à votre routine
            quotidienne.
          </p>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {product.includedProducts.map((item, idx) => (
              <div
                key={item.name}
                className="rounded-2xl bg-ivory border border-beige/90 p-5 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-serif italic text-lg text-brandrose">
                    0{idx + 1}
                  </span>
                  <span className="inline-block rounded-full bg-surface border border-beige px-3 py-0.5 text-[10px] uppercase tracking-[0.16em] font-semibold text-forest">
                    {item.format}
                  </span>
                </div>
                <div>
                  <h3 className="font-serif text-xl font-medium text-forest">{item.name}</h3>
                  <p className="mt-1.5 text-sm text-forest/75 leading-relaxed">{item.role}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 8. Conseils d'utilisation & Précautions validés */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="rounded-2xl bg-surface border border-mineral p-6 sm:p-8 shadow-botanical">
            <h2 className="font-serif text-2xl font-semibold text-forest">
              Conseils d’utilisation validés
            </h2>
            <ul className="mt-4 space-y-3">
              {product.usageTips.map((tip) => (
                <li
                  key={tip}
                  className="rounded-2xl bg-ivory border border-mineral p-4 text-sm text-forest/80 leading-relaxed"
                >
                  {tip}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl bg-surface border border-mineral p-6 sm:p-8 shadow-botanical">
            <h2 className="font-serif text-2xl font-semibold text-forest flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-forest" />
              Précautions d’utilisation
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-forest/80 list-disc pl-5 leading-relaxed">
              {product.precautions.map((precaution) => (
                <li key={precaution}>{precaution}</li>
              ))}
            </ul>
          </section>
        </div>

        {/* 9. FAQ spécifique au kit */}
        {product.specificFaqs.length > 0 && (
          <section className="mt-10 rounded-2xl bg-surface border border-mineral p-6 sm:p-8 shadow-botanical">
            <h2 className="font-serif text-2xl font-semibold text-forest flex items-center gap-2 mb-5">
              <HelpCircle className="w-5 h-5 text-forest" />
              Questions fréquentes sur le {product.name}
            </h2>
            <div className="space-y-3">
              {product.specificFaqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={faq.question}
                    className="rounded-2xl bg-ivory border border-mineral overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
                    >
                      <span className="font-serif text-base font-semibold text-forest">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-forest shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-forest/80 leading-relaxed border-t border-mineral pt-3">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Autres kits de la même collection */}
        {siblingKits.length > 0 && (
          <section className="mt-16">
            <div className="flex items-end justify-between mb-6">
              <h2 className="font-serif text-2xl font-semibold text-forest">
                Autres formules dans la {product.collectionLabel}
              </h2>
              <Link
                href={`/collections/${product.collection}`}
                className="text-sm font-semibold text-forest hover:text-natural transition-colors"
              >
                Voir toute la collection →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {siblingKits.map((item) => (
                <Link
                  key={item.id}
                  href={`/produits/${item.slug}`}
                  className="group flex items-center gap-5 rounded-2xl bg-surface border border-mineral p-5 shadow-botanical hover:border-forest/25 transition-all"
                >
                  <div className="relative w-28 h-24 rounded-2xl overflow-hidden bg-ivory shrink-0">
                    <KitImageFrame
                      src={item.image}
                      alt={item.imageAlt}
                      kitName={item.name}
                      sizes="112px"
                      compact
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] uppercase tracking-wider text-natural font-semibold">
                      {item.productCount} produits
                    </p>
                    <h3 className="mt-0.5 font-serif text-xl font-semibold text-forest group-hover:text-natural transition-colors">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-base font-bold text-forest">
                      {formatPriceFCFA(item.price)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
