import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Palette Natural Luxury — Aura Botanica x ZI STORE
        ivory: 'var(--zi-ivory)', // #F4EFE6 — Lin chaud ensoleillé
        surface: 'var(--zi-surface)', // #FAF7F1 — Albâtre doux (cartes)
        sand: 'var(--zi-sand)', // #EBE3D5 — Travertin / Sable chaud
        mineral: 'var(--zi-beige)', // #DFD4C2 — Pierre & bordures subtiles
        beige: 'var(--zi-beige)', // #DFD4C2 — Travertin naturel
        forest: 'var(--zi-forest)', // #1E3A2B — Vert eucalyptus profond
        deep: 'var(--zi-deep)', // #12271C — Vert forêt sombre
        natural: 'var(--zi-eucalyptus)', // #4D6B47 — Vert olive / eucalyptus
        sage: '#7F9677', // Sauge organique
        sagelight: 'var(--zi-sage-soft)', // #E4EADF — Brume eucalyptus
        lightgreen: '#DCE6D4',
        offwhite: '#F4EFE6',
        amber: 'var(--zi-amber)', // #A68246 — Ambre doré / bambou
        brandrose: 'var(--zi-rose)', // #B8295B — Signature rose raffinée
        brandblush: 'var(--zi-blush)', // #F2E5E7 — Rose poudré discret
      },
      fontFamily: {
        serif: ['var(--font-cormorant)', 'Georgia', 'serif'],
        sans: ['var(--font-manrope)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        botanical: '0 14px 36px -22px rgba(25, 60, 41, 0.11)',
        'botanical-lg': '0 26px 60px -26px rgba(16, 47, 32, 0.16)',
      },
    },
  },
  plugins: [],
};

export default config;
