'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { COLLECTIONS, formatPriceFCFA } from '@/data/products';
import { useStore } from '@/context/StoreContext';

export function CollectionsSection() {
  const { setActiveCollectionFilter } = useStore();

  const handleSelectCollection = (slug: string) => {
    setActiveCollectionFilter(slug);
    const el = document.getElementById('kits');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="collections"
      className="py-20 sm:py-24 lg:py-28 bg-offwhite relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* En-tête éditorial */}
        <div className="text-center max-w-2xl mx-auto mb-14 sm:mb-16">
          <span className="inline-flex items-center gap-2 rounded-full bg-lightgreen/75 border border-sage/30 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-forest mb-4">
            <Sparkles className="w-3.5 h-3.5 text-natural" />
            <span>Nos gammes botaniques</span>
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-forest leading-tight">
            Découvrez nos collections
          </h2>
          <p className="mt-4 text-base sm:text-lg text-forest/75 leading-relaxed">
            Explorez nos différentes solutions et trouvez le kit adapté à vos envies.
          </p>
        </div>

        {/* Grille 3 collections */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-8">
          {COLLECTIONS.map((col, index) => (
            <motion.article
              key={col.slug}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: index * 0.1 }}
              className="group relative flex flex-col rounded-3xl bg-white border border-sage/25 overflow-hidden shadow-botanical hover:shadow-botanical-lg hover:border-natural/45 transition-all duration-300"
            >
              {/* Visuel officiel */}
              <div className="relative aspect-[4/3] w-full bg-gradient-to-b from-offwhite to-beige/40 overflow-hidden">
                <Image
                  src={col.image}
                  alt={col.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-deep/55 via-transparent to-transparent" />
                <div className="absolute top-4 left-4 rounded-full bg-white/92 backdrop-blur-sm px-3.5 py-1 text-xs font-semibold text-forest shadow-sm">
                  {col.kitCount} kits disponibles
                </div>
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                  <span className="text-xs font-medium tracking-wider uppercase text-lightgreen">
                    {col.subtitle}
                  </span>
                  <span className="rounded-full bg-forest/90 text-white px-3 py-1 text-xs font-semibold">
                    Dès {formatPriceFCFA(col.startingPrice)}
                  </span>
                </div>
              </div>

              {/* Contenu */}
              <div className="flex flex-col flex-1 p-6 sm:p-7">
                <h3 className="font-serif text-2xl font-semibold text-forest group-hover:text-natural transition-colors">
                  {col.title}
                </h3>
                <p className="mt-3 text-sm sm:text-[15px] text-forest/75 leading-relaxed flex-1">
                  {col.description}
                </p>

                <button
                  type="button"
                  onClick={() => handleSelectCollection(col.slug)}
                  className="mt-6 inline-flex items-center justify-between w-full rounded-2xl bg-offwhite border border-sage/30 px-5 py-3.5 text-sm font-semibold text-forest group-hover:bg-forest group-hover:text-white group-hover:border-forest transition-all duration-300"
                >
                  <span>Découvrir la collection</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
