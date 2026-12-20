import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdminFromRequest } from '@/lib/auth';
import {
  DeliveryFeeHistoryRecord,
  listOrdersWithStatsFromDb,
  OrderStatusHistoryRecord,
  parseItemsJson,
} from '@/lib/db';
import { checkRateLimit, getClientIdentifier } from '@/lib/rateLimit';

export async function GET(req: NextRequest) {
  const clientId = getClientIdentifier(req);
  const limit = checkRateLimit(`admin-orders-get:${clientId}`, 120, 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Trop de requêtes.' }, { status: 429 });
  }

  const admin = await getAuthenticatedAdminFromRequest(req);
  if (!admin || admin.role !== 'admin') {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status')?.trim() || '';
  const search = searchParams.get('search')?.trim() || '';
  const fromDate = searchParams.get('fromDate')?.trim() || '';
  const toDate = searchParams.get('toDate')?.trim() || '';

  try {
    const { orders, historyRows, statusHistoryRows, stats } =
      await listOrdersWithStatsFromDb({ status, search, fromDate, toDate });

    const historyByOrder = new Map<number, DeliveryFeeHistoryRecord[]>();
    for (const h of historyRows) {
      const list = historyByOrder.get(h.order_id) || [];
      list.push(h);
      historyByOrder.set(h.order_id, list);
    }

    const statusHistoryByOrder = new Map<number, OrderStatusHistoryRecord[]>();
    for (const sh of statusHistoryRows) {
      const list = statusHistoryByOrder.get(sh.order_id) || [];
      list.push(sh);
      statusHistoryByOrder.set(sh.order_id, list);
    }

    const enriched = orders.map((order) => ({
      ...order,
      items: parseItemsJson(order.items_json),
      deliveryFeeHistory: historyByOrder.get(order.id) || [],
      statusHistory: statusHistoryByOrder.get(order.id) || [],
    }));

    return NextResponse.json(
      { orders: enriched, stats },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return NextResponse.json(
      { error: 'Erreur lors du chargement des commandes.' },
      { status: 500 }
    );
  }
}
