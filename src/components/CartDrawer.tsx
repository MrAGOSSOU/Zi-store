'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatPriceFCFA } from '@/data/products';
import { useStore } from '@/context/StoreContext';
import { KitImageFrame } from './KitImageFrame';

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    closeCart,
    updateCartQuantity,
    removeFromCart,
    openCartCheckout,
  } = useStore();

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div
          className="fixed inset-0 z-[70] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Panier ZI STORE"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-deep/55 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative z-10 w-full max-w-md bg-surface h-full shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-mineral flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-forest" />
                <h2 className="font-serif text-xl font-semibold text-forest">
                  Votre panier ({cartCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Fermer le panier"
                className="p-2 rounded-full text-forest/70 hover:bg-offwhite hover:text-forest transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-offwhite border border-sage/25 flex items-center justify-center mb-4">
                    <ShoppingBag className="w-7 h-7 text-sage" />
                  </div>
                  <p className="font-serif text-xl font-semibold text-forest">
                    Votre panier est vide
                  </p>
                  <p className="mt-2 text-sm text-forest/70 max-w-xs">
                    Explorez nos 7 kits bien-être naturel et ajoutez ceux qui accompagnent votre
                    routine.
                  </p>
                  <button
                    type="button"
                    onClick={closeCart}
                    className="mt-6 rounded-full bg-forest text-white px-6 py-3 text-sm font-semibold hover:bg-deep transition-colors"
                  >
                    Découvrir nos kits
                  </button>
                </div>
              ) : (
                cart.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="flex gap-4 p-3.5 rounded-2xl bg-offwhite border border-sage/20"
                  >
                    <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-white border border-sage/20 shrink-0">
                      <KitImageFrame
                        src={product.image}
                        alt={product.name}
                        kitName={product.name}
                        sizes="80px"
                        compact
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif text-base font-semibold text-forest truncate">
                          {product.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          aria-label={`Retirer ${product.name}`}
                          className="p-1 text-forest/45 hover:text-brandrose transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-natural font-medium mt-0.5">
                        {formatPriceFCFA(product.price)} / unité
                      </p>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-sage/35 bg-white px-1 py-0.5">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(product.id, quantity - 1)}
                            aria-label="Réduire la quantité"
                            className="p-1 text-forest hover:text-natural"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold text-forest">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(product.id, quantity + 1)}
                            aria-label="Augmenter la quantité"
                            className="p-1 text-forest hover:text-natural"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-bold text-forest">
                          {formatPriceFCFA(product.price * quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="px-6 py-5 border-t border-sage/25 bg-offwhite/70 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-forest/75">Sous-total estimatif</span>
                  <span className="text-xl font-bold text-forest">
                    {formatPriceFCFA(cartSubtotal)}
                  </span>
                </div>
                <p className="text-xs text-forest/65 leading-relaxed">
                  Paiement à la livraison. Les frais de livraison estimatifs seront calculés selon
                  votre ville à l’étape suivante.
                </p>
                <button
                  type="button"
                  onClick={openCartCheckout}
                  className="w-full rounded-full bg-forest text-white py-3.5 px-6 text-sm font-bold uppercase tracking-wider hover:bg-deep transition-colors shadow-sm"
                >
                  Valider ma commande
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
