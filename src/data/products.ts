export type CollectionSlug = 'minceur' | 'ventre-plat' | 'duo-nourrice';

export interface IncludedProductDetail {
  name: string;
  role: string;
  format: string;
  image?: string;
}

export interface KitFaq {
  question: string;
  answer: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  collection: CollectionSlug;
  collectionLabel: string;
  price: number; // Prix officiel vérifié en FCFA
  compareAtPrice: number | null;
  discountPercent: number | null;
  productCount: number;
  featured: boolean;
  available: boolean;
  badge: string;
  creamSizeLabel?: string; // Spécifique Gamme Duo Nourrice (Grande / Moyenne / Petite)
  image: string | null;
  imageAlt: string;
  sourceFile: string | null;
  gallery: string[];
  shortDescription: string;
  description: string;
  composition: string[];
  includedProducts: IncludedProductDetail[];
  usageTips: string[];
  precautions: string[];
  specificFaqs: KitFaq[];
}

export interface CollectionInfo {
  slug: CollectionSlug;
  title: string;
  gammeTitle: string;
  shortTitle: string;
  needTitle: string;
  needDescription: string;
  subtitle: string;
  objectiveCardText: string;
  bannerIntro: string;
  description: string;
  image: string;
  anchorId: string;
  startingPrice: number;
  kitCount: number;
}

export const BRAND = {
  name: 'ZI STORE',
  slogan: 'Buvez Bio, Buvez Naturel',
  tagline: 'Votre bien-être, notre priorité',
  address: 'Fidjrossè, von Sinnoutin — Cotonou, Bénin',
  whatsappPrimary: '+229 01 94 83 99 93',
  whatsappWaMe: '2290194839993',
  whatsappSecondary: ['01 51 52 02 52', '01 41 42 39 36'],
  phone: '+229 01 94 83 99 93',
  tiktokHandle: 'zistore05',
  tiktokUrl: 'https://www.tiktok.com/@zistore05',
  logo: '/images/logo-zi-store.webp',
  currency: 'FCFA',
} as const;

export const PRODUCTS: Product[] = [
  {
    id: 'kit-minceur-vip',
    slug: 'kit-minceur-vip',
    name: 'Kit Minceur VIP',
    collection: 'minceur',
    collectionLabel: 'Gamme Minceur',
    price: 18500,
    compareAtPrice: null,
    discountPercent: null,
    productCount: 5,
    featured: true,
    available: true,
    badge: '5 PRODUITS',
    image: '/images/products/kit-minceur-vip.webp',
    imageAlt: 'Kit Minceur VIP officiel ZI STORE — 5 produits bien-être naturel',
    sourceFile: 'Image produit/Kit minceur VIP 18500 fcfa.jpeg',
    gallery: ['/images/products/kit-minceur-vip.webp'],
    shortDescription:
      'Formule complète de 5 produits réunissant poudre, deux thés, crème moyenne et huile.',
    description:
      'Le Kit Minceur VIP réunit 5 produits complémentaires pour accompagner votre routine minceur matin et soir : la Poudre Minceur & Détox, le Thé Amaigrissant, le Thé Ventre Plat, la Crème Ventre Plat moyenne et l’Huile Ventre Plat.',
    composition: [
      '1 Poudre Minceur & Détox',
      '1 Thé Amaigrissant',
      '1 Thé Ventre Plat',
      '1 Crème Ventre Plat moyenne',
      '1 Huile Ventre Plat',
    ],
    includedProducts: [
      {
        name: 'Poudre Minceur & Détox',
        role: 'Préparation végétale à faire bouillir, infuser puis filtrer.',
        format: '1 sachet kraft',
      },
      {
        name: 'Thé Amaigrissant',
        role: 'Infusion en sachets pour accompagner votre routine minceur.',
        format: '1 sachet kraft',
      },
      {
        name: 'Thé Ventre Plat',
        role: 'Infusion complémentaire matin avant le repas et soir avant le coucher.',
        format: '1 sachet kraft',
      },
      {
        name: 'Crème Ventre Plat moyenne',
        role: 'Soin corporel externe à appliquer en massage de 5 minutes matin et soir.',
        format: '1 pot moyen',
      },
      {
        name: 'Huile Ventre Plat',
        role: 'Huile de massage corporelle externe en spray.',
        format: '1 flacon spray',
      },
    ],
    usageTips: [
      'Thé Amaigrissant & Thé Ventre Plat : déposer un sachet dans de l’eau bouillie, transférer dans une tasse, laisser infuser 5 à 10 minutes, puis consommer avant le repas du matin et le soir avant le coucher.',
      'Poudre Minceur & Détox : mettre une cuillère à café de poudre dans un demi-litre d’eau à faire bouillir, laisser infuser, filtrer et consommer.',
      'Crème & Huile Ventre Plat : masser pendant 5 minutes les parties souhaitées (ventre, bras, cuisses) matin et soir.',
    ],
    precautions: [
      'À intégrer dans le cadre d’une alimentation variée, équilibrée et d’une bonne hydratation quotidienne.',
      'Déconseillé aux femmes enceintes ou allaitantes (privilégier la Gamme Duo Nourrice dédiée aux soins externes).',
      'Crème et huile : usage externe uniquement, éviter le contact avec les yeux.',
    ],
    specificFaqs: [
      {
        question: 'Quelle différence entre le Kit Minceur VIP et le Kit Minceur Caviar ?',
        answer:
          'Le Kit Minceur VIP (18 500 FCFA) contient 5 produits avec la Crème Ventre Plat moyenne et l’Huile Ventre Plat. Le Kit Minceur Caviar (14 000 FCFA) comprend 4 produits avec la Crème Ventre Plat petite, sans l’huile.',
      },
      {
        question: 'Comment s’effectue le paiement ?',
        answer:
          'Le règlement s’effectue à la livraison après confirmation de votre adresse et des frais définitifs par notre équipe ZI STORE.',
      },
    ],
  },
  {
    id: 'kit-minceur-caviar',
    slug: 'kit-minceur-caviar',
    name: 'Kit Minceur Caviar',
    collection: 'minceur',
    collectionLabel: 'Gamme Minceur',
    price: 14000,
    compareAtPrice: null,
    discountPercent: null,
    productCount: 4,
    featured: true,
    available: true,
    badge: '4 PRODUITS',
    image: '/images/products/kit-minceur-caviar.webp',
    imageAlt: 'Kit Minceur Caviar officiel ZI STORE — 4 produits',
    sourceFile: 'Image produit/Kit minceur caviar 14000 fcfa.jpeg',
    gallery: ['/images/products/kit-minceur-caviar.webp'],
    shortDescription:
      'Formule de 4 produits réunissant poudre, Thé Amaigrissant, Thé Ventre Plat et crème petite.',
    description:
      'Le Kit Minceur Caviar regroupe 4 produits essentiels pour votre routine minceur : la Poudre Minceur & Détox, le Thé Amaigrissant, le Thé Ventre Plat et la Crème Ventre Plat petite.',
    composition: [
      '1 Poudre Minceur & Détox',
      '1 Thé Amaigrissant',
      '1 Thé Ventre Plat',
      '1 Crème Ventre Plat petite',
    ],
    includedProducts: [
      {
        name: 'Poudre Minceur & Détox',
        role: 'Préparation végétale à infuser et filtrer.',
        format: '1 sachet kraft',
      },
      {
        name: 'Thé Amaigrissant',
        role: 'Infusion quotidienne en sachets.',
        format: '1 sachet kraft',
      },
      {
        name: 'Thé Ventre Plat',
        role: 'Infusion complémentaire matin et soir.',
        format: '1 sachet kraft',
      },
      {
        name: 'Crème Ventre Plat petite',
        role: 'Soin corporel externe format découverte pour massages quotidiens.',
        format: '1 petit pot',
      },
    ],
    usageTips: [
      'Thé Amaigrissant & Thé Ventre Plat : laisser infuser un sachet 5 à 10 minutes dans l’eau bouillie, à boire avant le repas du matin et le soir avant le coucher.',
      'Poudre Minceur & Détox : faire bouillir une cuillère à café dans un demi-litre d’eau, laisser infuser puis filtrer.',
      'Crème Ventre Plat : masser 5 minutes matin et soir sur les zones souhaitées.',
    ],
    precautions: [
      'Maintenir une alimentation équilibrée et une bonne hydratation au quotidien.',
      'Déconseillé aux femmes enceintes ou allaitantes.',
      'Conserver les sachets bien refermés à l’abri de l’humidité.',
    ],
    specificFaqs: [
      {
        question: 'L’Huile Ventre Plat est-elle incluse dans le Kit Minceur Caviar ?',
        answer:
          'Non, le Kit Minceur Caviar inclut 4 produits (Poudre, Thé Amaigrissant, Thé Ventre Plat et Crème petite). Pour bénéficier aussi de l’Huile Ventre Plat et de la crème moyenne, choisissez le Kit Minceur VIP.',
      },
    ],
  },
  {
    id: 'kit-ventre-plat-vip',
    slug: 'kit-ventre-plat-vip',
    name: 'Kit Ventre Plat VIP',
    collection: 'ventre-plat',
    collectionLabel: 'Gamme Ventre Plat',
    price: 18500,
    compareAtPrice: null,
    discountPercent: null,
    productCount: 5,
    featured: true,
    available: true,
    badge: '5 PRODUITS',
    image: '/images/products/kit-ventre-plat-vip.webp',
    imageAlt: 'Kit Ventre Plat VIP officiel ZI STORE — 5 produits',
    sourceFile: 'Image produit/Kit ventre plat VIP 18.500 fcfa.jpeg',
    gallery: ['/images/products/kit-ventre-plat-vip.webp'],
    shortDescription:
      'Formule complète de 5 produits avec 2 Thés Ventre Plat, poudre, crème moyenne et huile.',
    description:
      'Conçu pour accompagner votre routine dédiée au ventre, le Kit Ventre Plat VIP associe 2 Thés Ventre Plat, 1 Poudre Minceur & Détox, 1 Crème Ventre Plat moyenne et 1 Huile Ventre Plat.',
    composition: [
      '1 Poudre Minceur & Détox',
      '2 Thés Ventre Plat',
      '1 Crème Ventre Plat moyenne',
      '1 Huile Ventre Plat',
    ],
    includedProducts: [
      {
        name: '2 Thés Ventre Plat',
        role: 'Double dotation d’infusions dédiées à votre routine ventre plat.',
        format: '2 sachets kraft',
      },
      {
        name: 'Poudre Minceur & Détox',
        role: 'Poudre végétale à préparer en infusion filtrée.',
        format: '1 sachet kraft',
      },
      {
        name: 'Crème Ventre Plat moyenne',
        role: 'Soin corporel externe pour massages circulaires matin et soir.',
        format: '1 pot moyen',
      },
      {
        name: 'Huile Ventre Plat',
        role: 'Huile corporelle de massage externe en spray.',
        format: '1 flacon spray',
      },
    ],
    usageTips: [
      'Thé Ventre Plat : infuser un sachet dans une tasse d’eau bouillie pendant 5 à 10 minutes, matin avant le repas et soir avant le coucher.',
      'Poudre Minceur & Détox : faire bouillir une cuillère à café dans un demi-litre d’eau, laisser infuser puis filtrer.',
      'Crème & Huile Ventre Plat : masser 5 minutes sur le ventre et les zones souhaitées matin et soir.',
    ],
    precautions: [
      'Accompagner la routine d’une hydratation régulière tout au long de la journée.',
      'Déconseillé aux femmes enceintes ou allaitantes ; demander conseil à un professionnel de santé en cas de suivi médical.',
      'Soins externes : ne pas appliquer sur peau irritée et éviter le contact avec les yeux.',
    ],
    specificFaqs: [
      {
        question: 'Quelle différence entre la Gamme Ventre Plat et la Gamme Minceur ?',
        answer:
          'La Gamme Ventre Plat inclut 2 sachets de Thé Ventre Plat (sans Thé Amaigrissant), tandis que la Gamme Minceur combine 1 Thé Amaigrissant et 1 Thé Ventre Plat.',
      },
    ],
  },
  {
    id: 'kit-ventre-plat-caviar',
    slug: 'kit-ventre-plat-caviar',
    name: 'Kit Ventre Plat Caviar',
    collection: 'ventre-plat',
    collectionLabel: 'Gamme Ventre Plat',
    price: 14000,
    compareAtPrice: null,
    discountPercent: null,
    productCount: 4,
    featured: false,
    available: true,
    badge: '4 PRODUITS',
    image: '/images/products/kit-ventre-plat-caviar.webp',
    imageAlt: 'Kit Ventre Plat Caviar officiel ZI STORE — 4 produits',
    sourceFile: 'Image produit/Kit ventre plat caviar 14000 fcfa.jpeg',
    gallery: ['/images/products/kit-ventre-plat-caviar.webp'],
    shortDescription:
      'Formule de 4 produits associant 2 Thés Ventre Plat, poudre détox et crème petite.',
    description:
      'Le Kit Ventre Plat Caviar rassemble 4 produits dédiés à votre routine ventre plat : 2 Thés Ventre Plat, 1 Poudre Minceur & Détox et 1 Crème Ventre Plat petite.',
    composition: [
      '1 Poudre Minceur & Détox',
      '2 Thés Ventre Plat',
      '1 Crème Ventre Plat petite',
    ],
    includedProducts: [
      {
        name: '2 Thés Ventre Plat',
        role: 'Deux sachets d’infusions végétales pour accompagner votre routine.',
        format: '2 sachets kraft',
      },
      {
        name: 'Poudre Minceur & Détox',
        role: 'Préparation végétale à faire bouillir, infuser et filtrer.',
        format: '1 sachet kraft',
      },
      {
        name: 'Crème Ventre Plat petite',
        role: 'Soin de massage externe matin et soir.',
        format: '1 petit pot',
      },
    ],
    usageTips: [
      'Thé Ventre Plat : déposer un sachet dans de l’eau bouillie, laisser reposer 5 à 10 minutes et consommer matin et soir.',
      'Poudre Minceur & Détox : infuser une cuillère à café dans 500 ml d’eau bouillie, filtrer et consommer.',
      'Crème Ventre Plat : appliquer en massage pendant 5 minutes matin et soir.',
    ],
    precautions: [
      'Maintenir une bonne hydratation quotidienne.',
      'Déconseillé pendant la grossesse et l’allaitement.',
      'Usage externe exclusivement pour la crème.',
    ],
    specificFaqs: [
      {
        question: 'Comment choisir entre Ventre Plat VIP et Ventre Plat Caviar ?',
        answer:
          'Le Kit Ventre Plat Caviar (14 000 FCFA) inclut 4 produits avec la crème petite. Le Kit Ventre Plat VIP (18 500 FCFA) inclut 5 produits en ajoutant l’Huile Ventre Plat et une crème format moyen.',
      },
    ],
  },
  {
    id: 'duo-nourrice-vip',
    slug: 'duo-nourrice-vip',
    name: 'Duo Nourrice VIP',
    collection: 'duo-nourrice',
    collectionLabel: 'Gamme Duo Nourrice',
    price: 10500,
    compareAtPrice: null,
    discountPercent: null,
    productCount: 2,
    featured: true,
    available: true,
    badge: '2 PRODUITS',
    creamSizeLabel: 'Grande crème + Huile incluse',
    image: '/images/products/duo-nourrice-vip.webp',
    imageAlt: 'Duo Nourrice VIP officiel ZI STORE — 1 Crème Ventre Plat Grande et 1 Huile Ventre Plat',
    sourceFile: 'Image produit/Duo nourrice VIP 10.500fcfa.jpeg',
    gallery: ['/images/products/duo-nourrice-vip.webp'],
    shortDescription:
      'Duo grand format de 2 soins externes : 1 Crème Ventre Plat Grande et 1 Huile Ventre Plat.',
    description:
      'Sans infusion à ingérer, le Duo Nourrice VIP réunit la Crème Ventre Plat en grand format accompagnée de l’Huile Ventre Plat pour accompagner votre routine de soin corporel après la grossesse.',
    composition: ['1 Crème Ventre Plat Grande', '1 Huile Ventre Plat'],
    includedProducts: [
      {
        name: 'Crème Ventre Plat Grande',
        role: 'Grand format de soin de massage corporel externe matin et soir.',
        format: '1 grand pot',
      },
      {
        name: 'Huile Ventre Plat',
        role: 'Huile de massage corporelle externe en spray.',
        format: '1 flacon spray',
      },
    ],
    usageTips: [
      'Crème Ventre Plat : masser doucement pendant 5 minutes sur les zones ciblées (ventre, bras, cuisses) matin et soir.',
      'Huile Ventre Plat : appliquer en massage circulaire sur le ventre pendant quelques minutes, matin et soir.',
    ],
    precautions: [
      'Usage externe uniquement. Ne pas appliquer sur une cicatrice récente (ex. césarienne non cicatrisée) ni sur la poitrine pendant l’allaitement.',
      'Effectuer un test sur une petite zone de peau avant la première utilisation.',
    ],
    specificFaqs: [
      {
        question: 'Quelle différence entre Duo Nourrice VIP, Caviar et Simple ?',
        answer:
          'Les trois duos incluent l’Huile Ventre Plat. La différence réside dans la taille du pot de Crème Ventre Plat : Grande pour VIP (10 500 FCFA), Moyenne pour Caviar (6 500 FCFA) et Petite pour Simple (4 500 FCFA).',
      },
    ],
  },
  {
    id: 'duo-nourrice-caviar',
    slug: 'duo-nourrice-caviar',
    name: 'Duo Nourrice Caviar',
    collection: 'duo-nourrice',
    collectionLabel: 'Gamme Duo Nourrice',
    price: 6500,
    compareAtPrice: null,
    discountPercent: null,
    productCount: 2,
    featured: true,
    available: true,
    badge: '2 PRODUITS',
    creamSizeLabel: 'Crème moyenne + Huile incluse',
    image: '/images/products/duo-nourrice-caviar.webp',
    imageAlt: 'Duo Nourrice Caviar officiel ZI STORE — 1 Crème Ventre Plat Moyenne et 1 Huile Ventre Plat',
    sourceFile: 'Image produit/Duo nourrice caviar 6500.jpeg',
    gallery: ['/images/products/duo-nourrice-caviar.webp'],
    shortDescription:
      'Duo format moyen de 2 soins externes : 1 Crème Ventre Plat Moyenne et 1 Huile Ventre Plat.',
    description:
      'Pensé pour accompagner votre routine de soin corporel après la grossesse sans boisson à ingérer, le Duo Nourrice Caviar associe la Crème Ventre Plat Moyenne et l’Huile Ventre Plat.',
    composition: ['1 Crème Ventre Plat Moyenne', '1 Huile Ventre Plat'],
    includedProducts: [
      {
        name: 'Crème Ventre Plat Moyenne',
        role: 'Soin de massage corporel externe en format moyen, matin et soir.',
        format: '1 pot moyen',
      },
      {
        name: 'Huile Ventre Plat',
        role: 'Huile corporelle de massage externe en spray.',
        format: '1 flacon spray',
      },
    ],
    usageTips: [
      'Appliquer la Crème Ventre Plat en massant pendant 5 minutes les zones ciblées matin et soir.',
      'Compléter avec l’Huile Ventre Plat en massage doux matin et soir.',
    ],
    precautions: [
      'Usage externe uniquement. Éviter toute application sur peau irritée, cicatrice récente ou poitrine.',
      'Tenir hors de portée des jeunes enfants.',
    ],
    specificFaqs: [
      {
        question: 'L’Huile Ventre Plat est-elle incluse dans le Duo Nourrice Caviar ?',
        answer:
          'Oui, l’Huile Ventre Plat est présente dans les trois offres Duo Nourrice, accompagnée ici de la Crème Ventre Plat format moyen.',
      },
    ],
  },
  {
    id: 'duo-nourrice-simple',
    slug: 'duo-nourrice-simple',
    name: 'Duo Nourrice Simple',
    collection: 'duo-nourrice',
    collectionLabel: 'Gamme Duo Nourrice',
    price: 4500,
    compareAtPrice: null,
    discountPercent: null,
    productCount: 2,
    featured: false,
    available: true,
    badge: '2 PRODUITS',
    creamSizeLabel: 'Petite crème + Huile incluse',
    image: '/images/products/duo-nourrice-simple.webp',
    imageAlt: 'Duo Nourrice Simple officiel ZI STORE — 1 Crème Ventre Plat Petite et 1 Huile Ventre Plat',
    sourceFile: 'Image produit/Duo nourrice simple 4500 fcfa.jpeg',
    gallery: ['/images/products/duo-nourrice-simple.webp'],
    shortDescription:
      'Duo format découverte de 2 soins externes : 1 Crème Ventre Plat Petite et 1 Huile Ventre Plat.',
    description:
      'Format accessible de la Gamme Duo Nourrice, le Duo Nourrice Simple réunit 1 Crème Ventre Plat Petite et 1 Huile Ventre Plat pour une routine de soin corporel externe après la grossesse.',
    composition: ['1 Crème Ventre Plat Petite', '1 Huile Ventre Plat'],
    includedProducts: [
      {
        name: 'Crème Ventre Plat Petite',
        role: 'Soin corporel externe petit format pour massages quotidiens matin et soir.',
        format: '1 petit pot',
      },
      {
        name: 'Huile Ventre Plat',
        role: 'Huile corporelle de massage externe en spray.',
        format: '1 flacon spray',
      },
    ],
    usageTips: [
      'Masser pendant 5 minutes les zones souhaitées avec la Crème Ventre Plat, matin et soir.',
      'Appliquer l’Huile Ventre Plat en massage doux matin et soir.',
    ],
    precautions: [
      'Usage externe uniquement. Ne pas appliquer sur la poitrine ou sur une cicatrice récente.',
      'Conserver à température ambiante, à l’abri de la lumière directe.',
    ],
    specificFaqs: [
      {
        question: 'Quelle taille de crème est incluse dans le Duo Nourrice Simple ?',
        answer:
          'Le Duo Nourrice Simple (4 500 FCFA) comprend 1 Crème Ventre Plat Petite accompagnée de 1 Huile Ventre Plat.',
      },
    ],
  },
];

export const COLLECTIONS: CollectionInfo[] = [
  {
    slug: 'minceur',
    title: 'Collection Minceur',
    gammeTitle: 'GAMME MINCEUR',
    shortTitle: 'Minceur',
    needTitle: 'Je souhaite une routine minceur',
    needDescription:
      'Découvrez notre sélection de kits associant poudre et thés pour accompagner votre routine quotidienne.',
    subtitle:
      'Découvrez nos différentes compositions pour choisir le kit qui correspond à vos préférences.',
    objectiveCardText:
      'Découvrez notre sélection de kits associant poudre et thés pour accompagner votre routine quotidienne.',
    bannerIntro:
      'Deux kits complets réunissant Poudre Minceur & Détox, Thé Amaigrissant, Thé Ventre Plat et soins de massage pour accompagner votre routine minceur.',
    description:
      'Découvrez notre sélection de kits associant poudre et thés pour accompagner votre routine quotidienne.',
    image: '/images/products/kit-minceur-vip.webp',
    anchorId: 'gamme-minceur',
    startingPrice: 14000,
    kitCount: 2,
  },
  {
    slug: 'ventre-plat',
    title: 'Collection Ventre Plat',
    gammeTitle: 'GAMME VENTRE PLAT',
    shortTitle: 'Ventre Plat',
    needTitle: 'Je souhaite cibler mon ventre',
    needDescription:
      'Découvrez nos kits associant thés, poudre et soins corporels pour accompagner votre routine dédiée au ventre.',
    subtitle: 'Découvrez nos compositions dédiées à votre routine ventre plat.',
    objectiveCardText:
      'Découvrez nos kits associant thés, poudre et soins corporels pour accompagner votre routine dédiée au ventre.',
    bannerIntro:
      'Deux formules élaborées autour de 2 Thés Ventre Plat, de la Poudre Minceur & Détox et de nos soins corporels dédiés au ventre.',
    description:
      'Découvrez nos kits associant thés, poudre et soins corporels pour accompagner votre routine dédiée au ventre.',
    image: '/images/products/kit-ventre-plat-vip.webp',
    anchorId: 'gamme-ventre-plat',
    startingPrice: 14000,
    kitCount: 2,
  },
  {
    slug: 'duo-nourrice',
    title: 'Collection Duo Nourrice',
    gammeTitle: 'GAMME DUO NOURRICE',
    shortTitle: 'Duo Nourrice',
    needTitle: 'Je souhaite prendre soin de mon ventre après la grossesse',
    needDescription:
      'Découvrez notre sélection de duos associant crème et huile pour accompagner votre routine de soin du ventre après la grossesse.',
    subtitle: 'Des duos de soins pour accompagner votre routine corporelle après la grossesse.',
    objectiveCardText:
      'Découvrez notre sélection de duos associant crème et huile pour accompagner votre routine de soin du ventre après la grossesse.',
    bannerIntro:
      'Trois duos de soins externes associant Crème Ventre Plat (Grande, Moyenne ou Petite) et Huile Ventre Plat pour votre routine après la grossesse.',
    description:
      'Découvrez notre sélection de duos associant crème et huile pour accompagner votre routine de soin du ventre après la grossesse.',
    image: '/images/products/duo-nourrice-vip.webp',
    anchorId: 'gamme-duo-nourrice',
    startingPrice: 4500,
    kitCount: 3,
  },
];

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id || p.slug === id);
}

export function getCollectionBySlug(slug: string): CollectionInfo | undefined {
  return COLLECTIONS.find((c) => c.slug === slug);
}

export function getProductsByCollection(slug: CollectionSlug): Product[] {
  return PRODUCTS.filter((p) => p.collection === slug);
}

export function formatPriceFCFA(amount: number): string {
  return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} FCFA`;
}
