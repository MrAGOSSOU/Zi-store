import React from 'react';
import { Header } from '@/components/Header';
import { HeroSection } from '@/components/hero/HeroSection';
import { NeedIdentificationSection } from '@/components/NeedIdentificationSection';
import { GammesCatalogSections } from '@/components/GammesCatalogSections';
import { OffersComparisonSection } from '@/components/OffersComparisonSection';
import { HowToOrderSection } from '@/components/HowToOrderSection';
import { ReassuranceContactSection } from '@/components/ReassuranceContactSection';
import { FaqSection } from '@/components/FaqSection';
import { Footer } from '@/components/Footer';

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        {/* Hero Section dynamique validée — verrouillée */}
        <HeroSection />

        {/* Section 1 — La Routine par besoin (Perte de poids · Ventre plat · Soin nourrice) */}
        <NeedIdentificationSection />

        {/* Sections 2, 3 & 4 — Les 7 kits officiels uniques par gamme */}
        <GammesCatalogSections />

        {/* Grille tarifaire comparative des 7 offres */}
        <OffersComparisonSection />

        {/* Parcours de commande & Réassurance */}
        <HowToOrderSection />
        <ReassuranceContactSection />

        {/* FAQ dynamique */}
        <FaqSection />
      </main>
      <Footer />
    </>
  );
}
