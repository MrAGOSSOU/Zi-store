'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Leaf, MapPin } from 'lucide-react';
import { BRAND } from '@/data/products';

const ABOUT_CONTENT = {
  eyebrow: 'Notre univers',
  title: 'Le bien-être au naturel.',
  paragraphs: [
    'Née à Cotonou, ZI STORE incarne une approche simple et authentique du bien-être quotidien : « Buvez Bio, Buvez Naturel ». Nous réunissons des infusions végétales, notre poudre détox et des soins externes de massage dans des kits pensés pour s’intégrer harmonieusement dans votre rythme de vie.',
    'Parce que chaque besoin est unique, nos collections se déclinent en formules ciblées — de la Collection Minceur aux soins externes 100 % massage de la Collection Duo Nourrice dédiés aux jeunes mamans — avec un accompagnement humain et attentif à chaque étape.',
  ],
  ctaLabel: 'Découvrir notre univers',
};

export function AboutSection() {
  return (
    <section id="univers" className="py-20 sm:py-24 lg:py-28 bg-ivory overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Composition photographique botanique (visuels officiels ZI STORE) */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 relative"
          >
            <div className="grid grid-cols-12 gap-4 items-end">
              <div className="col-span-7 relative aspect-[11/12] rounded-2xl overflow-hidden shadow-botanical-lg border border-beige bg-surface">
                <Image
                  src="/images/products/duo-nourrice-vip.webp"
                  alt="Duo Nourrice VIP officiel ZI STORE"
                  fill
                  sizes="(max-width: 1024px) 60vw, 30vw"
                  className="object-cover object-center"
                />
              </div>
              <div className="col-span-5 space-y-4">
                <div className="relative aspect-square rounded-2xl overflow-hidden shadow-botanical border border-beige bg-surface">
                  <Image
                    src="/images/products/kit-minceur-vip.webp"
                    alt="Kit Minceur VIP officiel ZI STORE"
                    fill
                    sizes="(max-width: 1024px) 40vw, 20vw"
                    className="object-cover object-center"
                  />
                </div>
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-botanical border border-beige bg-surface">
                  <Image
                    src="/images/products/kit-ventre-plat-vip.webp"
                    alt="Kit Ventre Plat VIP officiel ZI STORE"
                    fill
                    sizes="(max-width: 1024px) 40vw, 20vw"
                    className="object-cover object-center"
                  />
                </div>
              </div>
            </div>

            {/* Badge ancrage local */}
            <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:left-6 rounded-2xl bg-surface/95 backdrop-blur-md border border-mineral px-5 py-3.5 shadow-botanical flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-sagelight flex items-center justify-center text-forest shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-forest">
                  Boutique à Cotonou
                </p>
                <p className="text-xs text-forest/75">{BRAND.address}</p>
              </div>
            </div>
          </motion.div>

          {/* Texte éditorial */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-sagelight px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-forest mb-5">
              <Leaf className="w-3.5 h-3.5 text-forest" />
              <span>{ABOUT_CONTENT.eyebrow}</span>
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold text-forest leading-tight">
              {ABOUT_CONTENT.title}
            </h2>

            <div className="mt-6 space-y-4 text-base text-forest/80 leading-relaxed">
              {ABOUT_CONTENT.paragraphs.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>

            {/* Piliers visuels */}
            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-surface border border-mineral p-4">
                <p className="font-serif text-2xl font-bold text-forest">3 collections</p>
                <p className="text-xs text-forest/70 mt-1">
                  Minceur, Ventre Plat &amp; Duo Nourrice
                </p>
              </div>
              <div className="rounded-2xl bg-surface border border-mineral p-4">
                <p className="font-serif text-2xl font-bold text-forest">7 kits officiels</p>
                <p className="text-xs text-forest/70 mt-1">
                  Compositions claires et transparentes
                </p>
              </div>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/#collections"
                className="inline-flex items-center gap-2 rounded-full bg-forest text-ivory px-7 py-3.5 text-sm font-semibold hover:bg-deep transition-all shadow-sm"
              >
                <span>{ABOUT_CONTENT.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href={`https://wa.me/${BRAND.whatsappWaMe}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-mineral bg-surface px-6 py-3.5 text-sm font-semibold text-forest hover:bg-sagelight transition-colors"
              >
                Échanger avec notre équipe
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
