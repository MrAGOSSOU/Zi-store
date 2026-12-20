'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Heart, Leaf } from 'lucide-react';
import { PRODUCTS } from '@/data/products';
import { BotanicalStageLayers } from './BotanicalStageLayers';

function SilhouetteIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M8 4c.8 3.2 2 5 2 8s-1.8 5.2-2.5 8" />
      <path d="M16 4c-.8 3.2-2 5-2 8s1.8 5.2 2.5 8" />
      <path d="M8.5 14.5c2 1.2 5 1.2 7 0" />
    </svg>
  );
}

function DigestionIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 4v2.5c0 1.4-2.5 1.8-4 2.5-1.6.8-2.2 2.4-1.2 3.8.9 1.3 3.2 1.1 5.2 1.1 2.2 0 4.5.3 4.5 2.3 0 1.8-1.8 2.8-4.5 2.8-2.2 0-3.5-.7-3.5-2" />
    </svg>
  );
}

const HERO_BENEFITS = [
  { icon: Leaf, label: 'Brûle les graisses' },
  { icon: SilhouetteIcon, label: 'Affine la silhouette' },
  { icon: DigestionIcon, label: 'Améliore la digestion' },
  { icon: Heart, label: 'Bien-être au quotidien' },
];

export function HeroSection() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);

  const flagshipKit = PRODUCTS[0];

  useEffect(() => {
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mqMotion.matches);
    const onMotion = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mqMotion.addEventListener('change', onMotion);

    const checkDesktop = () => setIsDesktop(window.innerWidth >= 1024);
    checkDesktop();
    window.addEventListener('resize', checkDesktop);

    return () => {
      mqMotion.removeEventListener('change', onMotion);
      window.removeEventListener('resize', checkDesktop);
    };
  }, []);

  return (
    <section
      id="accueil"
      className="relative min-h-[92vh] lg:min-h-screen w-full overflow-hidden bg-[#0C2918] flex flex-col justify-between font-sans"
    >
      {/* SCÈNE MULTICOUCHE VALIDÉE (Fond vert profond, Halo, Feuillages animés, Socle, Produits stables) */}
      <BotanicalStageLayers reducedMotion={reducedMotion} isDesktop={isDesktop} />

      {/* CONTENU ÉDITORIAL & RÉASSURANCE — COMPOSÉ COMME LA CAPTURE DÉFINITIVE */}
      <div className="relative z-30 flex-1 flex flex-col justify-center max-w-[1380px] mx-auto w-full px-5 sm:px-8 lg:px-12 pt-24 pb-4 lg:pt-24 lg:pb-2">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-4 items-center">
          {/* COLONNE GAUCHE : Typographie sans-serif épaisse, moderne et fidèle à la référence */}
          <div className="lg:col-span-4 text-left">
            <h1 className="font-sans text-[2.5rem] sm:text-[3.2rem] lg:text-[3.35rem] xl:text-[3.95rem] font-extrabold text-white leading-[1.06] tracking-[-0.03em] drop-shadow-[0_6px_22px_rgba(3,14,8,0.45)]">
              Des
              <br />
              ingrédients purs.
              <br />
              Des résultats
              <br />
              <span className="text-[#DDEB62]">réels.</span>
            </h1>

            <p className="mt-5 font-sans text-[15px] sm:text-base font-normal text-white/90 leading-[1.55] max-w-[300px] drop-shadow-[0_2px_10px_rgba(3,14,8,0.35)]">
              Une nutrition naturelle et végétale pour accompagner votre bien-être au quotidien.
            </p>

            <div className="mt-7">
              <Link
                href="/#collections"
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#62A733] hover:bg-[#75BE3F] text-white font-sans px-7 py-3.5 text-sm sm:text-[15px] font-semibold tracking-wide transition-all shadow-[0_12px_28px_-6px_rgba(98,167,51,0.8)]"
              >
                <span>Découvrir nos kits</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* RECOMPOSITION VERTICALE MOBILE & TABLETTE (Produits bien visibles) */}
          <div className="lg:hidden relative mx-auto w-full max-w-[500px] aspect-[16/11.5] my-1">
            {/* Halo stable */}
            <div
              className="zi-halo-pulse absolute left-1/2 -translate-x-1/2 top-[1%] w-[62%] aspect-square rounded-full pointer-events-none"
              style={{
                border: '2.5px solid rgba(229, 248, 108, 0.94)',
                boxShadow:
                  '0 0 20px rgba(221, 235, 98, 0.72), inset 0 0 14px rgba(140, 175, 53, 0.45)',
              }}
            />
            {/* Feuillages & fleurs */}
            <div className="absolute left-[4%] bottom-[17%] w-[29%] pointer-events-none">
              <Image src="/images/hero/foliage-branch.webp" alt="" width={260} height={262} className="w-full h-auto block" />
            </div>
            <div className="absolute right-[9%] bottom-[27%] w-[24%] pointer-events-none">
              <Image src="/images/hero/yellow-flowers.webp" alt="" width={220} height={296} className="w-full h-auto block rotate-[10deg]" />
            </div>
            <div className="absolute right-[4%] bottom-[16%] w-[28%] pointer-events-none">
              <Image src="/images/hero/foliage-branch.webp" alt="" width={260} height={262} className="w-full h-auto block scale-x-[-1]" />
            </div>
            {/* Socle pierre moussue */}
            <div className="absolute left-[48%] -translate-x-1/2 bottom-[2%] w-[78%] pointer-events-none">
              <Image src="/images/hero/stone-pedestal.webp" alt="" width={700} height={225} priority className="w-full h-auto block" />
            </div>
            {/* Vrais produits ZI STORE (pleine netteté) */}
            <div
              className="absolute left-[48%] -translate-x-1/2 bottom-[19%] w-[86%] pointer-events-none"
              style={{ filter: 'drop-shadow(0 12px 18px rgba(3, 14, 8, 0.58))' }}
            >
              <Image
                src="/images/hero-kit-vip-hd.webp"
                alt="Gamme officielle ZI STORE"
                width={1637}
                height={855}
                priority
                unoptimized
                className="w-full h-auto block"
              />
            </div>
            {/* Agrumes frais bas droite */}
            <div className="absolute right-[4%] bottom-[2%] w-[26%] pointer-events-none">
              <Image src="/images/hero/citrus-accent.webp" alt="" width={260} height={248} className="w-full h-auto block" />
            </div>
          </div>

          {/* ESPACE CENTRAL RÉSERVÉ À LA SCÈNE PRODUITS DESKTOP */}
          <div className="hidden lg:block lg:col-span-5 min-h-[450px]" aria-hidden="true" />

          {/* COLONNE DROITE : Éléments de réassurance fidèles à la référence (sans aucune fausse note ni fausse stat) */}
          <div className="hidden lg:flex lg:col-span-3 flex-col items-end justify-center gap-7">
            {/* Badge circulaire bordure jaune végétal #DDEB62 */}
            <div className="w-[106px] h-[106px] rounded-full bg-[#0C2918]/80 backdrop-blur-md border-2 border-[#DDEB62] shadow-[0_0_24px_rgba(221,235,98,0.28)] flex flex-col items-center justify-center text-center p-2">
              <span className="font-sans text-[11px] font-bold uppercase tracking-[0.06em] leading-[1.2] text-white">
                Produits
                <br />
                naturels
              </span>
              <div className="mt-1.5 flex items-center justify-center gap-0.5 text-[#DDEB62]">
                <Leaf className="w-5 h-5 fill-[#8CAF35]/40 text-[#DDEB62]" />
              </div>
            </div>

            {/* Carte vitrée "Qualité sélectionnée" + lien authentique */}
            <div className="flex flex-col items-end gap-2.5">
              <div className="w-[196px] rounded-2xl bg-[#102F20]/72 backdrop-blur-md border border-[#8CAF35]/45 p-2.5 shadow-[0_16px_32px_-12px_rgba(0,0,0,0.55)] flex items-center gap-3">
                <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-[#173E27] border border-[#8CAF35]/35 shrink-0">
                  <Image
                    src="/images/hero-kit-vip-hd.webp"
                    alt={flagshipKit.name}
                    fill
                    unoptimized
                    className="object-contain p-1"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-sans text-[13px] font-semibold text-white leading-tight">
                    Qualité
                    <br />
                    sélectionnée
                  </p>
                </div>
              </div>

              <div className="text-right pr-1 space-y-0.5">
                <Link
                  href="/#bienfaits"
                  className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-[#DDEB62] hover:text-white transition-colors"
                >
                  <span>Nos engagements</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <p className="font-sans text-[11px] text-white/75">Paiement à la livraison</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* BARRE INFÉRIEURE HORIZONTALE DES 4 BÉNÉFICES (fidèle à la référence) */}
      <div className="relative z-30 max-w-5xl mx-auto w-full px-4 sm:px-6 pb-6 sm:pb-7">
        <div className="rounded-3xl sm:rounded-full bg-[#102F20]/76 backdrop-blur-xl border border-[#8CAF35]/45 px-4 py-3 sm:px-7 sm:py-3 shadow-[0_20px_46px_-14px_rgba(0,0,0,0.65)]">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-0 md:divide-x md:divide-white/20">
            {HERO_BENEFITS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center justify-start md:justify-center gap-2.5 md:px-4"
                >
                  <span className="w-9 h-9 rounded-full border border-[#DDEB62]/70 bg-[#143B24]/60 flex items-center justify-center text-[#DDEB62] shrink-0">
                    <Icon className="w-[18px] h-[18px]" />
                  </span>
                  <span className="font-sans text-xs sm:text-[13.5px] font-medium text-white leading-snug">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
