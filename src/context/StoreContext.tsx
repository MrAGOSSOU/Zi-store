'use client';

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { getProductById, Product } from '@/data/products';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface OrderModalSeed {
  items: CartItem[];
  source: 'direct' | 'cart';
}

interface StoreContextValue {
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (productId: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  orderModalSeed: OrderModalSeed | null;
  openDirectOrder: (productId: string, quantity?: number) => void;
  openCartCheckout: () => void;
  closeOrderModal: () => void;
  activeCollectionFilter: string;
  setActiveCollectionFilter: (slug: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orderModalSeed, setOrderModalSeed] = useState<OrderModalSeed | null>(null);
  const [activeCollectionFilter, setActiveCollectionFilter] = useState<string>('tous');

  const addToCart = useCallback((productId: string, quantity = 1) => {
    const product = getProductById(productId);
    if (!product) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: Math.min(20, i.quantity + quantity) }
            : i
        );
      }
      return [...prev, { product, quantity: Math.min(20, Math.max(1, quantity)) }];
    });
  }, []);

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId ? { ...i, quantity: Math.min(20, quantity) } : i
      )
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const openDirectOrder = useCallback((productId: string, quantity = 1) => {
    const product = getProductById(productId);
    if (!product) return;
    setIsCartOpen(false);
    setOrderModalSeed({
      items: [{ product, quantity: Math.min(20, Math.max(1, quantity)) }],
      source: 'direct',
    });
  }, []);

  const openCartCheckout = useCallback(() => {
    setIsCartOpen(false);
    if (cart.length === 0) {
      const fallback = getProductById('kit-minceur-vip');
      if (fallback) {
        setOrderModalSeed({ items: [{ product: fallback, quantity: 1 }], source: 'direct' });
      }
      return;
    }
    setOrderModalSeed({ items: cart, source: 'cart' });
  }, [cart]);

  const closeOrderModal = useCallback(() => setOrderModalSeed(null), []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      cartCount,
      cartSubtotal,
      isCartOpen,
      openCart: () => setIsCartOpen(true),
      closeCart: () => setIsCartOpen(false),
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      orderModalSeed,
      openDirectOrder,
      openCartCheckout,
      closeOrderModal,
      activeCollectionFilter,
      setActiveCollectionFilter,
    }),
    [
      cart,
      cartCount,
      cartSubtotal,
      isCartOpen,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      orderModalSeed,
      openDirectOrder,
      openCartCheckout,
      closeOrderModal,
      activeCollectionFilter,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
