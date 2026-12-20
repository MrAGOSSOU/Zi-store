'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Lock, MapPin, MessageCircle, Phone, Truck } from 'lucide-react';
import { BRAND, COLLECTIONS, formatPriceFCFA, PRODUCTS } from '@/data/products';
import { DELIVERY_ZONES, DeliveryZone } from '@/data/delivery';

export function Footer() {
  const year = new Date().getFullYear();
  const [zones, setZones] = useState<DeliveryZone[]>(DELIVERY_ZONES);

  useEffect(() => {
    let active = true;
    fetch('/api/delivery-zones')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && Array.isArray(data.zones) && data.zones.length > 0) {
          setZones(data.zones);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <footer id="contact" className="bg-deep text-ivory pt-16 sm:pt-20 pb-10 border-t border-sagelight/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-14 border-b border-ivory/15">
          {/* Marque & Logo officiel */}
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="inline-flex items-center gap-3.5">
              <div className="relative w-14 h-14 rounded-full overflow-hidden ring-2 ring-brandrose/45 bg-surface shadow-md shrink-0">
                <Image
                  src={BRAND.logo}
                  alt="Logo officiel ZI STORE"
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="font-sans text-2xl font-extrabold tracking-tight text-ivory">
                  {BRAND.name}
                </p>
                <p className="text-xs uppercase tracking-[0.14em] text-sagelight">
                  {BRAND.slogan}
                </p>
              </div>
            </Link>

            <p className="text-sm text-ivory/80 leading-relaxed max-w-sm">
              Boutique officielle spécialisée dans les 7 kits de beauté et de bien-être naturel au
              Bénin. Commande simple avec paiement à la livraison.
            </p>

            <div className="space-y-2.5 text-sm text-ivory/85">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-sagelight shrink-0 mt-0.5" />
                <span>{BRAND.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-sagelight shrink-0" />
                <span>
                  {BRAND.whatsappPrimary} · {BRAND.whatsappSecondary.join(' / ')}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={`https://wa.me/${BRAND.whatsappWaMe}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-sagelight text-deep px-5 py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-ivory transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>
              <a
                href={BRAND.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-ivory/25 bg-ivory/10 px-4 py-2.5 text-xs font-semibold text-ivory hover:bg-ivory/20 transition-colors"
              >
                TikTok @{BRAND.tiktokHandle}
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-serif text-lg font-semibold text-ivory mb-4">Navigation</h3>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              <li>
                <Link href="/" className="hover:text-lightgreen transition-colors">
                  Accueil
                </Link>
              </li>
              <li>
                <Link href="/#collections" className="hover:text-lightgreen transition-colors">
                  Nos collections
                </Link>
              </li>
              <li>
                <Link href="/#tous-nos-kits" className="hover:text-lightgreen transition-colors">
                  Tous nos kits
                </Link>
              </li>
              <li>
                <Link href="/notre-univers" className="hover:text-lightgreen transition-colors">
                  Notre univers
                </Link>
              </li>
              <li>
                <Link href="/commander" className="hover:text-lightgreen transition-colors">
                  Commander
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-lightgreen transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-lightgreen transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Collections & Kits */}
          <div className="lg:col-span-3">
            <h3 className="font-serif text-lg font-semibold text-white mb-4">Nos collections</h3>
            <ul className="space-y-2.5 text-sm text-offwhite/85 mb-5">
              {COLLECTIONS.map((col) => (
                <li key={col.slug}>
                  <Link
                    href={`/collections/${col.slug}`}
                    className="flex items-center justify-between gap-2 font-medium hover:text-lightgreen transition-colors"
                  >
                    <span>{col.title}</span>
                    <span className="text-xs text-lightgreen/90">{col.kitCount} kits</span>
                  </Link>
                </li>
              ))}
            </ul>

            <p className="text-[11px] uppercase tracking-wider text-offwhite/55 mb-2">
              Accès rapide aux 7 kits
            </p>
            <ul className="space-y-1.5 text-xs text-offwhite/75">
              {PRODUCTS.map((product) => (
                <li key={product.id}>
                  <Link
                    href={`/produits/${product.slug}`}
                    className="flex items-center justify-between gap-2 hover:text-lightgreen transition-colors"
                  >
                    <span>{product.name}</span>
                    <span className="text-lightgreen/85">{formatPriceFCFA(product.price)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Livraison au Bénin (tarifs synchronisés avec l'admin) */}
          <div className="lg:col-span-3">
            <h3 className="font-serif text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Truck className="w-4 h-4 text-lightgreen" />
              Livraison (Bénin)
            </h3>
            <ul className="space-y-2 text-sm text-offwhite/80">
              {zones.map((zone) => (
                <li
                  key={zone.id}
                  className="flex items-center justify-between border-b border-white/10 pb-1.5"
                >
                  <span>{zone.label}</span>
                  <span className="font-semibold text-lightgreen">
                    {formatPriceFCFA(zone.estimatedFee)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-offwhite/65 leading-relaxed">
              Frais estimatifs ajustables selon le quartier exact. Montant définitif validé avec
              vous avant expédition. Paiement à la livraison.
            </p>
          </div>
        </div>

        {/* Bas de footer légal */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-offwhite/70">
          <p>© {year} {BRAND.name} — Tous droits réservés.</p>

          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link href="/conditions-generales" className="hover:text-lightgreen transition-colors">
              Conditions générales de vente
            </Link>
            <Link
              href="/politique-confidentialite"
              className="hover:text-lightgreen transition-colors"
            >
              Politique de confidentialité
            </Link>
            <Link href="/mentions-legales" className="hover:text-lightgreen transition-colors">
              Mentions légales
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-offwhite/55 hover:text-lightgreen transition-colors"
            >
              <Lock className="w-3 h-3" />
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
