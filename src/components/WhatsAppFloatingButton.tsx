'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { useStore } from '@/context/StoreContext';

const WHATSAPP_NUMBER = '22994839993'; // +229 94 83 99 93
const PREFILLED_MESSAGE =
  "Bonjour, j'espère que vous allez bien. Je viens de votre site, et je suis vraiment intéressé par les produits que vous proposez.";

const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  PREFILLED_MESSAGE
)}`;

export function WhatsAppFloatingButton() {
  const pathname = usePathname();
  const { isCartOpen, orderModalSeed } = useStore();

  // Ne pas afficher dans l'espace admin ni par-dessus le panier ou la fenêtre de commande
  if (pathname?.startsWith('/admin') || isCartOpen || Boolean(orderModalSeed)) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.88 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.55, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40"
    >
      <div className="zi-wa-float group/wa relative flex items-center">
        {/* Tooltip élégant au survol sur desktop */}
        <span
          aria-hidden="true"
          className="pointer-events-none hidden lg:inline-flex items-center gap-1.5 absolute right-full mr-3 whitespace-nowrap rounded-full bg-[#FAF7F1]/95 backdrop-blur-md border border-[#DFD4C2] px-3.5 py-1.5 text-[11px] font-medium text-[#1E3A2B] shadow-[0_10px_24px_-8px_rgba(18,39,28,0.28)] opacity-0 translate-x-2 group-hover/wa:opacity-100 group-hover/wa:translate-x-0 transition-all duration-300"
        >
          Besoin d&apos;un conseil ? Écrivez-nous
        </span>

        <motion.a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Nous contacter sur WhatsApp (+229 94 83 99 93)"
          whileHover={{ scale: 1.045, y: -2 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 360, damping: 22 }}
          className="peer group relative inline-flex items-center gap-3 rounded-full bg-gradient-to-br from-[#163324] via-[#1E3A2B] to-[#10261A] p-1.5 sm:pr-5 text-[#FAF7F1] border border-[#D7C39A]/45 shadow-[0_18px_38px_-10px_rgba(10,28,19,0.62),0_0_0_1px_rgba(255,255,255,0.08)_inset] backdrop-blur-xl focus:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/45 overflow-visible"
        >
          {/* Reflet satiné périodique sur la pilule */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
          >
            <span className="zi-wa-shimmer absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#F4EFE6]/30 to-transparent" />
          </span>

          {/* Médaillon WhatsApp lumineux avec double onde radar douce */}
          <span className="relative flex h-12 w-12 items-center justify-center rounded-full shrink-0">
            <span
              aria-hidden="true"
              className="zi-wa-ripple absolute inset-0 rounded-full bg-[#25D366]/45"
            />
            <span
              aria-hidden="true"
              className="zi-wa-ripple-delay absolute inset-0 rounded-full border border-[#DDEB62]/65"
            />

            <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#2EE070] via-[#25D366] to-[#149B54] text-white shadow-[0_6px_16px_-4px_rgba(37,211,102,0.75)] transition-transform duration-300 group-hover:rotate-[-8deg]">
              <svg
                viewBox="0 0 32 32"
                fill="currentColor"
                className="w-6 h-6"
                aria-hidden="true"
              >
                <path d="M16.004 3C8.832 3 3 8.832 3 16.004c0 2.55.736 4.926 2.008 6.932L3.54 28.5l5.712-1.498A12.94 12.94 0 0 0 16.004 29C23.176 29 29 23.176 29 16.004 29 8.832 23.176 3 16.004 3Zm0 23.63a10.6 10.6 0 0 1-5.412-1.484l-.388-.23-3.39.888.904-3.304-.252-.402a10.57 10.57 0 0 1-1.63-5.662c0-5.858 4.766-10.624 10.624-10.624 2.838 0 5.506 1.106 7.512 3.112a10.557 10.557 0 0 1 3.112 7.512c0 5.858-4.766 10.624-10.624 10.624Zm5.826-7.956c-.32-.16-1.89-.932-2.182-1.038-.294-.108-.508-.16-.722.16-.214.32-.826 1.038-1.012 1.252-.186.214-.374.24-.694.08-.32-.16-1.35-.498-2.572-1.586-.952-.85-1.594-1.898-1.78-2.218-.186-.32-.02-.494.14-.654.144-.144.32-.374.48-.56.16-.186.214-.32.32-.534.108-.214.054-.4-.026-.56-.08-.16-.722-1.738-.988-2.378-.26-.624-.524-.54-.722-.55l-.614-.01c-.214 0-.56.08-.854.4-.294.32-1.12 1.094-1.12 2.668s1.148 3.094 1.308 3.308c.16.214 2.258 3.448 5.47 4.836.764.33 1.36.526 1.824.674.766.244 1.464.21 2.016.126.614-.092 1.89-.772 2.156-1.518.266-.748.266-1.388.186-1.518-.08-.134-.294-.214-.614-.374Z" />
              </svg>
            </span>

            {/* Pastille de présence active */}
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#12271C]"
            >
              <span className="h-2 w-2 rounded-full bg-[#DDEB62] shadow-[0_0_8px_#DDEB62]" />
            </span>
          </span>

          {/* Libellé éditorial premium (desktop & tablette) */}
          <span className="relative hidden sm:flex flex-col text-left leading-tight pr-0.5">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D7C39A]">
              Conseillère ZI STORE
            </span>
            <span className="text-[13px] font-semibold text-[#FAF7F1] tracking-[0.01em] mt-0.5">
              Discuter sur WhatsApp
            </span>
          </span>
        </motion.a>
      </div>
    </motion.div>
  );
}
