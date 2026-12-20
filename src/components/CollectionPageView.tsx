'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, CheckCircle2, Leaf, Package } from 'lucide-react';
import { CollectionInfo, COLLECTIONS, formatPriceFCFA, Product } from '@/data/products';
import { KitCard } from './KitCard';

interface CollectionPageViewProps {
  collection: CollectionInfo;
  kits: Product[];
}

export function CollectionPageView({ collection, kits }: CollectionPageViewProps) {
  const otherCollections = COLLECTIONS.filter((c) => c.slug !== collection.slug);
  const gridClass =
    kits.length === 2
      ? 'grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto'
      : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8';

  return (
    <main className="pt-20 bg-ivory min-h-screen">
      {/* Bandeau éditorial chaleureux en Beige minéral dédié à la collection */}
      <section className="relative bg-mineral text-forest border-b border-forest/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
          <Link
            href="/#collections"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-forest/75 hover:text-forest transition-colors mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Toutes nos collections
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full bg-sagelight px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-forest mb-4">
                <Leaf className="w-3.5 h-3.5" />
                <span>
                  {collection.kitCount} kits officiels · Dès{' '}
                  {formatPriceFCFA(collection.startingPrice)}
                </span>
              </span>
              <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-forest leading-tight">
                {collection.title}
              </h1>
              <p className="mt-4 text-base sm:text-lg text-forest/75 leading-relaxed max-w-2xl">
                {collection.bannerIntro}
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] w-full rounded-3xl overflow-hidden border border-forest/10 shadow-botanical-lg bg-surface">
                <Image
                  src={collection.image}
                  alt={collection.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Grille stricte des kits de CETTE collection uniquement */}
      <section className="py-16 sm:py-20 bg-ivory">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
              Les formules de la {collection.title}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-forest/75">
              Comparez la composition et le tarif de chaque kit avant d’ouvrir sa fiche détaillée.
            </p>
          </div>

          <div className={gridClass}>
            {kits.map((kit) => (
              <KitCard key={kit.id} product={kit} />
            ))}
          </div>

          {/* Tableau comparatif rapide de la collection */}
          <div className="mt-16 rounded-2xl bg-surface border border-mineral p-6 sm:p-8 shadow-botanical">
            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-forest mb-5">
              Comparatif rapide — {collection.title}
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-mineral text-xs uppercase tracking-wider text-forest/65">
                    <th className="py-3 pr-4">Kit</th>
                    <th className="py-3 px-4">Produits inclus</th>
                    <th className="py-3 px-4">Composition</th>
                    <th className="py-3 px-4">Prix</th>
                    <th className="py-3 pl-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mineral/75">
                  {kits.map((kit) => (
                    <tr key={kit.id}>
                      <td className="py-4 pr-4 font-serif font-semibold text-forest text-base whitespace-nowrap">
                        {kit.name}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-sagelight px-3 py-1 text-xs font-semibold text-forest">
                          <Package className="w-3.5 h-3.5 text-forest" />
                          {kit.productCount} produits
                        </span>
                      </td>
                      <td className="py-4 px-4 text-xs sm:text-sm text-forest/80">
                        <ul className="space-y-1">
                          {kit.composition.map((item) => (
                            <li key={item} className="flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-natural shrink-0" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className="py-4 px-4 font-bold text-forest whitespace-nowrap">
                        {formatPriceFCFA(kit.price)}
                      </td>
                      <td className="py-4 pl-4 text-right whitespace-nowrap">
                        <Link
                          href={`/produits/${kit.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-forest text-ivory px-4 py-2 text-xs font-semibold hover:bg-deep transition-colors"
                        >
                          Voir le kit
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Découvrir nos autres collections */}
          <div className="mt-16 pt-12 border-t border-mineral">
            <h3 className="font-serif text-2xl font-semibold text-forest mb-6">
              Explorer nos autres collections
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {otherCollections.map((other) => (
                <Link
                  key={other.slug}
                  href={`/collections/${other.slug}`}
                  className="group flex items-center gap-5 rounded-2xl bg-surface border border-mineral p-5 shadow-botanical hover:border-forest/25 transition-all"
                >
                  <div className="relative w-24 h-24 rounded-2xl overflow-hidden bg-ivory shrink-0">
                    <Image
                      src={other.image}
                      alt={other.title}
                      fill
                      sizes="96px"
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-natural">
                      {other.kitCount} kits · Dès {formatPriceFCFA(other.startingPrice)}
                    </p>
                    <h4 className="mt-1 font-serif text-xl font-semibold text-forest group-hover:text-natural transition-colors">
                      {other.title}
                    </h4>
                    <p className="mt-1 text-xs sm:text-sm text-forest/70 line-clamp-2">
                      {other.objectiveCardText}
                    </p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-forest/50 group-hover:text-forest group-hover:translate-x-1 transition-all shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
