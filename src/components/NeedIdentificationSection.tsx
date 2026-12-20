'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Coffee,
  Droplets,
  Heart,
  Leaf,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  CollectionSlug,
  formatPriceFCFA,
  getProductsByCollection,
} from '@/data/products';
import { useStore } from '@/context/StoreContext';

interface RoutineStep {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  timing: string;
  description: string;
}

interface NeedTab {
  slug: CollectionSlug;
  pillLabel: string;
  objectiveTag: string;
  highlightNote: string;
  anchorHref: string;
  steps: RoutineStep[];
}

const NEED_TABS: NeedTab[] = [
  {
    slug: 'minceur',
    pillLabel: 'PERTE DE POIDS',
    objectiveTag: 'Kit Amaigrissant · Routine perte de poids',
    highlightNote: 'Poudre détox, Thé Amaigrissant, Thé Ventre Plat & soins externes',
    anchorHref: '#gamme-minceur',
    steps: [
      {
        icon: Coffee,
        title: 'Infusion du matin',
        timing: 'Matin',
        description:
          'Déposez un sachet de Thé Amaigrissant dans de l’eau bouillie, laissez infuser 5 à 10 minutes et dégustez avant le petit-déjeuner.',
      },
      {
        icon: Leaf,
        title: 'Préparation Poudre Détox',
        timing: 'Journée',
        description:
          'Faites bouillir une cuillère à café de Poudre Minceur & Détox dans un demi-litre d’eau, laissez infuser puis filtrez.',
      },
      {
        icon: Droplets,
        title: 'Massage corporel ciblé',
        timing: 'Matin & Soir',
        description:
          'Massez pendant 5 minutes les zones souhaitées (ventre, bras, cuisses) avec la Crème Ventre Plat et l’Huile (formule VIP).',
      },
      {
        icon: Moon,
        title: 'Infusion du soir',
        timing: 'Avant le coucher',
        description:
          'Savourez votre Thé Ventre Plat en fin de journée pour compléter sereinement votre routine minceur.',
      },
    ],
  },
  {
    slug: 'ventre-plat',
    pillLabel: 'VENTRE PLAT',
    objectiveTag: 'Kit Ventre Plat · Cibler le ventre',
    highlightNote: 'Double ration de Thé Ventre Plat, poudre détox & soins ciblés',
    anchorHref: '#gamme-ventre-plat',
    steps: [
      {
        icon: Sun,
        title: 'Thé Ventre Plat du matin',
        timing: 'Matin',
        description:
          'Infusez un sachet de Thé Ventre Plat 5 à 10 minutes dans une tasse d’eau bouillie avant le premier repas.',
      },
      {
        icon: Leaf,
        title: 'Infusion Poudre Minceur & Détox',
        timing: 'Journée',
        description:
          'Préparez une cuillère à café de poudre dans 500 ml d’eau bouillie, laissez infuser et filtrez pour accompagner votre hydratation.',
      },
      {
        icon: Droplets,
        title: 'Soin de massage abdominal',
        timing: 'Matin & Soir',
        description:
          'Appliquez la Crème Ventre Plat en massage circulaire pendant 5 minutes (complétée par l’Huile Ventre Plat dans le Kit VIP).',
      },
      {
        icon: Moon,
        title: 'Second Thé Ventre Plat',
        timing: 'Soir',
        description:
          'Profitez des 2 sachets de Thé Ventre Plat inclus dans cette gamme pour maintenir une routine régulière matin et soir.',
      },
    ],
  },
  {
    slug: 'duo-nourrice',
    pillLabel: 'SOIN NOURRICE',
    objectiveTag: 'Duo Nourrice · Soins après la grossesse',
    highlightNote: '100 % soins externes (Crème + Huile), sans boisson à ingérer',
    anchorHref: '#gamme-duo-nourrice',
    steps: [
      {
        icon: Heart,
        title: 'Routine 100 % externe & douce',
        timing: 'Post-grossesse',
        description:
          'Conçue exclusivement avec des soins corporels externes, sans infusion à ingérer, pour respecter votre rythme après la grossesse.',
      },
      {
        icon: Sparkles,
        title: 'Massage à la Crème Ventre Plat',
        timing: 'Matin & Soir',
        description:
          'Appliquez délicatement la Crème Ventre Plat pendant 5 minutes en mouvements circulaires sur le ventre (hors cicatrice récente).',
      },
      {
        icon: Droplets,
        title: 'Soin à l’Huile Ventre Plat',
        timing: 'Matin & Soir',
        description:
          'L’Huile Ventre Plat en spray accompagne systématiquement les trois formules Duo Nourrice pour nourrir et compléter le massage.',
      },
      {
        icon: Leaf,
        title: '3 tailles de pot au choix',
        timing: 'Sur mesure',
        description:
          'Choisissez librement votre format de crème : Grande (VIP), Moyenne (Caviar) ou Petite (Simple), toujours avec l’huile incluse.',
      },
    ],
  },
];

export function NeedIdentificationSection() {
  const [activeTabSlug, setActiveTabSlug] = useState<CollectionSlug>('minceur');
  const [selectedVariantIdx, setSelectedVariantIdx] = useState<Record<CollectionSlug, number>>({
    minceur: 0,
    'ventre-plat': 0,
    'duo-nourrice': 0,
  });
  const { openDirectOrder } = useStore();

  const activeTab = NEED_TABS.find((t) => t.slug === activeTabSlug) ?? NEED_TABS[0];
  const tabKits = getProductsByCollection(activeTab.slug);
  const currentKitIdx = selectedVariantIdx[activeTab.slug] ?? 0;
  const activeKit = tabKits[currentKitIdx] ?? tabKits[0];

  const photoAspectClass =
    activeKit.collection === 'duo-nourrice'
      ? 'aspect-[11/12]'
      : activeKit.collection === 'ventre-plat'
      ? 'aspect-[4/3]'
      : 'aspect-square';

  return (
    <section
      id="collections"
      className="py-20 sm:py-28 bg-ivory border-t border-beige/70 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* EN-TÊTE CENTRÉ INSPIRÉ DU MODÈLE HOT VITA — STYLE AURA BOTANICA */}
        <div className="text-center max-w-3xl mx-auto">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-forest/65 mb-3">
            LA ROUTINE ZI STORE
          </p>
          <h2 className="font-serif text-[2.25rem] sm:text-5xl lg:text-[3.4rem] font-medium text-forest leading-[1.08] tracking-[-0.015em]">
            Commencez par le résultat
            <br />
            <span className="text-natural font-semibold">que vous voulez le plus</span>
          </h2>
          <p className="mt-4 text-sm sm:text-base text-forest/70 max-w-xl mx-auto leading-relaxed">
            Sélectionnez votre besoin ci-dessous pour découvrir votre routine étape par étape et
            visualiser le kit officiel adapté.
          </p>

          {/* 3 PILULES INTERACTIVES DE BESOIN (Perte de poids · Ventre plat · Soin nourrice) */}
          <div
            role="tablist"
            aria-label="Choisir votre objectif bien-être"
            className="mt-8 sm:mt-10 inline-flex flex-wrap items-center justify-center gap-2.5 sm:gap-3"
          >
            {NEED_TABS.map((tab) => {
              const isSelected = tab.slug === activeTab.slug;
              return (
                <button
                  key={tab.slug}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTabSlug(tab.slug)}
                  className={`rounded-full px-5 sm:px-7 py-3 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] transition-all duration-300 border ${
                    isSelected
                      ? 'bg-forest border-forest text-ivory shadow-botanical'
                      : 'bg-surface border-beige text-forest/80 hover:border-forest/45 hover:text-forest'
                  }`}
                >
                  {tab.pillLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* CONTENU INTERACTIF EN 2 COLONNES : ÉTAPES À GAUCHE + PHOTO DU KIT CONCERNÉ À DROITE */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab.slug}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.32, ease: 'easeOut' }}
            className="mt-12 sm:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-stretch"
          >
            {/* COLONNE GAUCHE — 4 CARTES D'ÉTAPES DE ROUTINE */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-4">
              {activeTab.steps.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="rounded-2xl bg-surface border border-beige/90 p-5 sm:p-6 shadow-botanical flex items-start gap-4 sm:gap-5 hover:border-forest/25 transition-colors"
                  >
                    <span className="w-12 h-12 sm:w-13 sm:h-13 rounded-full border border-forest/20 bg-ivory flex items-center justify-center text-forest shrink-0 mt-0.5">
                      <Icon className="w-5 h-5" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-serif text-xl sm:text-[1.35rem] font-semibold text-forest leading-snug">
                        {step.title}
                      </h3>
                      <div className="mt-2 flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-3">
                        <span className="inline-flex items-center self-start rounded-full bg-sagelight px-3 py-0.5 text-[11px] font-semibold text-forest whitespace-nowrap">
                          {step.timing}
                        </span>
                        <p className="text-[13px] sm:text-sm text-forest/75 leading-relaxed">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* COLONNE DROITE — PHOTO OFFICIELLE DU KIT CONCERNÉ (À LA PLACE DU CORPS HUMAIN) */}
            <div className="lg:col-span-6 flex flex-col">
              <div className="relative flex-1 rounded-[2rem] bg-sand/75 border border-beige p-5 sm:p-7 shadow-botanical-lg flex flex-col justify-between overflow-hidden">
                {/* Halo lumineux très doux façon studio travertin Aura Botanica */}
                <div
                  className="pointer-events-none absolute -top-20 right-[-15%] w-72 h-72 rounded-full opacity-60"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(250, 247, 241, 0.9) 0%, rgba(235, 227, 213, 0) 70%)',
                  }}
                  aria-hidden="true"
                />

                {/* Badge supérieur flottant (écho à la pilule supérieure du modèle) */}
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-5">
                  <span className="inline-flex items-center gap-2 rounded-full bg-surface/95 backdrop-blur-sm border border-beige px-4 py-1.5 text-xs font-medium text-forest shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-natural" aria-hidden="true" />
                    <span>{activeTab.objectiveTag}</span>
                  </span>
                  <span className="rounded-full bg-forest/10 px-3.5 py-1 text-[11px] font-semibold text-forest">
                    {activeKit.productCount} produits inclus
                  </span>
                </div>

                {/* Photographie officielle du kit sélectionné (fidèle, sans découpe ni reconstruction) */}
                <div className="relative z-10 flex-1 flex items-center justify-center my-1">
                  <div
                    className={`relative w-full max-w-[440px] ${photoAspectClass} rounded-[1.5rem] overflow-hidden bg-surface border border-beige/90 shadow-botanical`}
                  >
                    {activeKit.image && (
                      <Image
                        src={activeKit.image}
                        alt={activeKit.imageAlt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 46vw"
                        className="object-cover object-center transition-all duration-500"
                      />
                    )}
                  </div>
                </div>

                {/* Note de composition + sélecteur flottant des formules du besoin */}
                <div className="relative z-10 mt-5 space-y-4">
                  {/* Sélecteur flottant VIP / Caviar / Simple (écho au dock inférieur Hot Vita) */}
                  <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl sm:rounded-full bg-surface/95 backdrop-blur-md border border-beige p-1.5 shadow-sm">
                    {tabKits.map((kit, idx) => {
                      const active = idx === currentKitIdx;
                      const shortTier = kit.name
                        .replace('Kit Minceur ', '')
                        .replace('Kit Ventre Plat ', '')
                        .replace('Duo Nourrice ', '');
                      return (
                        <button
                          key={kit.id}
                          type="button"
                          onClick={() =>
                            setSelectedVariantIdx((prev) => ({
                              ...prev,
                              [activeTab.slug]: idx,
                            }))
                          }
                          className={`flex-1 min-w-[96px] rounded-xl sm:rounded-full px-3 sm:px-4 py-2 text-xs font-semibold transition-all ${
                            active
                              ? 'bg-forest text-ivory shadow-sm'
                              : 'text-forest/75 hover:text-forest hover:bg-ivory'
                          }`}
                        >
                          <span>{shortTier}</span>
                          <span className={`ml-1.5 text-[11px] ${active ? 'text-lightgreen' : 'text-forest/55'}`}>
                            {formatPriceFCFA(kit.price)}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Résumé & actions directes */}
                  <div className="rounded-2xl bg-surface/92 border border-beige/85 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                    <div className="min-w-0">
                      <p className="font-serif text-xl font-semibold text-forest leading-tight">
                        {activeKit.name}{' '}
                        <span className="font-sans text-sm font-bold text-natural ml-1">
                          · {formatPriceFCFA(activeKit.price)}
                        </span>
                      </p>
                      <p className="mt-1 text-xs text-forest/70 truncate">
                        {activeKit.composition.join(' · ')}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openDirectOrder(activeKit.id, 1)}
                        className="rounded-full bg-forest hover:bg-deep text-ivory px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors"
                      >
                        Commander
                      </button>
                      <Link
                        href={activeTab.anchorHref}
                        className="inline-flex items-center gap-1 rounded-full border border-forest/25 bg-ivory hover:border-forest text-forest px-4 py-2.5 text-[11px] font-semibold transition-colors"
                      >
                        <span>Voir la gamme</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
