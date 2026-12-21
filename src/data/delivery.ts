export interface DeliveryZone {
  id: string;
  label: string;
  city: string;
  estimatedFee: number;
  note: string;
}

export const DELIVERY_ZONES: DeliveryZone[] = [
  {
    id: 'cotonou',
    label: 'Cotonou',
    city: 'Cotonou',
    estimatedFee: 1000,
    note: 'Tarif standard estimatif — ajustable selon le quartier.',
  },
  {
    id: 'porto-novo',
    label: 'Porto-Novo',
    city: 'Porto-Novo',
    estimatedFee: 1300,
    note: 'Tarif standard estimatif — ajustable selon la zone précise.',
  },
  {
    id: 'abomey-calavi',
    label: 'Abomey-Calavi',
    city: 'Abomey-Calavi',
    estimatedFee: 1500,
    note: 'Tarif standard estimatif — ajustable selon le quartier.',
  },
  {
    id: 'autres-villes',
    label: 'Autres villes (Bénin)',
    city: 'Autres villes',
    estimatedFee: 2000,
    note: 'Expédition organisée — frais définitifs confirmés avant envoi.',
  },
];

export const ORDER_STATUSES = [
  'Nouvelle commande',
  'En attente de confirmation',
  'Confirmée',
  'En préparation',
  'En livraison',
  'Livrée',
  'Annulée',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export function getEstimatedDeliveryFee(cityOrZone: string): number {
  const normalized = cityOrZone.trim().toLowerCase();
  if (normalized === 'cotonou') return 1000;
  if (normalized === 'porto-novo' || normalized === 'porto novo') return 1300;
  if (normalized === 'abomey-calavi' || normalized === 'abomey calavi' || normalized === 'calavi') {
    return 1500;
  }
  return 2000;
}
