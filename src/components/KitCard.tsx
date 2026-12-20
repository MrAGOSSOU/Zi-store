'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Package, ShoppingBag } from 'lucide-react';
import { formatPriceFCFA, Product } from '@/data/products';
import { useStore } from '@/context/StoreContext';
import { KitImageFrame } from './KitImageFrame';

interface KitCardProps {
  product: Product;
  ctaLabel?: string;
}

export function KitCard({ product, ctaLabel = 'Voir le kit' }: KitCardProps) {
  const { openDirectOrder } = useStore();

  return (
    <article className="group flex flex-col rounded-2xl bg-surface border border-mineral overflow-hidden shadow-botanical hover:shadow-botanical-lg hover:border-forest/20 transition-all duration-300">
      {/* Photographie officielle du kit (source exclusive Image produit/) */}
      <Link
        href={`/produits/${product.slug}`}
        className={`relative ${
          product.collection === 'duo-nourrice'
            ? 'aspect-[11/12]'
            : product.collection === 'minceur'
            ? 'aspect-square'
            : 'aspect-[4/3]'
        } w-full bg-ivory overflow-hidden block`}
        aria-label={`Voir le ${product.name}`}
      >
        <KitImageFrame
          src={product.image}
          alt={product.imageAlt}
          kitName={product.name}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />

        <div className="absolute top-3.5 left-3.5 z-20 inline-flex items-center gap-1.5 rounded-full bg-surface/95 backdrop-blur-sm border border-mineral px-3.5 py-1 text-xs font-semibold text-forest shadow-sm">
          <Package className="w-3.5 h-3.5 text-forest" />
          <span>{product.productCount} produits</span>
        </div>
      </Link>

      {/* Détails du kit */}
      <div className="flex flex-col flex-1 p-6 sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <Link href={`/produits/${product.slug}`} className="block">
            <h3 className="font-serif text-2xl font-semibold text-forest group-hover:text-natural transition-colors">
              {product.name}
            </h3>
          </Link>
          <p className="text-xl font-bold text-forest whitespace-nowrap">
            {formatPriceFCFA(product.price)}
          </p>
        </div>

        <p className="mt-3 text-sm sm:text-[15px] text-forest/75 leading-relaxed flex-1">
          {product.shortDescription}
        </p>

        {/* Aperçu de la composition */}
        <div className="mt-4 pt-3.5 border-t border-mineral">
          <p className="text-[11px] uppercase tracking-[0.12em] font-semibold text-forest/55 mb-1.5">
            Composition ({product.productCount} produits)
          </p>
          <p className="text-xs text-forest/80 leading-relaxed">
            {product.composition.join(' · ')}
          </p>
        </div>

        {/* Actions : Voir le kit (CTA principal) + Commander */}
        <div className="mt-6 flex items-center gap-2.5">
          <Link
            href={`/produits/${product.slug}`}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-forest text-ivory py-3.5 px-5 text-sm font-semibold hover:bg-deep transition-colors shadow-sm"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <button
            type="button"
            onClick={() => openDirectOrder(product.id, 1)}
            aria-label={`Commander ${product.name}`}
            title="Commander ce kit"
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-mineral bg-ivory text-forest px-4 py-3.5 text-xs font-semibold hover:bg-sagelight transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Commander</span>
          </button>
        </div>
      </div>
    </article>
  );
}
