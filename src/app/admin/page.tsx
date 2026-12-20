import React from 'react';
import type { Metadata } from 'next';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { getAuthenticatedAdminFromServerCookies } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Administration | ZI STORE',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const admin = await getAuthenticatedAdminFromServerCookies();

  return (
    <AdminDashboard
      initialAuthenticated={Boolean(admin)}
      initialUsername={admin?.username ?? ''}
    />
  );
}
