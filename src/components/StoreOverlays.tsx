'use client';

import React from 'react';
import { CartDrawer } from './CartDrawer';
import { OrderModal } from './OrderModal';

export function StoreOverlays() {
  return (
    <>
      <CartDrawer />
      <OrderModal />
    </>
  );
}
