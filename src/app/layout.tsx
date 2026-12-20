import type { Metadata } from 'next';
import { Cormorant_Garamond, Manrope } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/context/StoreContext';
import { StoreOverlays } from '@/components/StoreOverlays';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  variable: '--font-cormorant',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://zistore.bj';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'ZI STORE — Beauté & Bien-être Naturel | Boutique Officielle',
  description:
    'Découvrez la boutique officielle ZI STORE : Gamme Minceur, Gamme Ventre Plat et Gamme Duo Nourrice. Commande simple avec paiement à la livraison au Bénin.',
  openGraph: {
    title: 'ZI STORE — Beauté & Bien-être Naturel',
    description:
      'Boutique officielle ZI STORE : 7 kits bien-être naturel, infusions végétales et soins corporels. Paiement à la livraison au Bénin.',
    type: 'website',
    locale: 'fr_BJ',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${cormorant.variable} ${manrope.variable}`}>
      <body className="font-sans bg-ivory text-forest selection:bg-brandblush selection:text-forest">
        <StoreProvider>
          {children}
          <StoreOverlays />
        </StoreProvider>
      </body>
    </html>
  );
}
