'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { COLLECTIONS, formatPriceFCFA } from '@/data/products';

export function ObjectiveCollectionsSection() {
  return (
    <section
      id="collections"
      className="py-20 sm:py-24 lg:py-28 bg-offwhite relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14 sm:mb-16">
          <span className="inline-flex items-center gap-2 rounded-full bg-lightgreen/75 border border-sage/30 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-forest mb-4">
            <Sparkles className="w-3.5 h-3.5 text-natural" />
            <span>3 collections ciblées</span>
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.8rem] font-semibold text-forest leading-tight">
            Quel est votre objectif ?
          </h2>
          <p className="mt-4 text-base sm:text-lg text-forest/75 leading-relaxed">
            Découvrez nos collections et choisissez le kit qui correspond à votre routine.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-8">
          {COLLECTIONS.map((col, idx) => (
            <motion.article
              key={col.slug}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="group flex flex-col rounded-3xl bg-white border border-sage/25 overflow-hidden shadow-botanical hover:shadow-botanical-lg hover:border-natural/45 transition-all duration-300"
            >
              <Link
                href={`/collections/${col.slug}`}
                className="relative aspect-[4/3] w-full bg-offwhite overflow-hidden block"
              >
                <Image
                  src={col.image}
                  alt={col.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-deep/60 via-transparent to-transparent" />
                <div className="absolute top-4 left-4 rounded-full bg-white/95 backdrop-blur-sm px-3.5 py-1 text-xs font-semibold text-forest shadow-sm">
                  {col.kitCount} kits officiels
                </div>
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-lightgreen">
                    {col.shortTitle}
                  </span>
                  <span className="rounded-full bg-forest/90 text-white px-3 py-1 text-xs font-semibold">
                    Dès {formatPriceFCFA(col.startingPrice)}
                  </span>
                </div>
              </Link>

              <div className="flex flex-col flex-1 p-6 sm:p-7">
                <h3 className="font-serif text-2xl font-semibold text-forest group-hover:text-natural transition-colors">
                  {col.title}
                </h3>
                <p className="mt-3 text-sm sm:text-[15px] text-forest/75 leading-relaxed flex-1">
                  {col.objectiveCardText}
                </p>

                <Link
                  href={`/collections/${col.slug}`}
                  className="mt-6 inline-flex items-center justify-between w-full rounded-2xl bg-offwhite border border-sage/30 px-5 py-3.5 text-sm font-semibold text-forest group-hover:bg-forest group-hover:text-white group-hover:border-forest transition-all duration-300"
                >
                  <span>Découvrir la collection</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
