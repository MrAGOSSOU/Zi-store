'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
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
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Nous contacter sur WhatsApp (+229 94 83 99 93)"
      className="group fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white p-3.5 sm:pl-4 sm:pr-5 sm:py-3 shadow-[0_14px_30px_-8px_rgba(18,39,28,0.45)] ring-2 ring-white/85 transition-all duration-300 hover:scale-[1.04] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/50"
    >
      {/* Icône WhatsApp officielle */}
      <svg
        viewBox="0 0 32 32"
        fill="currentColor"
        className="w-6 h-6 shrink-0"
        aria-hidden="true"
      >
        <path d="M16.004 3C8.832 3 3 8.832 3 16.004c0 2.55.736 4.926 2.008 6.932L3.54 28.5l5.712-1.498A12.94 12.94 0 0 0 16.004 29C23.176 29 29 23.176 29 16.004 29 8.832 23.176 3 16.004 3Zm0 23.63a10.6 10.6 0 0 1-5.412-1.484l-.388-.23-3.39.888.904-3.304-.252-.402a10.57 10.57 0 0 1-1.63-5.662c0-5.858 4.766-10.624 10.624-10.624 2.838 0 5.506 1.106 7.512 3.112a10.557 10.557 0 0 1 3.112 7.512c0 5.858-4.766 10.624-10.624 10.624Zm5.826-7.956c-.32-.16-1.89-.932-2.182-1.038-.294-.108-.508-.16-.722.16-.214.32-.826 1.038-1.012 1.252-.186.214-.374.24-.694.08-.32-.16-1.35-.498-2.572-1.586-.952-.85-1.594-1.898-1.78-2.218-.186-.32-.02-.494.14-.654.144-.144.32-.374.48-.56.16-.186.214-.32.32-.534.108-.214.054-.4-.026-.56-.08-.16-.722-1.738-.988-2.378-.26-.624-.524-.54-.722-.55l-.614-.01c-.214 0-.56.08-.854.4-.294.32-1.12 1.094-1.12 2.668s1.148 3.094 1.308 3.308c.16.214 2.258 3.448 5.47 4.836.764.33 1.36.526 1.824.674.766.244 1.464.21 2.016.126.614-.092 1.89-.772 2.156-1.518.266-.748.266-1.388.186-1.518-.08-.134-.294-.214-.614-.374Z" />
      </svg>

      <span className="hidden sm:inline text-xs font-semibold tracking-wide whitespace-nowrap">
        WhatsApp
      </span>
    </a>
  );
}
