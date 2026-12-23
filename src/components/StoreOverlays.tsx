'use client';

import React from 'react';
import { CartDrawer } from './CartDrawer';
import { OrderModal } from './OrderModal';
import { WhatsAppFloatingButton } from './WhatsAppFloatingButton';

export function StoreOverlays() {
  return (
    <>
      <CartDrawer />
      <OrderModal />
      <WhatsAppFloatingButton />
    </>
  );
}
