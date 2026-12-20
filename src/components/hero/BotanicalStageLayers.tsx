'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';

interface BotanicalStageLayersProps {
  reducedMotion: boolean;
  isDesktop: boolean;
}

export function BotanicalStageLayers({
  reducedMotion,
  isDesktop,
}: BotanicalStageLayersProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [pageHidden, setPageHidden] = useState(false);

  // Pause propre des animations quand l'onglet est inactif
  useEffect(() => {
    const onVisibility = () => {
      const hidden = document.hidden;
      setPageHidden(hidden);
      if (hidden) {
        gsap.globalTimeline.pause();
      } else {
        gsap.globalTimeline.resume();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      gsap.globalTimeline.resume();
    };
  }, []);

  // Animations douces et indépendantes des feuillages et fleurs (produits, socle, cercle 100 % stables)
  useEffect(() => {
    if (reducedMotion || !stageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to('.zi-leaf-main-left', {
        rotation: 3.4,
        x: 4,
        skewX: 0.9,
        duration: 4.8,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });

      gsap.to('.zi-leaf-main-right', {
        rotation: -3.2,
        x: -4,
        skewX: -0.8,
        duration: 5.5,
        delay: 0.7,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });

      gsap.to('.zi-leaf-mid-left', {
        rotation: -4.1,
        x: 3,
        duration: 4.1,
        delay: 0.4,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });

      gsap.to('.zi-leaf-mid-right', {
        rotation: 3.9,
        x: -3,
        duration: 4.6,
        delay: 1.2,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });

      gsap.to('.zi-leaf-front-left', {
        rotation: 2.8,
        x: 2.5,
        duration: 4.3,
        delay: 0.2,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });

      gsap.to('.zi-flowers-right', {
        rotation: 2.4,
        x: 2.5,
        duration: 5.1,
        delay: 0.5,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });

      // Quelques feuilles discrètes qui traversent lentement l'arrière-plan (jamais devant les produits)
      const bgDrifters = [
        { selector: '.zi-bg-float-1', x: 260, y: 120, rot: 72, dur: 16.5, delay: 0 },
        { selector: '.zi-bg-float-2', x: 220, y: 150, rot: -84, dur: 18.8, delay: 5.5 },
        { selector: '.zi-bg-float-3', x: 240, y: 110, rot: 64, dur: 17.2, delay: 11.2 },
      ];

      bgDrifters.forEach((spec) => {
        const el = stageRef.current?.querySelector(spec.selector);
        if (!el) return;
        const tl = gsap.timeline({ repeat: -1, delay: spec.delay });
        tl.fromTo(
          el,
          { x: -30, y: -20, rotation: -12, opacity: 0 },
          {
            keyframes: [
              {
                x: spec.x * 0.35,
                y: spec.y * 0.25,
                rotation: spec.rot * 0.3,
                opacity: 0.38,
                duration: spec.dur * 0.28,
                ease: 'sine.out',
              },
              {
                x: spec.x * 0.72,
                y: spec.y * 0.68,
                rotation: spec.rot * 0.72,
                opacity: 0.32,
                duration: spec.dur * 0.42,
                ease: 'sine.inOut',
              },
              {
                x: spec.x,
                y: spec.y,
                rotation: spec.rot,
                opacity: 0,
                duration: spec.dur * 0.3,
                ease: 'sine.in',
              },
            ],
          }
        );
      });
    }, stageRef);

    return () => ctx.revert();
  }, [reducedMotion, isDesktop]);

  return (
    <div
      ref={stageRef}
      className={`absolute inset-0 overflow-hidden pointer-events-none select-none ${
        pageHidden ? 'zi-animations-paused' : ''
      }`}
      aria-hidden="true"
    >
      {/* ===================================================================== */}
      {/* COUCHE 1 : FOND VERT FORÊT PROFOND, LUMINEUX ET IMMERSIF             */}
      {/* ===================================================================== */}
      <div
        className="absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 62% at 48% 36%, #245B32 0%, #143A23 42%, #0C2918 74%, #071C10 100%)',
        }}
      >
        {/* Lumière douce provenant de l'arrière-plan haut-gauche (fidèle à la référence) */}
        <div
          className="zi-light-drift absolute -top-[16%] left-[12%] w-[46%] h-[58%] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(140, 175, 53, 0.32) 0%, rgba(82, 123, 60, 0.16) 46%, rgba(16, 47, 32, 0) 76%)',
            filter: 'blur(46px)',
          }}
        />

        {/* Lueur chaude verte derrière le centre des produits */}
        <div
          className="absolute left-[50%] top-[44%] -translate-x-1/2 -translate-y-1/2 w-[54%] h-[62%] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(140, 175, 53, 0.26) 0%, rgba(82, 123, 60, 0.1) 52%, rgba(16, 47, 32, 0) 75%)',
            filter: 'blur(40px)',
          }}
        />

        {/* Surface brillante vert sombre au sol + reflet chaud sous la pierre et les agrumes */}
        <div
          className="absolute inset-x-0 bottom-0 h-[23%]"
          style={{
            background:
              'linear-gradient(180deg, rgba(8, 28, 17, 0) 0%, rgba(18, 52, 31, 0.52) 42%, rgba(8, 24, 15, 0.94) 100%)',
          }}
        />
        <div
          className="hidden lg:block absolute left-[51%] bottom-0 -translate-x-1/2 w-[48%] h-[16%] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(176, 124, 52, 0.24) 0%, rgba(120, 96, 38, 0.1) 52%, transparent 78%)',
            filter: 'blur(18px)',
          }}
        />
      </div>

      {/* FEUILLES DISCRÈTES TRAVERSANT LENTEMENT L'ARRIÈRE-PLAN (Desktop uniquement) */}
      {!reducedMotion && isDesktop && (
        <div className="absolute inset-0 z-[3] overflow-hidden">
          <div className="zi-bg-float-1 absolute left-[18%] top-[16%] w-8 opacity-0 blur-[1.2px] will-change-transform">
            <Image
              src="/images/hero/single-leaf.webp"
              alt=""
              width={72}
              height={75}
              className="w-full h-auto block"
            />
          </div>
          <div className="zi-bg-float-2 absolute left-[58%] top-[10%] w-7 opacity-0 blur-[1.4px] will-change-transform">
            <Image
              src="/images/hero/single-leaf.webp"
              alt=""
              width={72}
              height={75}
              className="w-full h-auto block scale-x-[-1]"
            />
          </div>
          <div className="zi-bg-float-3 absolute left-[34%] top-[24%] w-7 opacity-0 blur-[1.1px] will-change-transform">
            <Image
              src="/images/hero/single-leaf.webp"
              alt=""
              width={72}
              height={75}
              className="w-full h-auto block rotate-45"
            />
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SCÈNE CENTRALE DESKTOP — PROPORTIONS FIDÈLES À LA CAPTURE DÉFINITIVE  */}
      {/* ===================================================================== */}
      <div className="relative w-full h-full max-w-[1440px] mx-auto">
        <div className="hidden lg:block absolute left-[50.5%] bottom-[11%] -translate-x-1/2 w-[66%] max-w-[920px] aspect-[16/10.4]">
          {/* --- GRAND CERCLE LUMINEUX JAUNE-VERT (Géométriquement stable, ne tourne pas) --- */}
          <div className="absolute inset-0 z-[6] flex items-center justify-center">
            {/* Aura lumineuse douce */}
            <div
              className="zi-halo-pulse absolute w-[63%] aspect-square rounded-full -top-[3%]"
              style={{
                background:
                  'radial-gradient(circle, rgba(221, 235, 98, 0.2) 0%, rgba(140, 175, 53, 0.14) 55%, rgba(16, 47, 32, 0) 74%)',
                filter: 'blur(24px)',
              }}
            />
            {/* Cercle net lumineux jaune-vert */}
            <div
              className="zi-halo-pulse absolute w-[57.5%] aspect-square rounded-full top-[1.5%]"
              style={{
                border: '3px solid rgba(229, 248, 108, 0.96)',
                boxShadow:
                  '0 0 26px rgba(221, 235, 98, 0.8), inset 0 0 20px rgba(140, 175, 53, 0.5)',
              }}
            />
          </div>

          {/* --- FEUILLAGES TROPICAUX & FLEURS JAUNES ANIMÉS INDÉPENDAMMENT --- */}
          <div className="absolute inset-0 z-[10]">
            {/* Feuillage luxuriant gauche */}
            <div
              className="zi-leaf-main-left absolute left-[9%] bottom-[16%] w-[31%] will-change-transform"
              style={{ transformOrigin: '86% 92%' }}
            >
              <Image
                src="/images/hero/foliage-branch.webp"
                alt=""
                width={480}
                height={484}
                priority
                className="w-full h-auto block drop-shadow-[0_12px_20px_rgba(5,20,11,0.5)]"
              />
            </div>

            {/* Feuille haute indépendante gauche */}
            <div
              className="zi-leaf-mid-left absolute left-[16%] bottom-[34%] w-[14%] will-change-transform"
              style={{ transformOrigin: '12% 92%' }}
            >
              <Image
                src="/images/hero/single-leaf.webp"
                alt=""
                width={260}
                height={270}
                className="w-full h-auto block -rotate-[46deg] drop-shadow-[0_10px_16px_rgba(5,20,11,0.45)]"
              />
            </div>

            {/* Fleurs jaunes autour des produits (droite) */}
            <div
              className="zi-flowers-right absolute right-[13%] bottom-[29%] w-[24%] will-change-transform"
              style={{ transformOrigin: '50% 96%' }}
            >
              <Image
                src="/images/hero/yellow-flowers.webp"
                alt=""
                width={380}
                height={512}
                priority
                className="w-full h-auto block rotate-[12deg] drop-shadow-[0_10px_18px_rgba(5,20,11,0.4)]"
              />
            </div>

            {/* Feuillage luxuriant droit */}
            <div
              className="zi-leaf-main-right absolute right-[8%] bottom-[15%] w-[30%] will-change-transform"
              style={{ transformOrigin: '14% 92%' }}
            >
              <Image
                src="/images/hero/foliage-branch.webp"
                alt=""
                width={480}
                height={484}
                priority
                className="w-full h-auto block scale-x-[-1] drop-shadow-[0_12px_20px_rgba(5,20,11,0.5)]"
              />
            </div>

            {/* Feuille brillante indépendante droite */}
            <div
              className="zi-leaf-mid-right absolute right-[11%] bottom-[25%] w-[15%] will-change-transform"
              style={{ transformOrigin: '12% 90%' }}
            >
              <Image
                src="/images/hero/single-leaf.webp"
                alt=""
                width={260}
                height={270}
                className="w-full h-auto block rotate-[24deg] drop-shadow-[0_8px_16px_rgba(5,20,11,0.45)]"
              />
            </div>
          </div>

          {/* --- SOCLE PIERRE MOUSSUE + PRODUITS OFFICIELS ZI STORE (100 % STABLES) --- */}
          <div className="absolute inset-0 z-[18]">
            {/* Ombre portée douce sous la pierre */}
            <div
              className="absolute left-[48%] -translate-x-1/2 bottom-[0%] w-[72%] h-[11%] rounded-full"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(3, 12, 7, 0.88) 0%, rgba(3, 12, 7, 0.35) 56%, transparent 100%)',
                filter: 'blur(12px)',
              }}
            />

            {/* Socle naturel en pierre avec mousse végétale */}
            <div className="absolute left-[47.5%] -translate-x-1/2 bottom-[2%] w-[68%]">
              <Image
                src="/images/hero/stone-pedestal.webp"
                alt=""
                width={1138}
                height={366}
                priority
                className="w-full h-auto block drop-shadow-[0_16px_26px_rgba(4,16,9,0.68)]"
              />
            </div>

            {/* Ombre de contact sous les produits */}
            <div
              className="absolute left-[48%] -translate-x-1/2 bottom-[18.5%] w-[66%] h-[7%] rounded-full"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(3, 12, 7, 0.85) 0%, rgba(3, 12, 7, 0.34) 58%, transparent 100%)',
                filter: 'blur(7px)',
              }}
            />

            {/* VÉRITABLES PRODUITS ZI STORE (Photo officielle Kit minceur VIP 18500.png sans perte — GRAND FORMAT DOMINANT & STABLE) */}
            <div
              className="absolute left-[48%] -translate-x-1/2 bottom-[19.5%] w-[78%]"
              style={{
                filter: 'drop-shadow(0 18px 26px rgba(3, 14, 8, 0.58))',
              }}
            >
              <Image
                src="/images/hero-kit-vip-hd.webp"
                alt="Gamme officielle ZI STORE : Poudre Minceur & Détox, Thé Amaigrissant, Thé Ventre Plat, Huile Ventre Plat et Crème Ventre Plat"
                width={1637}
                height={855}
                priority
                unoptimized
                className="w-full h-auto block"
              />
            </div>

            {/* Accent botanique agrumes frais + petite roche moussue (bas droite, fidèle à la référence) */}
            <div
              className="absolute right-[9.5%] bottom-[2.5%] w-[24.5%]"
              style={{
                filter: 'drop-shadow(0 14px 20px rgba(3, 14, 8, 0.65))',
              }}
            >
              <Image
                src="/images/hero/citrus-accent.webp"
                alt=""
                width={718}
                height={685}
                priority
                className="w-full h-auto block"
              />
            </div>
          </div>

          {/* --- FEUILLES PREMIER PLAN BAS GAUCHE DU SOCLE (oscillation douce indépendante) --- */}
          <div className="absolute inset-0 z-[25]">
            <div
              className="zi-leaf-front-left absolute left-[9.5%] bottom-[3.5%] w-[16.5%] will-change-transform"
              style={{ transformOrigin: '88% 88%' }}
            >
              <Image
                src="/images/hero/single-leaf.webp"
                alt=""
                width={260}
                height={270}
                className="w-full h-auto block -rotate-[74deg] drop-shadow-[0_12px_18px_rgba(4,15,8,0.58)]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
