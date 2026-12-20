import React from 'react';
import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { AboutSection } from '@/components/AboutSection';
import { WhyChooseSection } from '@/components/WhyChooseSection';
import { HowToOrderSection } from '@/components/HowToOrderSection';

export const metadata: Metadata = {
  title: 'Notre univers — Beauté & Bien-être Naturel | ZI STORE',
  description:
    'Découvrez l’univers ZI STORE à Cotonou : notre approche naturelle, nos trois collections de kits et nos engagements.',
};

export default function NotreUniversPage() {
  return (
    <>
      <Header solidByDefault />
      <main className="pt-20 bg-ivory min-h-screen">
        <AboutSection />
        <WhyChooseSection />
        <HowToOrderSection />
      </main>
      <Footer />
    </>
  );
}
