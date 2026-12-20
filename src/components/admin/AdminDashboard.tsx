'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  HelpCircle,
  History,
  Loader2,
  Lock,
  LogOut,
  MessageCircle,
  MessageSquareQuote,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { BRAND, formatPriceFCFA } from '@/data/products';
import { ORDER_STATUSES, OrderStatus } from '@/data/delivery';

interface OrderItemLine {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

interface DeliveryHistoryItem {
  id: number;
  order_id: number;
  previous_fee: number | null;
  new_fee: number;
  reason: string | null;
  changed_by: string;
  changed_at: string;
}

interface StatusHistoryItem {
  id: number;
  order_id: number;
  previous_status: string | null;
  new_status: string;
  changed_by: string;
  changed_at: string;
}

interface AdminDeliveryZone {
  id: string;
  label: string;
  city: string;
  estimated_fee: number;
  note: string;
  updated_at: string;
}

interface AdminOrder {
  id: number;
  order_number: string;
  customer_name: string;
  phone: string;
  whatsapp: string;
  country: string;
  city: string;
  neighborhood: string;
  address: string;
  items: OrderItemLine[];
  primary_product_name: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
  estimated_delivery_fee: number;
  final_delivery_fee: number | null;
  estimated_total: number;
  final_total: number | null;
  status: OrderStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
  deliveryFeeHistory: DeliveryHistoryItem[];
  statusHistory?: StatusHistoryItem[];
}

interface OrderStats {
  totalOrders: number;
  newOrders: number;
  confirmedOrders: number;
  deliveredOrders: number;
  projectedRevenue: number;
}

interface FaqItem {
  id: number;
  question: string;
  answer: string;
  sort_order: number;
}

interface TestimonialItem {
  id: number;
  customer_name: string;
  city: string | null;
  rating: number | null;
  quote: string;
  verified: number;
  created_at: string;
}

const STATUS_BADGE_MAP: Record<string, string> = {
  'Nouvelle commande': 'bg-brandblush text-brandrose border-brandrose/30',
  'En attente de confirmation': 'bg-amber-50 text-amber-800 border-amber-200',
  Confirmée: 'bg-lightgreen text-forest border-natural/30',
  'En préparation': 'bg-sky-50 text-sky-800 border-sky-200',
  'En livraison': 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Livrée: 'bg-forest text-white border-forest',
  Annulée: 'bg-neutral-100 text-neutral-600 border-neutral-300',
};

interface AdminDashboardProps {
  initialAuthenticated?: boolean;
  initialUsername?: string;
}

export function AdminDashboard({
  initialAuthenticated = false,
  initialUsername = '',
}: AdminDashboardProps) {
  const [authChecking, setAuthChecking] = useState(false);
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [adminUser, setAdminUser] = useState<string>(initialUsername);
  const [csrfToken, setCsrfToken] = useState<string>('');

  // Login form
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Active tab
  const [activeTab, setActiveTab] = useState<'orders' | 'delivery' | 'faqs' | 'testimonials'>(
    'orders'
  );

  // Delivery zones config state
  const [deliveryZones, setDeliveryZones] = useState<AdminDeliveryZone[]>([]);
  const [zoneDrafts, setZoneDrafts] = useState<Record<string, { fee: string; note: string }>>({});
  const [savingZoneId, setSavingZoneId] = useState<string | null>(null);

  // Orders state
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [stats, setStats] = useState<OrderStats>({
    totalOrders: 0,
    newOrders: 0,
    confirmedOrders: 0,
    deliveredOrders: 0,
    projectedRevenue: 0,
  });
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tous');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Selected order drawer
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [editStatus, setEditStatus] = useState<OrderStatus>('Nouvelle commande');
  const [editFinalFee, setEditFinalFee] = useState<string>('');
  const [editFeeReason, setEditFeeReason] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [savingOrder, setSavingOrder] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // FAQs state
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [faqEditingId, setFaqEditingId] = useState<number | null>(null);
  const [faqQuestion, setFaqQuestion] = useState('');
  const [faqAnswer, setFaqAnswer] = useState('');
  const [savingFaq, setSavingFaq] = useState(false);

  // Testimonials state
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [tName, setTName] = useState('');
  const [tCity, setTCity] = useState('Cotonou');
  const [tRating, setTRating] = useState(5);
  const [tQuote, setTQuote] = useState('');
  const [savingTestimonial, setSavingTestimonial] = useState(false);

  const ensureCsrfToken = useCallback(async (): Promise<string> => {
    const res = await fetch('/api/admin/csrf', { cache: 'no-store' });
    const data = await res.json();
    const token = typeof data.csrfToken === 'string' ? data.csrfToken : '';
    setCsrfToken(token);
    return token;
  }, []);

  const fetchOrders = useCallback(async () => {
    setLoadingOrders(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter && statusFilter !== 'Tous') params.set('status', statusFilter);
      if (searchTerm.trim()) params.set('search', searchTerm.trim());
      if (fromDate) params.set('fromDate', fromDate);
      if (toDate) params.set('toDate', toDate);

      const res = await fetch(`/api/admin/orders?${params.toString()}`, {
        cache: 'no-store',
      });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
        if (data.stats) setStats(data.stats);
      }
    } finally {
      setLoadingOrders(false);
    }
  }, [statusFilter, searchTerm, fromDate, toDate]);

  const fetchFaqs = useCallback(async () => {
    const res = await fetch('/api/admin/faqs', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      setFaqs(data.faqs || []);
    }
  }, []);

  const fetchTestimonials = useCallback(async () => {
    const res = await fetch('/api/admin/testimonials', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      setTestimonials(data.testimonials || []);
    }
  }, []);

  const fetchDeliveryZones = useCallback(async () => {
    const res = await fetch('/api/admin/delivery-zones', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      const list: AdminDeliveryZone[] = data.zones || [];
      setDeliveryZones(list);
      const drafts: Record<string, { fee: string; note: string }> = {};
      list.forEach((z) => {
        drafts[z.id] = { fee: String(z.estimated_fee), note: z.note };
      });
      setZoneDrafts(drafts);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await ensureCsrfToken();
        const sessionRes = await fetch('/api/admin/session', { cache: 'no-store' });
        if (active && sessionRes.ok) {
          const data = await sessionRes.json();
          if (data.authenticated) {
            setAuthenticated(true);
            setAdminUser(data.admin?.username || 'admin');
          }
        }
      } finally {
        if (active) setAuthChecking(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [ensureCsrfToken]);

  useEffect(() => {
    if (!authenticated) return;
    fetchOrders();
    fetchDeliveryZones();
    fetchFaqs();
    fetchTestimonials();
  }, [authenticated, fetchOrders, fetchDeliveryZones, fetchFaqs, fetchTestimonials]);

  const openOrderDetail = (order: AdminOrder) => {
    setSelectedOrder(order);
    setEditStatus(order.status);
    setEditFinalFee(
      order.final_delivery_fee !== null
        ? String(order.final_delivery_fee)
        : String(order.estimated_delivery_fee)
    );
    setEditFeeReason('');
    setEditNotes(order.admin_notes || '');
    setFeedbackBanner(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    try {
      const token = csrfToken || (await ensureCsrfToken());
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': token,
        },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || 'Connexion impossible.');
        return;
      }
      setPassword('');
      setAuthenticated(true);
      setAdminUser(data.admin?.username || username);
    } catch {
      setLoginError('Erreur réseau lors de la connexion.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      const token = csrfToken || (await ensureCsrfToken());
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { 'X-CSRF-Token': token },
      });
    } finally {
      setAuthenticated(false);
      setOrders([]);
      setSelectedOrder(null);
      window.location.href = '/admin';
    }
  };

  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSavingOrder(true);
    setFeedbackBanner(null);

    try {
      const token = csrfToken || (await ensureCsrfToken());
      const parsedFee = editFinalFee.trim() === '' ? null : Number(editFinalFee);
      if (parsedFee !== null && (!Number.isInteger(parsedFee) || parsedFee < 0)) {
        setFeedbackBanner({
          type: 'error',
          message: 'Les frais de livraison définitifs doivent être un entier positif en FCFA.',
        });
        return;
      }

      const res = await fetch(`/api/admin/orders/${selectedOrder.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': token,
        },
        body: JSON.stringify({
          status: editStatus,
          finalDeliveryFee: parsedFee,
          deliveryFeeReason: editFeeReason.trim() || undefined,
          adminNotes: editNotes.trim() || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFeedbackBanner({
          type: 'error',
          message: data.error || 'Erreur lors de la mise à jour.',
        });
        return;
      }

      const updated: AdminOrder = data.order;
      setSelectedOrder(updated);
      setEditFeeReason('');
      setFeedbackBanner({
        type: 'success',
        message: 'Commande mise à jour et enregistrée avec succès.',
      });
      fetchOrders();
    } catch {
      setFeedbackBanner({
        type: 'error',
        message: 'Erreur réseau lors de la sauvegarde.',
      });
    } finally {
      setSavingOrder(false);
    }
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingFaq(true);
    setFeedbackBanner(null);
    try {
      const token = csrfToken || (await ensureCsrfToken());
      const res = await fetch('/api/admin/faqs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': token,
        },
        body: JSON.stringify({
          id: faqEditingId ?? undefined,
          question: faqQuestion.trim(),
          answer: faqAnswer.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedbackBanner({ type: 'error', message: data.error || 'FAQ invalide.' });
        return;
      }
      setFaqs(data.faqs || []);
      setFaqEditingId(null);
      setFaqQuestion('');
      setFaqAnswer('');
      setFeedbackBanner({ type: 'success', message: 'FAQ enregistrée.' });
    } finally {
      setSavingFaq(false);
    }
  };

  const handleDeleteFaq = async (id: number) => {
    const token = csrfToken || (await ensureCsrfToken());
    const res = await fetch(`/api/admin/faqs?id=${id}`, {
      method: 'DELETE',
      headers: { 'X-CSRF-Token': token },
    });
    if (res.ok) {
      const data = await res.json();
      setFaqs(data.faqs || []);
      setFeedbackBanner({ type: 'success', message: 'Question supprimée.' });
    }
  };

  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingTestimonial(true);
    setFeedbackBanner(null);
    try {
      const token = csrfToken || (await ensureCsrfToken());
      const res = await fetch('/api/admin/testimonials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': token,
        },
        body: JSON.stringify({
          customerName: tName.trim(),
          city: tCity.trim() || undefined,
          rating: tRating,
          quote: tQuote.trim(),
          verified: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedbackBanner({ type: 'error', message: data.error || 'Avis invalide.' });
        return;
      }
      setTestimonials(data.testimonials || []);
      setTName('');
      setTQuote('');
      setFeedbackBanner({ type: 'success', message: 'Avis client authentique publié.' });
    } finally {
      setSavingTestimonial(false);
    }
  };

  const handleSaveZone = async (zoneId: string) => {
    const draft = zoneDrafts[zoneId];
    if (!draft) return;
    const fee = Number(draft.fee);
    if (!Number.isInteger(fee) || fee < 0 || fee > 50000) {
      setFeedbackBanner({
        type: 'error',
        message: 'Le tarif de livraison doit être un entier positif en FCFA.',
      });
      return;
    }
    setSavingZoneId(zoneId);
    setFeedbackBanner(null);
    try {
      const token = csrfToken || (await ensureCsrfToken());
      const res = await fetch('/api/admin/delivery-zones', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': token,
        },
        body: JSON.stringify({
          id: zoneId,
          estimatedFee: fee,
          note: draft.note.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedbackBanner({
          type: 'error',
          message: data.error || 'Impossible de mettre à jour cette zone.',
        });
        return;
      }
      setDeliveryZones(data.zones || []);
      setFeedbackBanner({
        type: 'success',
        message: 'Tarif de livraison mis à jour sur toute la boutique.',
      });
    } finally {
      setSavingZoneId(null);
    }
  };

  const handleDeleteTestimonial = async (id: number) => {
    const token = csrfToken || (await ensureCsrfToken());
    const res = await fetch(`/api/admin/testimonials?id=${id}`, {
      method: 'DELETE',
      headers: { 'X-CSRF-Token': token },
    });
    if (res.ok) {
      const data = await res.json();
      setTestimonials(data.testimonials || []);
      setFeedbackBanner({ type: 'success', message: 'Avis supprimé.' });
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-offwhite flex items-center justify-center">
        <div className="flex items-center gap-3 text-forest">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm font-medium">Vérification de la session administrateur...</span>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-deep via-forest to-deep flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl border border-sage/30">
          <div className="flex flex-col items-center text-center mb-7">
            <div className="relative w-16 h-16 rounded-full overflow-hidden ring-2 ring-brandrose/40 shadow mb-4">
              <Image
                src={BRAND.logo}
                alt="Logo ZI STORE"
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-natural font-bold">
              <Lock className="w-3.5 h-3.5" />
              Espace sécurisé
            </span>
            <h1 className="mt-1 font-serif text-2xl font-semibold text-forest">
              Administration ZI STORE
            </h1>
            <p className="mt-2 text-xs text-forest/70">
              Gestion des commandes, validation des frais de livraison et administration du site.
            </p>
          </div>

          {loginError && (
            <div
              role="alert"
              className="mb-5 rounded-xl bg-brandblush border border-brandrose/30 px-4 py-3 text-xs text-brandrose flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-username"
                className="block text-xs font-semibold text-forest/80 mb-1.5"
              >
                Identifiant
              </label>
              <input
                id="admin-username"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-xl border border-sage/40 px-4 py-2.5 text-sm text-forest focus:outline-none focus:ring-2 focus:ring-natural"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-forest/80 mb-1.5"
              >
                Mot de passe
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-sage/40 px-4 py-2.5 text-sm text-forest focus:outline-none focus:ring-2 focus:ring-natural"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full rounded-full bg-forest text-white py-3.5 text-sm font-semibold hover:bg-deep disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
            >
              {loginLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Connexion...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  Se connecter
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="text-xs font-medium text-forest/65 hover:text-natural transition-colors"
            >
              ← Retour à la boutique ZI STORE
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-offwhite text-forest">
      {/* Topbar Admin */}
      <header className="sticky top-0 z-40 bg-forest text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative w-9 h-9 rounded-full overflow-hidden ring-2 ring-brandrose/50 bg-white">
              <Image
                src={BRAND.logo}
                alt="ZI STORE"
                fill
                sizes="36px"
                className="object-cover"
              />
            </div>
            <div>
              <p className="font-serif text-base font-semibold leading-none">ZI STORE · Admin</p>
              <p className="text-[11px] text-lightgreen mt-0.5">Connecté : {adminUser}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/"
              className="rounded-full border border-white/25 px-3 sm:px-3.5 py-1.5 text-xs font-medium text-white hover:bg-white/15 transition-colors whitespace-nowrap"
            >
              <span className="hidden sm:inline">Voir la </span>Boutique
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-brandrose px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-white transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Feedback global */}
        {feedbackBanner && (
          <div
            role="status"
            className={`rounded-2xl px-4 py-3 text-sm flex items-center justify-between gap-3 border ${
              feedbackBanner.type === 'success'
                ? 'bg-lightgreen/75 text-forest border-natural/30'
                : 'bg-brandblush text-brandrose border-brandrose/30'
            }`}
          >
            <div className="flex items-center gap-2">
              {feedbackBanner.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-natural" />
              ) : (
                <AlertCircle className="w-4 h-4 text-brandrose" />
              )}
              <span>{feedbackBanner.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedbackBanner(null)}
              aria-label="Fermer la notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Navigation par onglets */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all border ${
              activeTab === 'orders'
                ? 'bg-forest text-white border-forest shadow-sm'
                : 'bg-white text-forest border-sage/30 hover:border-natural'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            Commandes ({stats.totalOrders})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('delivery')}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all border ${
              activeTab === 'delivery'
                ? 'bg-forest text-white border-forest shadow-sm'
                : 'bg-white text-forest border-sage/30 hover:border-natural'
            }`}
          >
            <Truck className="w-4 h-4" />
            Livraison ({deliveryZones.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('faqs')}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all border ${
              activeTab === 'faqs'
                ? 'bg-forest text-white border-forest shadow-sm'
                : 'bg-white text-forest border-sage/30 hover:border-natural'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            FAQ ({faqs.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('testimonials')}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all border ${
              activeTab === 'testimonials'
                ? 'bg-forest text-white border-forest shadow-sm'
                : 'bg-white text-forest border-sage/30 hover:border-natural'
            }`}
          >
            <MessageSquareQuote className="w-4 h-4" />
            Avis vérifiés ({testimonials.length})
          </button>
        </div>

        {/* ONGLET COMMANDES */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            {/* Cartes KPI */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="rounded-2xl bg-white border border-sage/25 p-5">
                <p className="text-xs text-forest/65 font-medium">Total commandes</p>
                <p className="mt-1 font-serif text-2xl font-bold text-forest">
                  {stats.totalOrders}
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-sage/25 p-5">
                <p className="text-xs text-forest/65 font-medium">Nouvelles</p>
                <p className="mt-1 font-serif text-2xl font-bold text-brandrose">
                  {stats.newOrders}
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-sage/25 p-5">
                <p className="text-xs text-forest/65 font-medium">Confirmées / en cours</p>
                <p className="mt-1 font-serif text-2xl font-bold text-natural">
                  {stats.confirmedOrders}
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-sage/25 p-5">
                <p className="text-xs text-forest/65 font-medium">Livrées</p>
                <p className="mt-1 font-serif text-2xl font-bold text-forest">
                  {stats.deliveredOrders}
                </p>
              </div>
              <div className="col-span-2 lg:col-span-1 rounded-2xl bg-forest text-white p-5">
                <p className="text-xs text-lightgreen font-medium">Volume commandes</p>
                <p className="mt-1 font-serif text-xl font-bold">
                  {formatPriceFCFA(stats.projectedRevenue)}
                </p>
              </div>
            </div>

            {/* Filtres & recherche */}
            <div className="rounded-2xl bg-white border border-sage/25 p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-forest/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  placeholder="Rechercher par n°, nom, téléphone, ville, kit..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-xl border border-sage/35 pl-10 pr-4 py-2 text-sm text-forest focus:outline-none focus:ring-2 focus:ring-natural"
                />
              </div>

              <select
                aria-label="Filtrer par statut"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-sage/35 px-3.5 py-2 text-sm text-forest bg-white focus:outline-none focus:ring-2 focus:ring-natural"
              >
                <option value="Tous">Tous les statuts</option>
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-2">
                <input
                  type="date"
                  aria-label="Date de début"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="rounded-xl border border-sage/35 px-3 py-2 text-xs text-forest"
                />
                <span className="text-xs text-forest/50">au</span>
                <input
                  type="date"
                  aria-label="Date de fin"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="rounded-xl border border-sage/35 px-3 py-2 text-xs text-forest"
                />
              </div>

              <button
                type="button"
                onClick={fetchOrders}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-offwhite border border-sage/35 px-4 py-2 text-xs font-semibold text-forest hover:bg-lightgreen transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingOrders ? 'animate-spin' : ''}`} />
                Actualiser
              </button>
            </div>

            {/* Tableau des commandes */}
            <div className="rounded-3xl bg-white border border-sage/25 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-offwhite border-b border-sage/25 text-[11px] uppercase tracking-wider text-forest/70">
                      <th className="py-3.5 px-4">Commande</th>
                      <th className="py-3.5 px-4">Client</th>
                      <th className="py-3.5 px-4">Kit(s)</th>
                      <th className="py-3.5 px-4">Zone</th>
                      <th className="py-3.5 px-4">Livraison (Est. / Validé)</th>
                      <th className="py-3.5 px-4">Total</th>
                      <th className="py-3.5 px-4">Statut</th>
                      <th className="py-3.5 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sage/15 text-sm">
                    {orders.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-12 text-center text-forest/60">
                          Aucune commande ne correspond aux filtres sélectionnés.
                        </td>
                      </tr>
                    ) : (
                      orders.map((order) => {
                        const effectiveTotal = order.final_total ?? order.estimated_total;
                        return (
                          <tr
                            key={order.id}
                            className="hover:bg-offwhite/60 transition-colors cursor-pointer"
                            onClick={() => openOrderDetail(order)}
                          >
                            <td className="py-3.5 px-4">
                              <p className="font-bold text-forest">{order.order_number}</p>
                              <p className="text-[11px] text-forest/55">{order.created_at}</p>
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="font-semibold text-forest">{order.customer_name}</p>
                              <p className="text-xs text-forest/65">{order.phone}</p>
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="font-medium text-forest">{order.primary_product_name}</p>
                              <p className="text-xs text-forest/60">Qté totale : {order.quantity}</p>
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="font-medium text-forest">{order.city}</p>
                              <p className="text-xs text-forest/60">{order.neighborhood}</p>
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="text-xs text-forest/65">
                                Est. : {formatPriceFCFA(order.estimated_delivery_fee)}
                              </p>
                              {order.final_delivery_fee !== null ? (
                                <p className="text-xs font-bold text-natural">
                                  Validé : {formatPriceFCFA(order.final_delivery_fee)}
                                </p>
                              ) : (
                                <p className="text-[11px] italic text-amber-700">À valider</p>
                              )}
                            </td>
                            <td className="py-3.5 px-4 font-bold text-forest whitespace-nowrap">
                              {formatPriceFCFA(effectiveTotal)}
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`inline-block rounded-full border px-3 py-1 text-[11px] font-semibold whitespace-nowrap ${
                                  STATUS_BADGE_MAP[order.status] ||
                                  'bg-offwhite text-forest border-sage/30'
                                }`}
                              >
                                {order.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openOrderDetail(order);
                                }}
                                className="rounded-full bg-forest text-white px-3.5 py-1.5 text-xs font-semibold hover:bg-deep transition-colors"
                              >
                                Gérer
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ONGLET CONFIGURATION LIVRAISON */}
        {activeTab === 'delivery' && (
          <div className="rounded-3xl bg-white border border-sage/25 p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-forest">
                Tarifs estimatifs de livraison (Bénin)
              </h2>
              <p className="mt-1 text-sm text-forest/70">
                Ces frais estimatifs s’appliquent automatiquement dans le formulaire de commande,
                la page Contact et le pied de page. Vous restez libre d’ajuster les frais définitifs
                commande par commande après vérification du quartier.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {deliveryZones.map((zone) => {
                const draft = zoneDrafts[zone.id] || {
                  fee: String(zone.estimated_fee),
                  note: zone.note,
                };
                return (
                  <div
                    key={zone.id}
                    className="rounded-2xl bg-offwhite border border-sage/25 p-5 space-y-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-serif text-lg font-semibold text-forest">{zone.label}</h3>
                      <span className="text-xs font-bold text-natural">
                        Actuel : {formatPriceFCFA(zone.estimated_fee)}
                      </span>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-forest/80 mb-1">
                        Frais estimatif (FCFA)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={50000}
                        step={100}
                        value={draft.fee}
                        onChange={(e) =>
                          setZoneDrafts((prev) => ({
                            ...prev,
                            [zone.id]: { ...draft, fee: e.target.value },
                          }))
                        }
                        className="w-full rounded-xl border border-sage/40 bg-white px-3.5 py-2 text-sm font-semibold text-forest"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-forest/80 mb-1">
                        Précision affichée au client
                      </label>
                      <input
                        type="text"
                        value={draft.note}
                        onChange={(e) =>
                          setZoneDrafts((prev) => ({
                            ...prev,
                            [zone.id]: { ...draft, note: e.target.value },
                          }))
                        }
                        className="w-full rounded-xl border border-sage/40 bg-white px-3.5 py-2 text-xs text-forest"
                      />
                    </div>

                    <button
                      type="button"
                      disabled={savingZoneId === zone.id}
                      onClick={() => handleSaveZone(zone.id)}
                      className="rounded-full bg-forest text-white px-5 py-2 text-xs font-semibold hover:bg-deep disabled:opacity-60 transition-colors"
                    >
                      {savingZoneId === zone.id ? 'Enregistrement...' : 'Enregistrer ce tarif'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ONGLET FAQ */}
        {activeTab === 'faqs' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 rounded-3xl bg-white border border-sage/25 p-6 shadow-sm h-fit">
              <h2 className="font-serif text-xl font-semibold text-forest mb-4">
                {faqEditingId ? 'Modifier la question' : 'Ajouter une question FAQ'}
              </h2>
              <form onSubmit={handleSaveFaq} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-forest/80 mb-1.5">
                    Question *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={5}
                    value={faqQuestion}
                    onChange={(e) => setFaqQuestion(e.target.value)}
                    className="w-full rounded-xl border border-sage/40 px-3.5 py-2.5 text-sm text-forest focus:outline-none focus:ring-2 focus:ring-natural"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-forest/80 mb-1.5">
                    Réponse *
                  </label>
                  <textarea
                    required
                    minLength={10}
                    rows={5}
                    value={faqAnswer}
                    onChange={(e) => setFaqAnswer(e.target.value)}
                    className="w-full rounded-xl border border-sage/40 px-3.5 py-2.5 text-sm text-forest focus:outline-none focus:ring-2 focus:ring-natural"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={savingFaq}
                    className="flex-1 rounded-full bg-forest text-white py-2.5 px-5 text-sm font-semibold hover:bg-deep disabled:opacity-60"
                  >
                    {faqEditingId ? 'Mettre à jour' : 'Ajouter'}
                  </button>
                  {faqEditingId && (
                    <button
                      type="button"
                      onClick={() => {
                        setFaqEditingId(null);
                        setFaqQuestion('');
                        setFaqAnswer('');
                      }}
                      className="rounded-full border border-sage/40 px-4 py-2.5 text-sm text-forest"
                    >
                      Annuler
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-3">
              {faqs.map((faq) => (
                <div
                  key={faq.id}
                  className="rounded-2xl bg-white border border-sage/25 p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-serif text-base font-semibold text-forest">
                      {faq.question}
                    </h3>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setFaqEditingId(faq.id);
                          setFaqQuestion(faq.question);
                          setFaqAnswer(faq.answer);
                        }}
                        className="text-xs font-semibold text-natural hover:text-forest"
                      >
                        Modifier
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteFaq(faq.id)}
                        aria-label="Supprimer cette FAQ"
                        className="p-1 text-forest/45 hover:text-brandrose"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-forest/75 leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ONGLET AVIS CLIENTS AUTHENTIQUES */}
        {activeTab === 'testimonials' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 rounded-3xl bg-white border border-sage/25 p-6 shadow-sm h-fit">
              <h2 className="font-serif text-xl font-semibold text-forest mb-2">
                Publier un avis client authentique
              </h2>
              <p className="text-xs text-forest/65 mb-4">
                N’ajoutez ici que des témoignages réels reçus de vos clientes (ex. retours WhatsApp
                vérifiés).
              </p>
              <form onSubmit={handleAddTestimonial} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-forest/80 mb-1.5">
                    Nom de la cliente *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={tName}
                    onChange={(e) => setTName(e.target.value)}
                    placeholder="Ex. Nadège A."
                    className="w-full rounded-xl border border-sage/40 px-3.5 py-2.5 text-sm text-forest"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-forest/80 mb-1.5">
                      Ville
                    </label>
                    <input
                      type="text"
                      value={tCity}
                      onChange={(e) => setTCity(e.target.value)}
                      className="w-full rounded-xl border border-sage/40 px-3.5 py-2.5 text-sm text-forest"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-forest/80 mb-1.5">
                      Note (/5)
                    </label>
                    <select
                      value={tRating}
                      onChange={(e) => setTRating(Number(e.target.value))}
                      className="w-full rounded-xl border border-sage/40 px-3.5 py-2.5 text-sm text-forest bg-white"
                    >
                      {[5, 4, 3, 2, 1].map((r) => (
                        <option key={r} value={r}>
                          {r} / 5
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-forest/80 mb-1.5">
                    Témoignage vérifié *
                  </label>
                  <textarea
                    required
                    minLength={10}
                    rows={4}
                    value={tQuote}
                    onChange={(e) => setTQuote(e.target.value)}
                    className="w-full rounded-xl border border-sage/40 px-3.5 py-2.5 text-sm text-forest"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingTestimonial}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-forest text-white py-2.5 px-5 text-sm font-semibold hover:bg-deep disabled:opacity-60"
                >
                  <Plus className="w-4 h-4" />
                  Publier cet avis vérifié
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-3">
              {testimonials.length === 0 ? (
                <div className="rounded-3xl bg-white border border-sage/25 p-10 text-center text-sm text-forest/65">
                  Aucun avis client publié pour le moment. La boutique n’affiche aucun avis fictif.
                </div>
              ) : (
                testimonials.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-white border border-sage/25 p-5 shadow-sm flex items-start justify-between gap-4"
                  >
                    <div>
                      <p className="font-semibold text-forest">
                        {item.customer_name}{' '}
                        {item.city ? (
                          <span className="text-xs font-normal text-forest/60">· {item.city}</span>
                        ) : null}
                      </p>
                      <p className="mt-2 text-sm text-forest/80 italic">« {item.quote} »</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteTestimonial(item.id)}
                      aria-label="Supprimer cet avis"
                      className="p-1.5 text-forest/45 hover:text-brandrose"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>

      {/* PANNEAU DÉTAIL & VALIDATION D'UNE COMMANDE */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={`Détails de la commande ${selectedOrder.order_number}`}
        >
          <div
            className="fixed inset-0 bg-deep/55 backdrop-blur-sm"
            onClick={() => setSelectedOrder(null)}
          />

          <aside className="relative z-10 w-full max-w-xl bg-white h-full shadow-2xl overflow-y-auto flex flex-col">
            <div className="sticky top-0 z-10 bg-forest text-white px-6 py-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-lightgreen">
                  Commande client
                </p>
                <h2 className="font-serif text-xl font-semibold">{selectedOrder.order_number}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Fermer le panneau"
                className="p-2 rounded-full hover:bg-white/15"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Coordonnées client */}
              <section className="rounded-2xl bg-offwhite border border-sage/25 p-4 space-y-1.5 text-sm">
                <h3 className="text-xs font-bold uppercase tracking-wider text-natural mb-2">
                  Client &amp; Livraison
                </h3>
                <p className="font-semibold text-forest">{selectedOrder.customer_name}</p>
                <p className="text-forest/80">Téléphone : {selectedOrder.phone}</p>
                <p className="text-forest/80">WhatsApp : {selectedOrder.whatsapp}</p>
                <p className="text-forest/80">
                  Localisation : {selectedOrder.neighborhood}, {selectedOrder.city} (
                  {selectedOrder.country})
                </p>
                <p className="text-forest/80">Adresse précise : {selectedOrder.address}</p>

                <div className="pt-2">
                  <a
                    href={`https://wa.me/${selectedOrder.whatsapp.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
                      `Bonjour ${selectedOrder.customer_name}, ici l'équipe ZI STORE concernant votre commande ${selectedOrder.order_number} (${selectedOrder.primary_product_name}). Après vérification de votre adresse à ${selectedOrder.neighborhood} (${selectedOrder.city}), les frais de livraison définitifs sont de ${formatPriceFCFA(
                        Number(editFinalFee || selectedOrder.estimated_delivery_fee)
                      )}, soit un total final de ${formatPriceFCFA(
                        selectedOrder.subtotal +
                          Number(editFinalFee || selectedOrder.estimated_delivery_fee)
                      )} à régler à la livraison. Confirmez-vous la livraison ?`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-natural text-white px-4 py-2 text-xs font-semibold hover:bg-forest transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Informer le client sur WhatsApp
                  </a>
                </div>
              </section>

              {/* Produits commandés */}
              <section className="rounded-2xl bg-white border border-sage/25 p-4 space-y-2 text-sm">
                <h3 className="text-xs font-bold uppercase tracking-wider text-natural mb-2">
                  Articles commandés
                </h3>
                {selectedOrder.items.map((item) => (
                  <div key={item.productId} className="flex justify-between gap-2">
                    <span>
                      {item.quantity} × {item.name} ({formatPriceFCFA(item.unitPrice)})
                    </span>
                    <span className="font-semibold">{formatPriceFCFA(item.lineTotal)}</span>
                  </div>
                ))}
                <div className="pt-2 border-t border-sage/20 flex justify-between font-bold">
                  <span>Sous-total produits</span>
                  <span>{formatPriceFCFA(selectedOrder.subtotal)}</span>
                </div>
              </section>

              {/* Formulaire Validation Frais & Statut */}
              <form
                onSubmit={handleSaveOrder}
                className="rounded-2xl bg-offwhite border border-sage/30 p-5 space-y-4"
              >
                <h3 className="text-xs font-bold uppercase tracking-wider text-forest">
                  Validation des frais définitifs &amp; statut
                </h3>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-white border border-sage/20 p-3">
                    <p className="text-forest/60">Frais estimatifs initiaux</p>
                    <p className="mt-1 text-base font-bold text-forest">
                      {formatPriceFCFA(selectedOrder.estimated_delivery_fee)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-forest text-white p-3">
                    <p className="text-lightgreen">Total final calculé</p>
                    <p className="mt-1 text-base font-bold">
                      {formatPriceFCFA(
                        selectedOrder.subtotal +
                          (editFinalFee.trim() !== '' && !Number.isNaN(Number(editFinalFee))
                            ? Number(editFinalFee)
                            : selectedOrder.estimated_delivery_fee)
                      )}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest/80 mb-1.5">
                    Frais de livraison définitifs validés (FCFA)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50000}
                    step={100}
                    value={editFinalFee}
                    onChange={(e) => setEditFinalFee(e.target.value)}
                    className="w-full rounded-xl border border-sage/40 bg-white px-3.5 py-2.5 text-sm font-semibold text-forest"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest/80 mb-1.5">
                    Motif d’ajustement (journalisé dans l’historique)
                  </label>
                  <input
                    type="text"
                    placeholder="Ex. Zone périphérique, tarif validé avec le livreur..."
                    value={editFeeReason}
                    onChange={(e) => setEditFeeReason(e.target.value)}
                    className="w-full rounded-xl border border-sage/40 bg-white px-3.5 py-2 text-sm text-forest"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest/80 mb-1.5">
                    Statut de la commande
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as OrderStatus)}
                    className="w-full rounded-xl border border-sage/40 bg-white px-3.5 py-2.5 text-sm font-semibold text-forest"
                  >
                    {ORDER_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest/80 mb-1.5">
                    Notes internes équipe ZI STORE
                  </label>
                  <textarea
                    rows={3}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Créneau de livraison souhaité, confirmation client..."
                    className="w-full rounded-xl border border-sage/40 bg-white px-3.5 py-2 text-sm text-forest"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingOrder}
                  className="w-full rounded-full bg-forest text-white py-3 text-sm font-semibold hover:bg-deep disabled:opacity-60 transition-colors"
                >
                  {savingOrder ? 'Enregistrement...' : 'Valider et enregistrer les modifications'}
                </button>
              </form>

              {/* Historique des modifications de frais */}
              <section className="rounded-2xl bg-white border border-sage/25 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-natural flex items-center gap-1.5 mb-3">
                  <History className="w-4 h-4" />
                  Historique des frais de livraison
                </h3>
                {selectedOrder.deliveryFeeHistory.length === 0 ? (
                  <p className="text-xs text-forest/60">
                    Aucune modification des frais enregistrée pour cette commande.
                  </p>
                ) : (
                  <ul className="space-y-2.5 text-xs">
                    {selectedOrder.deliveryFeeHistory.map((h) => (
                      <li
                        key={h.id}
                        className="rounded-xl bg-offwhite border border-sage/20 p-3 space-y-1"
                      >
                        <div className="flex items-center justify-between font-semibold text-forest">
                          <span>
                            {h.previous_fee !== null ? formatPriceFCFA(h.previous_fee) : 'Estim.'}{' '}
                            → {formatPriceFCFA(h.new_fee)}
                          </span>
                          <span className="text-[11px] font-normal text-forest/60">
                            {h.changed_at}
                          </span>
                        </div>
                        {h.reason && <p className="text-forest/75">{h.reason}</p>}
                        <p className="text-[11px] text-forest/55">Par : {h.changed_by}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* Historique des changements de statuts */}
              <section className="rounded-2xl bg-white border border-sage/25 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-natural flex items-center gap-1.5 mb-3">
                  <History className="w-4 h-4" />
                  Historique des statuts
                </h3>
                {!selectedOrder.statusHistory || selectedOrder.statusHistory.length === 0 ? (
                  <p className="text-xs text-forest/60">
                    Aucun changement de statut enregistré.
                  </p>
                ) : (
                  <ul className="space-y-2 text-xs">
                    {selectedOrder.statusHistory.map((sh) => (
                      <li
                        key={sh.id}
                        className="rounded-xl bg-offwhite border border-sage/20 p-3 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2 font-semibold text-forest">
                          <span>
                            {sh.previous_status ? `${sh.previous_status} → ` : ''}
                            {sh.new_status}
                          </span>
                          <span className="text-[11px] font-normal text-forest/60">
                            {sh.changed_at}
                          </span>
                        </div>
                        <p className="text-[11px] text-forest/55">Par : {sh.changed_by}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
