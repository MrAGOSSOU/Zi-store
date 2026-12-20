'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Info,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  Truck,
  X,
} from 'lucide-react';
import { BRAND, formatPriceFCFA, getProductById, PRODUCTS } from '@/data/products';
import { DELIVERY_ZONES, DeliveryZone } from '@/data/delivery';
import { useStore } from '@/context/StoreContext';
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

export function OrderModal() {
  const { orderModalSeed, closeOrderModal, clearCart } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [sameAsPhone, setSameAsPhone] = useState(true);
  const [country, setCountry] = useState('Bénin');
  const [cityChoice, setCityChoice] = useState('Cotonou');
  const [customCity, setCustomCity] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [address, setAddress] = useState('');

  // Pour commande directe : produit + quantité modifiables en direct
  const [selectedProductId, setSelectedProductId] = useState(PRODUCTS[0].id);
  const [directQuantity, setDirectQuantity] = useState(1);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZone[]>(DELIVERY_ZONES);

  const isCartMode = orderModalSeed?.source === 'cart' && (orderModalSeed.items.length ?? 0) > 1;

  useEffect(() => {
    if (!orderModalSeed) return;
    setErrorMessage(null);
    setConfirmedOrder(null);
    if (orderModalSeed.items.length > 0) {
      setSelectedProductId(orderModalSeed.items[0].product.id);
      setDirectQuantity(orderModalSeed.items[0].quantity);
    }
    fetch('/api/delivery-zones')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.zones) && data.zones.length > 0) {
          setDeliveryZones(data.zones);
        }
      })
      .catch(() => {});
  }, [orderModalSeed]);

  useEffect(() => {
    if (sameAsPhone) {
      setWhatsapp(phone);
    }
  }, [phone, sameAsPhone]);

  const effectiveItems = useMemo(() => {
    if (!orderModalSeed) return [];
    if (isCartMode) {
      return orderModalSeed.items;
    }
    const prod = getProductById(selectedProductId) ?? PRODUCTS[0];
    return [{ product: prod, quantity: directQuantity }];
  }, [orderModalSeed, isCartMode, selectedProductId, directQuantity]);

  const effectiveCity =
    cityChoice === 'Autres villes' ? customCity.trim() || 'Autres villes' : cityChoice;

  const subtotal = useMemo(
    () => effectiveItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [effectiveItems]
  );

  const estimatedDeliveryFee = useMemo(() => {
    const match = deliveryZones.find((z) => z.city === cityChoice);
    if (match) return match.estimatedFee;
    const fallback = deliveryZones.find((z) => z.id === 'autres-villes');
    return fallback ? fallback.estimatedFee : 2000;
  }, [deliveryZones, cityChoice]);

  const estimatedTotal = subtotal + estimatedDeliveryFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (cityChoice === 'Autres villes' && customCity.trim().length < 2) {
      setErrorMessage('Veuillez indiquer le nom de votre ville.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/orders', {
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
          items: effectiveItems.map((i) => ({
            productId: i.product.id,
            quantity: i.quantity,
          })),
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        const firstFieldError = payload.fieldErrors
          ? Object.values(payload.fieldErrors).flat()[0]
          : null;
        setErrorMessage(
          (typeof firstFieldError === 'string' && firstFieldError) ||
            payload.error ||
            'Impossible d’enregistrer votre commande. Veuillez vérifier les champs.'
        );
        return;
      }

      setConfirmedOrder(payload.order as ConfirmedOrder);
      if (orderModalSeed?.source === 'cart') {
        clearCart();
      }
    } catch {
      setErrorMessage('Erreur réseau. Veuillez vérifier votre connexion et réessayer.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappSummaryUrl = useMemo(() => {
    if (!confirmedOrder) return '#';
    const itemLines = confirmedOrder.items
      .map((i) => `- ${i.quantity}x ${i.name} (${formatPriceFCFA(i.lineTotal)})`)
      .join('\n');
    const text = [
      `Bonjour ZI STORE, je viens de passer la commande ${confirmedOrder.orderNumber} :`,
      itemLines,
      `Sous-total : ${formatPriceFCFA(confirmedOrder.subtotal)}`,
      `Livraison estimative (${confirmedOrder.city}) : ${formatPriceFCFA(confirmedOrder.estimatedDeliveryFee)}`,
      `Total estimatif : ${formatPriceFCFA(confirmedOrder.estimatedTotal)}`,
      `Merci de me confirmer le montant définitif de livraison.`,
    ].join('\n');
    return `https://wa.me/${BRAND.whatsappWaMe}?text=${encodeURIComponent(text)}`;
  }, [confirmedOrder]);

  return (
    <AnimatePresence>
      {orderModalSeed && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Formulaire de commande ZI STORE"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeOrderModal}
            className="fixed inset-0 bg-deep/65 backdrop-blur-sm"
          />

          {/* Modal container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.25 }}
            className="relative z-10 w-full max-w-3xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-sage/30 overflow-hidden my-auto max-h-[92dvh] flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-4 sm:px-8 sm:py-5 bg-forest text-white flex items-center justify-between gap-4 shrink-0">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-lightgreen font-semibold">
                  Paiement à la livraison · Bénin
                </p>
                <h2 className="font-serif text-xl sm:text-2xl font-semibold mt-0.5">
                  {confirmedOrder ? 'Commande enregistrée' : 'Finaliser votre commande'}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeOrderModal}
                aria-label="Fermer le formulaire de commande"
                className="p-2 rounded-full text-white/80 hover:bg-white/15 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="overflow-y-auto p-4 sm:p-8">
              {confirmedOrder ? (
                <div className="text-center py-4 space-y-5">
                  <div className="w-16 h-16 rounded-full bg-lightgreen/80 text-forest mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-9 h-9 text-natural" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-natural font-bold">
                      Numéro de suivi
                    </p>
                    <p className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-forest">
                      {confirmedOrder.orderNumber}
                    </p>
                  </div>
                  <p className="text-sm sm:text-base text-forest/80 max-w-lg mx-auto leading-relaxed">
                    Votre commande a bien été enregistrée. Notre équipe ZI STORE vous contactera
                    prochainement pour confirmer les détails de votre livraison.
                  </p>

                  <div className="max-w-md mx-auto rounded-2xl bg-offwhite border border-sage/25 p-5 text-left space-y-2.5 text-sm">
                    {confirmedOrder.items.map((item) => (
                      <div key={item.productId} className="flex justify-between gap-3">
                        <span className="text-forest/85">
                          {item.quantity} × {item.name}
                        </span>
                        <span className="font-semibold text-forest">
                          {formatPriceFCFA(item.lineTotal)}
                        </span>
                      </div>
                    ))}
                    <div className="pt-2.5 border-t border-sage/25 flex justify-between">
                      <span className="text-forest/70">Sous-total</span>
                      <span className="font-semibold text-forest">
                        {formatPriceFCFA(confirmedOrder.subtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-forest/70">
                        Livraison estimative ({confirmedOrder.city})
                      </span>
                      <span className="font-semibold text-forest">
                        {formatPriceFCFA(confirmedOrder.estimatedDeliveryFee)}
                      </span>
                    </div>
                    <div className="pt-2.5 border-t border-sage/25 flex justify-between text-base">
                      <span className="font-bold text-forest">Total estimatif</span>
                      <span className="font-bold text-natural">
                        {formatPriceFCFA(confirmedOrder.estimatedTotal)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                    <a
                      href={whatsappSummaryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-natural text-white px-6 py-3 text-sm font-semibold hover:bg-forest transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Confirmer sur WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={closeOrderModal}
                      className="rounded-full border border-sage/40 px-6 py-3 text-sm font-semibold text-forest hover:bg-offwhite transition-colors"
                    >
                      Retour à la boutique
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {errorMessage && (
                    <div
                      role="alert"
                      className="rounded-2xl bg-brandblush border border-brandrose/30 px-4 py-3 text-sm text-brandrose flex items-start gap-2.5"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {/* Sélection Produit & Quantité */}
                  <div className="rounded-2xl bg-offwhite border border-sage/25 p-4 sm:p-5">
                    <p className="text-xs uppercase tracking-[0.14em] font-bold text-natural mb-3">
                      Votre sélection ZI STORE
                    </p>

                    {isCartMode ? (
                      <div className="space-y-3">
                        {effectiveItems.map(({ product, quantity }) => (
                          <div
                            key={product.id}
                            className="flex items-center justify-between gap-3 text-sm"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-white border border-sage/20 shrink-0">
                                <KitImageFrame
                                  src={product.image}
                                  alt={product.name}
                                  kitName={product.name}
                                  sizes="48px"
                                  compact
                                  className="object-cover"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-semibold text-forest truncate">{product.name}</p>
                                <p className="text-xs text-forest/65">
                                  {quantity} × {formatPriceFCFA(product.price)}
                                </p>
                              </div>
                            </div>
                            <span className="font-bold text-forest whitespace-nowrap">
                              {formatPriceFCFA(product.price * quantity)}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                        <div className="sm:col-span-8">
                          <label
                            htmlFor="order-product"
                            className="block text-xs font-semibold text-forest/80 mb-1.5"
                          >
                            Kit choisi *
                          </label>
                          <select
                            id="order-product"
                            value={selectedProductId}
                            onChange={(e) => setSelectedProductId(e.target.value)}
                            className="w-full rounded-xl border border-sage/40 bg-white px-3.5 py-2.5 text-sm font-medium text-forest focus:outline-none focus:ring-2 focus:ring-natural"
                          >
                            {PRODUCTS.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} — {formatPriceFCFA(p.price)}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-4">
                          <label className="block text-xs font-semibold text-forest/80 mb-1.5">
                            Quantité *
                          </label>
                          <div className="flex items-center justify-between rounded-xl border border-sage/40 bg-white px-2 py-1.5">
                            <button
                              type="button"
                              onClick={() => setDirectQuantity((q) => Math.max(1, q - 1))}
                              aria-label="Diminuer la quantité"
                              className="p-1.5 text-forest hover:bg-offwhite rounded-lg"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="text-sm font-bold text-forest">{directQuantity}</span>
                            <button
                              type="button"
                              onClick={() => setDirectQuantity((q) => Math.min(20, q + 1))}
                              aria-label="Augmenter la quantité"
                              className="p-1.5 text-forest hover:bg-offwhite rounded-lg"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Coordonnées client */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="customer-name"
                        className="block text-xs font-semibold text-forest/80 mb-1.5"
                      >
                        Nom et prénom *
                      </label>
                      <input
                        id="customer-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={120}
                        placeholder="Ex. Aminata Houngbédji"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full rounded-xl border border-sage/40 bg-white px-4 py-2.5 text-sm text-forest placeholder:text-forest/40 focus:outline-none focus:ring-2 focus:ring-natural"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="customer-phone"
                        className="block text-xs font-semibold text-forest/80 mb-1.5"
                      >
                        Téléphone *
                      </label>
                      <input
                        id="customer-phone"
                        type="tel"
                        required
                        placeholder="Ex. +229 01 97 00 00 00"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-xl border border-sage/40 bg-white px-4 py-2.5 text-sm text-forest placeholder:text-forest/40 focus:outline-none focus:ring-2 focus:ring-natural"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="customer-whatsapp"
                          className="block text-xs font-semibold text-forest/80"
                        >
                          WhatsApp *
                        </label>
                        <label className="inline-flex items-center gap-1.5 text-[11px] text-forest/70 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={sameAsPhone}
                            onChange={(e) => setSameAsPhone(e.target.checked)}
                            className="rounded border-sage text-forest focus:ring-natural"
                          />
                          Même numéro
                        </label>
                      </div>
                      <input
                        id="customer-whatsapp"
                        type="tel"
                        required
                        disabled={sameAsPhone}
                        placeholder="Ex. +229 01 97 00 00 00"
                        value={sameAsPhone ? phone : whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        className="w-full rounded-xl border border-sage/40 bg-white px-4 py-2.5 text-sm text-forest placeholder:text-forest/40 disabled:bg-offwhite disabled:text-forest/65 focus:outline-none focus:ring-2 focus:ring-natural"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="customer-country"
                        className="block text-xs font-semibold text-forest/80 mb-1.5"
                      >
                        Pays *
                      </label>
                      <input
                        id="customer-country"
                        type="text"
                        required
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full rounded-xl border border-sage/40 bg-white px-4 py-2.5 text-sm text-forest focus:outline-none focus:ring-2 focus:ring-natural"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="customer-city"
                        className="block text-xs font-semibold text-forest/80 mb-1.5"
                      >
                        Ville / Zone de livraison *
                      </label>
                      <select
                        id="customer-city"
                        value={cityChoice}
                        onChange={(e) => setCityChoice(e.target.value)}
                        className="w-full rounded-xl border border-sage/40 bg-white px-4 py-2.5 text-sm text-forest focus:outline-none focus:ring-2 focus:ring-natural"
                      >
                        {deliveryZones.map((z) => (
                          <option key={z.id} value={z.city}>
                            {z.label} — {formatPriceFCFA(z.estimatedFee)} (estimatif)
                          </option>
                        ))}
                      </select>
                    </div>

                    {cityChoice === 'Autres villes' && (
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="customer-custom-city"
                          className="block text-xs font-semibold text-forest/80 mb-1.5"
                        >
                          Précisez votre ville *
                        </label>
                        <input
                          id="customer-custom-city"
                          type="text"
                          required
                          placeholder="Ex. Parakou, Bohicon, Ouidah, Lokossa..."
                          value={customCity}
                          onChange={(e) => setCustomCity(e.target.value)}
                          className="w-full rounded-xl border border-sage/40 bg-white px-4 py-2.5 text-sm text-forest placeholder:text-forest/40 focus:outline-none focus:ring-2 focus:ring-natural"
                        />
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="customer-neighborhood"
                        className="block text-xs font-semibold text-forest/80 mb-1.5"
                      >
                        Quartier *
                      </label>
                      <input
                        id="customer-neighborhood"
                        type="text"
                        required
                        placeholder="Ex. Fidjrossè, Akpakpa, Godomey..."
                        value={neighborhood}
                        onChange={(e) => setNeighborhood(e.target.value)}
                        className="w-full rounded-xl border border-sage/40 bg-white px-4 py-2.5 text-sm text-forest placeholder:text-forest/40 focus:outline-none focus:ring-2 focus:ring-natural"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="customer-address"
                        className="block text-xs font-semibold text-forest/80 mb-1.5"
                      >
                        Adresse précise / Repère *
                      </label>
                      <input
                        id="customer-address"
                        type="text"
                        required
                        placeholder="Ex. Von pharmacie, maison portail vert..."
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full rounded-xl border border-sage/40 bg-white px-4 py-2.5 text-sm text-forest placeholder:text-forest/40 focus:outline-none focus:ring-2 focus:ring-natural"
                      />
                    </div>
                  </div>

                  {/* Récapitulatif financier automatique */}
                  <div className="rounded-2xl bg-forest text-white p-5 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-lightgreen font-semibold mb-1">
                      <Truck className="w-4 h-4" />
                      <span>Récapitulatif de votre commande</span>
                    </div>

                    {!isCartMode && effectiveItems[0] && (
                      <>
                        <div className="flex justify-between text-sm text-white/85">
                          <span>Produit</span>
                          <span className="font-medium text-white">
                            {effectiveItems[0].product.name}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm text-white/85">
                          <span>Prix unitaire × Quantité</span>
                          <span className="font-medium text-white">
                            {formatPriceFCFA(effectiveItems[0].product.price)} ×{' '}
                            {effectiveItems[0].quantity}
                          </span>
                        </div>
                      </>
                    )}

                    <div className="flex justify-between text-sm text-white/85">
                      <span>Sous-total</span>
                      <span className="font-semibold text-white">{formatPriceFCFA(subtotal)}</span>
                    </div>

                    <div className="flex justify-between text-sm text-white/85">
                      <span>Frais de livraison estimatifs ({effectiveCity})</span>
                      <span className="font-semibold text-lightgreen">
                        {formatPriceFCFA(estimatedDeliveryFee)}
                      </span>
                    </div>

                    <div className="pt-3 mt-1 border-t border-white/15 flex justify-between items-baseline">
                      <span className="font-serif text-lg font-semibold">Total estimatif</span>
                      <span className="text-2xl font-bold text-lightgreen">
                        {formatPriceFCFA(estimatedTotal)}
                      </span>
                    </div>

                    <div className="pt-2 flex items-start gap-2 text-[11px] text-white/75 leading-relaxed">
                      <Info className="w-4 h-4 text-lightgreen shrink-0 mt-0.5" />
                      <span>
                        Les frais de livraison affichés sont estimatifs selon la ville. Après
                        vérification de votre quartier et adresse précise, notre équipe vous
                        contactera pour valider le montant définitif avant l’expédition. Paiement
                        uniquement à la livraison.
                      </span>
                    </div>
                  </div>

                  {/* Soumission */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-full bg-natural text-white py-4 px-6 text-sm font-bold uppercase tracking-wider hover:bg-forest disabled:opacity-60 transition-all shadow-botanical flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Enregistrement en cours...
                      </>
                    ) : (
                      <span>Confirmer ma commande (Paiement à la livraison)</span>
                    )}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
