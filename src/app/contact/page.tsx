import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { MapPin, MessageCircle, Phone, Truck } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { BRAND, formatPriceFCFA } from '@/data/products';
import { getDeliveryZonesFromDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact & Livraison | ZI STORE',
  description:
    'Contactez ZI STORE à Cotonou (Fidjrossè, von Sinnoutin) par téléphone, WhatsApp ou TikTok pour tout renseignement sur nos kits.',
};

export default async function ContactPage() {
  const zones = await getDeliveryZonesFromDb();

  return (
    <>
      <Header solidByDefault />
      <main className="pt-28 pb-20 bg-ivory min-h-screen">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-flex items-center rounded-full bg-sagelight px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-forest mb-4">
              Accompagnement client
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-forest">
              Contacter ZI STORE
            </h1>
            <p className="mt-3 text-base text-forest/75">
              Besoin d’un conseil pour choisir votre kit ou d’un suivi sur votre livraison ? Notre
              équipe vous répond rapidement.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl bg-surface border border-mineral p-7 shadow-botanical space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-sagelight text-forest flex items-center justify-center">
                <MessageCircle className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-xl font-semibold text-forest">WhatsApp Direct</h2>
              <p className="text-sm text-forest/75">{BRAND.whatsappPrimary}</p>
              <a
                href={`https://wa.me/${BRAND.whatsappWaMe}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full bg-forest text-ivory px-5 py-2.5 text-xs font-semibold hover:bg-deep transition-colors"
              >
                Démarrer une discussion
              </a>
            </div>

            <div className="rounded-2xl bg-surface border border-mineral p-7 shadow-botanical space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-sagelight text-forest flex items-center justify-center">
                <Phone className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-xl font-semibold text-forest">Téléphones</h2>
              <p className="text-sm text-forest/80 font-medium">{BRAND.whatsappPrimary}</p>
              <p className="text-xs text-forest/65">
                Lignes complémentaires : {BRAND.whatsappSecondary.join(' / ')}
              </p>
            </div>

            <div className="rounded-2xl bg-surface border border-mineral p-7 shadow-botanical space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-sagelight text-forest flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-xl font-semibold text-forest">Adresse &amp; Réseaux</h2>
              <p className="text-sm text-forest/80">{BRAND.address}</p>
              <a
                href={BRAND.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-xs font-semibold text-natural hover:text-forest underline underline-offset-4"
              >
                TikTok @{BRAND.tiktokHandle}
              </a>
            </div>
          </div>

          <section className="rounded-2xl bg-surface border border-mineral p-7 sm:p-9 shadow-botanical">
            <h2 className="font-serif text-2xl font-semibold text-forest flex items-center gap-2">
              <Truck className="w-5 h-5 text-forest" />
              Frais estimatifs de livraison au Bénin
            </h2>
            <p className="mt-2 text-sm text-forest/75">
              Les montants ci-dessous sont indicatifs et peuvent être ajustés selon le quartier
              exact avant validation finale avec vous.
            </p>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {zones.map((z) => (
                <div key={z.id} className="rounded-2xl bg-ivory border border-mineral p-4">
                  <p className="font-serif text-lg font-semibold text-forest">{z.label}</p>
                  <p className="mt-1 text-xl font-bold text-forest">
                    {formatPriceFCFA(z.estimated_fee)}
                  </p>
                  <p className="mt-1.5 text-xs text-forest/65">{z.note}</p>
                </div>
              ))}
            </div>
            <div className="mt-7">
              <Link
                href="/commander"
                className="inline-flex items-center rounded-full bg-forest text-ivory px-7 py-3 text-sm font-semibold hover:bg-deep transition-colors"
              >
                Passer une commande →
              </Link>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
