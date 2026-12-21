'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronDown, Menu, ShoppingBag, User, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { BRAND, formatPriceFCFA } from '@/data/products';
import { useStore } from '@/context/StoreContext';

const COLLECTION_ANCHORS = [
  {
    label: 'Gamme Minceur',
    sub: '2 compositions · Dès 14 000 FCFA',
    href: '/#gamme-minceur',
  },
  {
    label: 'Gamme Ventre Plat',
    sub: '2 compositions · Dès 14 000 FCFA',
    href: '/#gamme-ventre-plat',
  },
  {
    label: 'Gamme Duo Nourrice',
    sub: '3 compositions · Dès 4 500 FCFA',
    href: '/#gamme-duo-nourrice',
  },
];

interface HeaderProps {
  solidByDefault?: boolean;
}

export function Header({ solidByDefault = false }: HeaderProps) {
  const [scrolled, setScrolled] = useState(solidByDefault);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [collectionsMenuOpen, setCollectionsMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { cartCount, cartSubtotal, openCart, openDirectOrder } = useStore();

  useEffect(() => {
    if (solidByDefault) {
      setScrolled(true);
      return;
    }
    const handleScroll = () => {
      setScrolled(window.scrollY > 28);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [solidByDefault]);

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCollectionsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutsideClick);
    return () => document.removeEventListener('mousedown', onOutsideClick);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'botanical-glass-solid border-b border-beige/90 py-2.5 shadow-[0_8px_28px_-18px_rgba(25,60,41,0.16)]'
          : 'bg-transparent py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Logo officiel ZI STORE */}
        <Link
          href="/#accueil"
          className="flex items-center gap-3 group focus:outline-none"
          aria-label="ZI STORE Accueil"
        >
          <div
            className={`relative h-10 w-10 sm:h-11 sm:w-11 rounded-full overflow-hidden shrink-0 transition-transform duration-300 group-hover:scale-105 ${
              scrolled ? 'ring-1 ring-brandrose/35 bg-surface' : 'ring-1 ring-white/30 bg-white/10'
            }`}
          >
            <Image
              src={BRAND.logo}
              alt="Logo officiel ZI STORE"
              fill
              sizes="44px"
              className="object-cover"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span
              className={`font-serif text-xl sm:text-[1.45rem] font-semibold tracking-[0.06em] leading-none transition-colors ${
                scrolled ? 'text-forest' : 'text-white'
              }`}
            >
              {BRAND.name}
            </span>
            <span
              className={`text-[10px] tracking-[0.18em] uppercase mt-1 transition-colors ${
                scrolled ? 'text-forest/60' : 'text-white/75'
              }`}
            >
              Beauté &amp; Bien-être Naturel
            </span>
          </div>
        </Link>

        {/* Navigation centrale sobre & aérée */}
        <nav className="hidden lg:flex items-center gap-8" aria-label="Navigation principale">
          <Link
            href="/"
            className={`text-[13px] font-medium tracking-[0.04em] transition-colors ${
              scrolled ? 'text-forest/85 hover:text-forest' : 'text-white/90 hover:text-white'
            }`}
          >
            Accueil
          </Link>

          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setCollectionsMenuOpen(true)}
            onMouseLeave={() => setCollectionsMenuOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCollectionsMenuOpen((v) => !v)}
              aria-expanded={collectionsMenuOpen}
              className={`inline-flex items-center gap-1 text-[13px] font-medium tracking-[0.04em] transition-colors ${
                scrolled ? 'text-forest/85 hover:text-forest' : 'text-white/90 hover:text-white'
              }`}
            >
              <span>Nos collections</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  scrolled ? 'text-forest/60' : 'text-white/70'
                } ${collectionsMenuOpen ? 'rotate-180' : ''}`}
              />
            </button>

            <AnimatePresence>
              {collectionsMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.18 }}
                  className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-72 z-50"
                >
                  <div className="rounded-2xl bg-surface border border-beige shadow-botanical-lg p-2 divide-y divide-beige/55">
                    {COLLECTION_ANCHORS.map((col) => (
                      <Link
                        key={col.href}
                        href={col.href}
                        onClick={() => setCollectionsMenuOpen(false)}
                        className="block px-4 py-3 hover:bg-ivory rounded-xl transition-colors"
                      >
                        <p className="font-serif text-base font-semibold text-forest">{col.label}</p>
                        <p className="text-[11px] text-forest/60 mt-0.5">{col.sub}</p>
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            href="/#tous-nos-kits"
            className={`text-[13px] font-medium tracking-[0.04em] transition-colors ${
              scrolled ? 'text-forest/85 hover:text-forest' : 'text-white/90 hover:text-white'
            }`}
          >
            Tous nos kits
          </Link>

          <Link
            href="/notre-univers"
            className={`text-[13px] font-medium tracking-[0.04em] transition-colors ${
              scrolled ? 'text-forest/85 hover:text-forest' : 'text-white/90 hover:text-white'
            }`}
          >
            Notre univers
          </Link>

          <Link
            href="/contact"
            className={`text-[13px] font-medium tracking-[0.04em] transition-colors ${
              scrolled ? 'text-forest/85 hover:text-forest' : 'text-white/90 hover:text-white'
            }`}
          >
            Contact
          </Link>
        </nav>

        {/* Actions droite : Panier + Séparateur discret + Connexion */}
        <div className="flex items-center gap-2">
          <div
            className={`hidden sm:inline-flex items-center rounded-full border px-1.5 py-1 transition-all ${
              scrolled
                ? 'border-beige bg-surface/90'
                : 'border-[#8CAF35]/45 bg-[#102F20]/70 backdrop-blur-md'
            }`}
          >
            <button
              type="button"
              onClick={openCart}
              aria-label={`Ouvrir le panier (${cartCount} articles)`}
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                scrolled
                  ? 'text-forest hover:bg-ivory'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              <ShoppingBag className={`w-3.5 h-3.5 ${scrolled ? 'text-forest' : 'text-[#DDEB62]'}`} />
              <span>{formatPriceFCFA(cartSubtotal)}</span>
              {cartCount > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-brandrose text-white text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            <span
              className={`h-3.5 w-px mx-1 ${scrolled ? 'bg-beige' : 'bg-white/25'}`}
              aria-hidden="true"
            />

            <Link
              href="/admin"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                scrolled
                  ? 'text-forest/80 hover:text-forest hover:bg-ivory'
                  : 'text-white/90 hover:text-white hover:bg-white/10'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Connexion</span>
            </Link>
          </div>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Ouvrir le panier (${cartCount} articles)`}
            className={`sm:hidden relative p-2 rounded-full transition-colors ${
              scrolled ? 'text-forest hover:bg-beige/40' : 'text-white hover:bg-white/10'
            }`}
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brandrose text-white text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            className={`lg:hidden p-2 rounded-full transition-colors ${
              scrolled ? 'text-forest hover:bg-beige/40' : 'text-white hover:bg-white/10'
            }`}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Menu Mobile élégant en verre dépoli haute lisibilité */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className={`lg:hidden absolute top-full inset-x-0 backdrop-blur-xl border-b shadow-botanical-lg transition-colors ${
              scrolled
                ? 'bg-[#FAF7F1]/92 border-beige'
                : 'bg-[#0C2918]/72 border-white/15'
            }`}
          >
            <div className="px-6 py-5 flex flex-col gap-2">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`py-2.5 text-sm font-semibold border-b transition-colors ${
                  scrolled
                    ? 'text-forest border-beige/70'
                    : 'text-white border-white/15'
                }`}
              >
                Accueil
              </Link>

              <div
                className={`py-2.5 border-b ${
                  scrolled ? 'border-beige/70' : 'border-white/15'
                }`}
              >
                <p
                  className={`text-[10px] font-bold uppercase tracking-[0.2em] mb-2 ${
                    scrolled ? 'text-brandrose' : 'text-[#DDEB62]'
                  }`}
                >
                  Nos collections
                </p>
                <div className="pl-2 flex flex-col gap-1.5">
                  {COLLECTION_ANCHORS.map((col) => (
                    <Link
                      key={col.href}
                      href={col.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`py-1.5 font-serif text-base font-semibold flex items-center justify-between gap-3 transition-colors ${
                        scrolled
                          ? 'text-forest hover:text-natural'
                          : 'text-white hover:text-[#DDEB62]'
                      }`}
                    >
                      <span>{col.label}</span>
                      <span
                        className={`font-sans text-[11px] font-medium shrink-0 ${
                          scrolled ? 'text-forest/70' : 'text-white/80'
                        }`}
                      >
                        {col.sub}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              <Link
                href="/#tous-nos-kits"
                onClick={() => setMobileMenuOpen(false)}
                className={`py-2.5 text-sm font-semibold border-b transition-colors ${
                  scrolled
                    ? 'text-forest border-beige/70'
                    : 'text-white border-white/15'
                }`}
              >
                Tous nos kits
              </Link>
              <Link
                href="/notre-univers"
                onClick={() => setMobileMenuOpen(false)}
                className={`py-2.5 text-sm font-semibold border-b transition-colors ${
                  scrolled
                    ? 'text-forest border-beige/70'
                    : 'text-white border-white/15'
                }`}
              >
                Notre univers
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className={`py-2.5 text-sm font-semibold border-b transition-colors ${
                  scrolled
                    ? 'text-forest border-beige/70'
                    : 'text-white border-white/15'
                }`}
              >
                Contact
              </Link>
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className={`py-2 text-xs font-medium transition-colors ${
                  scrolled
                    ? 'text-forest/75 hover:text-forest'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                Connexion administrateur
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openDirectOrder('kit-minceur-vip', 1);
                }}
                className={`mt-2 w-full rounded-full py-3.5 text-xs font-bold uppercase tracking-[0.14em] transition-colors ${
                  scrolled
                    ? 'bg-forest text-ivory hover:bg-deep'
                    : 'bg-[#62A733] text-white hover:bg-[#75BE3F] shadow-[0_10px_24px_-6px_rgba(98,167,51,0.75)]'
                }`}
              >
                Commander un kit
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
