'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle2,
  Info,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  Truck,
} from 'lucide-react';
import { BRAND, formatPriceFCFA, getProductById, PRODUCTS } from '@/data/products';
import { DELIVERY_ZONES, DeliveryZone } from '@/data/delivery';
import { KitImageFrame } from './KitImageFrame';

interface ConfirmedOrder {
  orderNumber: string;
  items: Array<{
    productId: string;
    name: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }>;
  subtotal: number;
  estimatedDeliveryFee: number;
  estimatedTotal: number;
  status: string;
  city: string;
}

export function OrderPageForm({ initialKitSlug }: { initialKitSlug?: string }) {
  const initialProduct = (initialKitSlug && getProductById(initialKitSlug)) || PRODUCTS[0];

  const [selectedProductId, setSelectedProductId] = useState(initialProduct.id);
  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [sameAsPhone, setSameAsPhone] = useState(true);
  const [country, setCountry] = useState('Bénin');
  const [cityChoice, setCityChoice] = useState('Cotonou');
  const [customCity, setCustomCity] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [address, setAddress] = useState('');
  const [zones, setZones] = useState<DeliveryZone[]>(DELIVERY_ZONES);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);

  useEffect(() => {
    fetch('/api/delivery-zones')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.zones) && data.zones.length > 0) {
          setZones(data.zones);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (sameAsPhone) setWhatsapp(phone);
  }, [phone, sameAsPhone]);

  const selectedProduct = useMemo(
    () => getProductById(selectedProductId) ?? PRODUCTS[0],
    [selectedProductId]
  );

  const effectiveCity =
    cityChoice === 'Autres villes' ? customCity.trim() || 'Autres villes' : cityChoice;

  const subtotal = selectedProduct.price * quantity;
  const estimatedDeliveryFee = useMemo(() => {
    const match = zones.find((z) => z.city === cityChoice);
    if (match) return match.estimatedFee;
    const fallback = zones.find((z) => z.id === 'autres-villes');
    return fallback ? fallback.estimatedFee : 2000;
  }, [zones, cityChoice]);

  const estimatedTotal = subtotal + estimatedDeliveryFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (cityChoice === 'Autres villes' && customCity.trim().length < 2) {
      setErrorMessage('Veuillez préciser le nom de votre ville.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          whatsapp: (sameAsPhone ? phone : whatsapp).trim(),
          country: country.trim() || 'Bénin',
          city: effectiveCity,
          neighborhood: neighborhood.trim(),
          address: address.trim(),
          items: [{ productId: selectedProduct.id, quantity }],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const firstFieldError = data.fieldErrors
          ? Object.values(data.fieldErrors).flat()[0]
          : null;
        setErrorMessage(
          (typeof firstFieldError === 'string' && firstFieldError) ||
            data.error ||
            'Impossible d’enregistrer votre commande.'
        );
        return;
      }
      setConfirmedOrder(data.order as ConfirmedOrder);
    } catch {
      setErrorMessage('Erreur réseau. Veuillez vérifier votre connexion.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    const waText = `Bonjour ZI STORE, je viens de passer la commande ${confirmedOrder.orderNumber} (${quantity}x ${selectedProduct.name} — total estimatif ${formatPriceFCFA(confirmedOrder.estimatedTotal)}).`;
    return (
      <div className="rounded-3xl bg-white border border-sage/25 p-8 sm:p-12 shadow-botanical text-center max-w-2xl mx-auto space-y-5">
        <div className="w-16 h-16 rounded-full bg-lightgreen/80 text-natural mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-natural">
          Numéro de commande
        </p>
        <h2 className="font-serif text-3xl font-bold text-forest">{confirmedOrder.orderNumber}</h2>
        <p className="text-base text-forest/80 leading-relaxed max-w-lg mx-auto">
          Votre commande a bien été enregistrée. Notre équipe ZI STORE vous contactera prochainement
          pour confirmer les détails de votre livraison.
        </p>

        <div className="rounded-2xl bg-offwhite border border-sage/25 p-5 text-left space-y-2 text-sm max-w-md mx-auto">
          <div className="flex justify-between">
            <span>Kit choisi</span>
            <span className="font-semibold">
              {quantity} × {selectedProduct.name}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Sous-total</span>
            <span className="font-semibold">{formatPriceFCFA(confirmedOrder.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Livraison estimative ({confirmedOrder.city})</span>
            <span className="font-semibold">
              {formatPriceFCFA(confirmedOrder.estimatedDeliveryFee)}
            </span>
          </div>
          <div className="pt-2 border-t border-sage/25 flex justify-between text-base font-bold">
            <span>Total estimatif</span>
            <span className="text-natural">{formatPriceFCFA(confirmedOrder.estimatedTotal)}</span>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <a
            href={`https://wa.me/${BRAND.whatsappWaMe}?text=${encodeURIComponent(waText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-natural text-white px-6 py-3 text-sm font-semibold hover:bg-forest transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Écrire sur WhatsApp
          </a>
          <Link
            href="/"
            className="rounded-full border border-sage/40 px-6 py-3 text-sm font-semibold text-forest hover:bg-offwhite transition-colors"
          >
            Retour à l’accueil
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 rounded-3xl bg-white border border-sage/25 p-6 sm:p-8 shadow-botanical space-y-5"
      >
        <h2 className="font-serif text-2xl font-semibold text-forest">
          Vos informations de livraison
        </h2>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-2xl bg-brandblush border border-brandrose/30 px-4 py-3 text-sm text-brandrose flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end rounded-2xl bg-offwhite border border-sage/25 p-4">
          <div className="sm:col-span-8">
            <label htmlFor="page-kit" className="block text-xs font-semibold text-forest/80 mb-1.5">
              Kit sélectionné *
            </label>
            <select
              id="page-kit"
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full rounded-xl border border-sage/40 bg-white px-3.5 py-2.5 text-sm font-medium text-forest"
            >
              {PRODUCTS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.productCount} produits) — {formatPriceFCFA(p.price)}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-4">
            <label className="block text-xs font-semibold text-forest/80 mb-1.5">Quantité *</label>
            <div className="flex items-center justify-between rounded-xl border border-sage/40 bg-white px-2 py-1.5">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Diminuer la quantité"
                className="p-1.5 text-forest hover:bg-offwhite rounded-lg"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-sm font-bold text-forest">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                aria-label="Augmenter la quantité"
                className="p-1.5 text-forest hover:bg-offwhite rounded-lg"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="page-name" className="block text-xs font-semibold text-forest/80 mb-1.5">
              Nom et prénom *
            </label>
            <input
              id="page-name"
              type="text"
              required
              minLength={2}
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Ex. Aminata Houngbédji"
              className="w-full rounded-xl border border-sage/40 px-4 py-2.5 text-sm text-forest"
            />
          </div>

          <div>
            <label htmlFor="page-phone" className="block text-xs font-semibold text-forest/80 mb-1.5">
              Numéro de téléphone *
            </label>
            <input
              id="page-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+229 01 97 00 00 00"
              className="w-full rounded-xl border border-sage/40 px-4 py-2.5 text-sm text-forest"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="page-wa" className="block text-xs font-semibold text-forest/80">
                WhatsApp (si différent) *
              </label>
              <label className="inline-flex items-center gap-1.5 text-[11px] text-forest/70 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sameAsPhone}
                  onChange={(e) => setSameAsPhone(e.target.checked)}
                />
                Même numéro
              </label>
            </div>
            <input
              id="page-wa"
              type="tel"
              required
              disabled={sameAsPhone}
              value={sameAsPhone ? phone : whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="+229 01 97 00 00 00"
              className="w-full rounded-xl border border-sage/40 px-4 py-2.5 text-sm text-forest disabled:bg-offwhite"
            />
          </div>

          <div>
            <label htmlFor="page-country" className="block text-xs font-semibold text-forest/80 mb-1.5">
              Pays *
            </label>
            <input
              id="page-country"
              type="text"
              required
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full rounded-xl border border-sage/40 px-4 py-2.5 text-sm text-forest"
            />
          </div>

          <div>
            <label htmlFor="page-city" className="block text-xs font-semibold text-forest/80 mb-1.5">
              Ville *
            </label>
            <select
              id="page-city"
              value={cityChoice}
              onChange={(e) => setCityChoice(e.target.value)}
              className="w-full rounded-xl border border-sage/40 bg-white px-4 py-2.5 text-sm text-forest"
            >
              {zones.map((z) => (
                <option key={z.id} value={z.city}>
                  {z.label} — {formatPriceFCFA(z.estimatedFee)} (estimatif)
                </option>
              ))}
            </select>
          </div>

          {cityChoice === 'Autres villes' && (
            <div className="sm:col-span-2">
              <label htmlFor="page-custom-city" className="block text-xs font-semibold text-forest/80 mb-1.5">
                Nom de votre ville *
              </label>
              <input
                id="page-custom-city"
                type="text"
                required
                value={customCity}
                onChange={(e) => setCustomCity(e.target.value)}
                placeholder="Ex. Parakou, Bohicon, Ouidah..."
                className="w-full rounded-xl border border-sage/40 px-4 py-2.5 text-sm text-forest"
              />
            </div>
          )}

          <div>
            <label htmlFor="page-neigh" className="block text-xs font-semibold text-forest/80 mb-1.5">
              Quartier *
            </label>
            <input
              id="page-neigh"
              type="text"
              required
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
              placeholder="Ex. Fidjrossè, Godomey..."
              className="w-full rounded-xl border border-sage/40 px-4 py-2.5 text-sm text-forest"
            />
          </div>

          <div>
            <label htmlFor="page-addr" className="block text-xs font-semibold text-forest/80 mb-1.5">
              Adresse précise / Repère *
            </label>
            <input
              id="page-addr"
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Ex. Von pharmacie, maison portail vert..."
              className="w-full rounded-xl border border-sage/40 px-4 py-2.5 text-sm text-forest"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-forest text-white py-4 px-6 text-sm font-bold uppercase tracking-wider hover:bg-deep disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Enregistrement...
            </>
          ) : (
            <span>Valider ma commande (Paiement à la livraison)</span>
          )}
        </button>
      </form>

      {/* Colonne récapitulative */}
      <aside className="lg:col-span-5 rounded-3xl bg-forest text-white p-6 sm:p-8 shadow-botanical-lg space-y-5">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-lightgreen font-semibold">
          <Truck className="w-4 h-4" />
          <span>Récapitulatif de commande</span>
        </div>

        <div className="flex items-center gap-4 rounded-2xl bg-deep/60 border border-sage/25 p-3.5">
          <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-white shrink-0">
            <KitImageFrame
              src={selectedProduct.image}
              alt={selectedProduct.name}
              kitName={selectedProduct.name}
              sizes="80px"
              compact
              className="object-cover"
            />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-lightgreen">
              {selectedProduct.collectionLabel}
            </p>
            <p className="font-serif text-lg font-semibold text-white">{selectedProduct.name}</p>
            <p className="text-xs text-offwhite/75">{selectedProduct.productCount} produits inclus</p>
          </div>
        </div>

        <div className="space-y-2.5 text-sm">
          <div className="flex justify-between text-offwhite/85">
            <span>Prix unitaire</span>
            <span className="font-semibold text-white">{formatPriceFCFA(selectedProduct.price)}</span>
          </div>
          <div className="flex justify-between text-offwhite/85">
            <span>Quantité</span>
            <span className="font-semibold text-white">{quantity}</span>
          </div>
          <div className="flex justify-between text-offwhite/85">
            <span>Sous-total</span>
            <span className="font-semibold text-white">{formatPriceFCFA(subtotal)}</span>
          </div>
          <div className="flex justify-between text-offwhite/85">
            <span>Frais de livraison estimatifs ({effectiveCity})</span>
            <span className="font-semibold text-lightgreen">
              {formatPriceFCFA(estimatedDeliveryFee)}
            </span>
          </div>
          <div className="pt-3 border-t border-white/15 flex justify-between items-baseline">
            <span className="font-serif text-lg font-semibold">Total estimatif</span>
            <span className="text-2xl font-bold text-lightgreen">
              {formatPriceFCFA(estimatedTotal)}
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-deep/55 border border-sage/20 p-4 flex items-start gap-2.5 text-xs text-offwhite/80 leading-relaxed">
          <Info className="w-4 h-4 text-lightgreen shrink-0 mt-0.5" />
          <span>
            Montant estimatif uniquement. Après vérification de votre quartier, notre équipe vous
            confirme les frais de livraison définitifs avant expédition. Règlement à la livraison.
          </span>
        </div>
      </aside>
    </div>
  );
}
