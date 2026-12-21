import crypto from 'crypto';
import fs from 'fs';
import { createRequire } from 'module';
import path from 'path';
import type Database from 'better-sqlite3';
import { Pool, type PoolClient } from 'pg';
import { COLLECTIONS, PRODUCTS } from '@/data/products';
import { DELIVERY_ZONES } from '@/data/delivery';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'zistore.db');

export interface DeliveryZoneRecord {
  id: string;
  label: string;
  city: string;
  estimated_fee: number;
  note: string;
  sort_order: number;
  updated_at: string;
}

export interface OrderRecord {
  id: number;
  order_number: string;
  customer_name: string;
  phone: string;
  whatsapp: string;
  country: string;
  city: string;
  neighborhood: string;
  address: string;
  items_json: string;
  primary_product_id: string;
  primary_product_name: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
  estimated_delivery_fee: number;
  final_delivery_fee: number | null;
  estimated_total: number;
  final_total: number | null;
  status: string;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface DeliveryFeeHistoryRecord {
  id: number;
  order_id: number;
  previous_fee: number | null;
  new_fee: number;
  reason: string | null;
  changed_by: string;
  changed_at: string;
}

export interface OrderStatusHistoryRecord {
  id: number;
  order_id: number;
  previous_status: string | null;
  new_status: string;
  changed_by: string;
  changed_at: string;
}

export interface FaqRecord {
  id: number;
  question: string;
  answer: string;
  sort_order: number;
  updated_at: string;
}

export interface TestimonialRecord {
  id: number;
  customer_name: string;
  city: string | null;
  rating: number | null;
  quote: string;
  photo_url: string | null;
  verified: number;
  created_at: string;
}

export interface OrderItemLine {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

const DEFAULT_FAQS: Array<{ question: string; answer: string }> = [
  {
    question: 'Quels sont les différents kits disponibles ?',
    answer:
      'ZI STORE propose exclusivement 7 kits répartis en 3 collections : Collection Minceur (Kit Minceur VIP à 18 500 FCFA, Kit Minceur Caviar à 14 000 FCFA), Collection Ventre Plat (Kit Ventre Plat VIP à 18 500 FCFA, Kit Ventre Plat Caviar à 14 000 FCFA) et Collection Duo Nourrice (Duo Nourrice VIP à 10 500 FCFA, Duo Nourrice Caviar à 6 500 FCFA, Duo Nourrice Simple à 4 500 FCFA).',
  },
  {
    question: 'Que contient chaque kit ?',
    answer:
      'Les kits VIP (5 produits) réunissent Poudre Minceur & Détox, 2 sachets de thés, Crème Ventre Plat moyenne et Huile Ventre Plat. Les kits Caviar (4 produits) incluent Poudre Minceur & Détox, 2 sachets de thés et Crème Ventre Plat petite. Les kits Duo Nourrice (2 produits) regroupent l’Huile Ventre Plat et une Crème Ventre Plat dont la taille varie selon la formule : Grande (VIP), Moyenne (Caviar) ou Petite (Simple).',
  },
  {
    question: 'Comment passer commande ?',
    answer:
      'Choisissez votre collection, sélectionnez le kit souhaité, ouvrez sa fiche ou cliquez sur « Commander ce kit », puis renseignez vos coordonnées de livraison. Notre équipe enregistre votre demande et vous contacte rapidement pour confirmer.',
  },
  {
    question: 'Comment fonctionne le paiement à la livraison ?',
    answer:
      'Aucun paiement en ligne n’est exigé lors de votre commande. Après vérification de votre adresse et confirmation des frais de livraison définitifs avec notre équipe, vous réglez le montant total directement à la réception de votre colis.',
  },
  {
    question: 'Quels sont les frais de livraison ?',
    answer:
      'Les frais estimatifs de référence au Bénin sont de 1 000 FCFA à Cotonou, 1 300 FCFA à Porto-Novo, 1 500 FCFA à Abomey-Calavi et 2 000 FCFA pour les autres villes. Selon votre quartier précis, l’équipe ZI STORE valide et vous confirme toujours les frais définitifs avant l’expédition.',
  },
  {
    question: 'Dans quelles villes livrez-vous ?',
    answer:
      'Nous livrons à Cotonou, Abomey-Calavi, Porto-Novo et organisons l’expédition vers les autres villes du Bénin. Pour toute précision sur votre localité, contactez notre équipe sur WhatsApp.',
  },
  {
    question: 'Comment contacter ZI STORE ?',
    answer:
      'Vous pouvez nous joindre par appel ou WhatsApp au +229 01 94 83 99 93 (lignes complémentaires : 01 51 52 02 52 / 01 41 42 39 36), sur TikTok (@zistore05) ou à notre adresse : Fidjrossè, von Sinnoutin à Cotonou.',
  },
];

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, originalHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const originalBuf = Buffer.from(originalHex, 'hex');
  if (derived.length !== originalBuf.length) return false;
  return crypto.timingSafeEqual(derived, originalBuf);
}

export function parseItemsJson(raw: unknown): OrderItemLine[] {
  if (Array.isArray(raw)) return raw as OrderItemLine[];
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw) as OrderItemLine[];
    } catch {
      return [];
    }
  }
  return [];
}

function getPostgresUrl(): string | null {
  const url = process.env.DATABASE_URL?.trim() || process.env.POSTGRES_URL?.trim();
  return url && url.length > 0 ? url : null;
}

export function isPostgresMode(): boolean {
  return getPostgresUrl() !== null;
}

// ============================================================================
// SINGLETONS GLOBAUX (HMR / SERVERLESS SAFE)
// ============================================================================
const globalForDb = globalThis as unknown as {
  __ziSqliteDb?: Database.Database;
  __ziPgPool?: Pool;
  __ziPgInitPromise?: Promise<void>;
};

function normalizeRowNumbers<T>(row: Record<string, unknown>): T {
  const out: Record<string, unknown> = { ...row };
  for (const key of [
    'id',
    'order_id',
    'admin_id',
    'unit_price',
    'quantity',
    'subtotal',
    'estimated_delivery_fee',
    'final_delivery_fee',
    'estimated_total',
    'final_total',
    'previous_fee',
    'new_fee',
    'sort_order',
    'rating',
    'totalOrders',
    'newOrders',
    'confirmedOrders',
    'deliveredOrders',
    'projectedRevenue',
  ]) {
    if (out[key] !== undefined && out[key] !== null && typeof out[key] === 'string') {
      const n = Number(out[key]);
      if (!Number.isNaN(n)) out[key] = n;
    }
  }
  if (typeof out.verified === 'boolean') {
    out.verified = out.verified ? 1 : 0;
  }
  if (out.items_json && typeof out.items_json !== 'string') {
    out.items_json = JSON.stringify(out.items_json);
  }
  for (const dateKey of ['created_at', 'updated_at', 'changed_at', 'expires_at']) {
    if (out[dateKey] instanceof Date) {
      out[dateKey] = (out[dateKey] as Date).toISOString();
    }
  }
  return out as T;
}

// ============================================================================
// INITIALISATION POSTGRES / SUPABASE
// ============================================================================
function buildSanitizedPgConfig(rawUrl: string): {
  connectionString: string;
  ssl: false | { rejectUnauthorized: false };
} {
  let cleaned = rawUrl.trim().replace(/^["']|["']$/g, '');
  const isLocal = cleaned.includes('localhost') || cleaned.includes('127.0.0.1');
  try {
    const parsed = new URL(cleaned);
    // pg v8.20+ : sslmode=require dans l'URI peut écraser rejectUnauthorized:false sur le pooler Supabase
    parsed.searchParams.delete('sslmode');
    parsed.searchParams.delete('uselibpqcompat');
    cleaned = parsed.toString();
  } catch {
    // Garde l'URL brute si le mot de passe contient des caractères spéciaux non encodés
  }
  return {
    connectionString: cleaned,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  };
}

function getPgPool(): Pool {
  if (!globalForDb.__ziPgPool) {
    const connectionString = getPostgresUrl();
    if (!connectionString) {
      throw new Error('DATABASE_URL is not configured.');
    }
    const cfg = buildSanitizedPgConfig(connectionString);

    globalForDb.__ziPgPool = new Pool({
      connectionString: cfg.connectionString,
      ssl: cfg.ssl,
      max: 5,
      idleTimeoutMillis: 20000,
      connectionTimeoutMillis: 10000,
    });
  }
  return globalForDb.__ziPgPool;
}

async function initializePostgres(pool: Pool): Promise<void> {
  const client = await pool.connect();
  try {
    // Vérifie si le schéma a déjà été appliqué (via supabase/schema.sql / migration) pour éviter DDL inutile au cold-start
    const regCheck = await client.query<{ tbl: string | null }>(
      "SELECT to_regclass('public.admin_sessions')::text AS tbl"
    );
    if (!regCheck.rows[0]?.tbl) {
      await client.query(`
      CREATE TABLE IF NOT EXISTS collections (
        slug TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        subtitle TEXT NOT NULL,
        description TEXT NOT NULL,
        image TEXT NOT NULL,
        starting_price INTEGER NOT NULL,
        kit_count INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        collection TEXT NOT NULL REFERENCES collections(slug),
        price INTEGER NOT NULL,
        compare_at_price INTEGER,
        discount_percent INTEGER,
        product_count INTEGER NOT NULL DEFAULT 1,
        image TEXT NOT NULL,
        short_description TEXT NOT NULL,
        available BOOLEAN NOT NULL DEFAULT TRUE
      );

      CREATE TABLE IF NOT EXISTS kit_compositions (
        id BIGSERIAL PRIMARY KEY,
        product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        item_label TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS delivery_zones (
        id TEXT PRIMARY KEY,
        label TEXT NOT NULL,
        city TEXT NOT NULL,
        estimated_fee INTEGER NOT NULL,
        note TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS orders (
        id BIGSERIAL PRIMARY KEY,
        order_number TEXT UNIQUE NOT NULL,
        customer_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        whatsapp TEXT NOT NULL,
        country TEXT NOT NULL DEFAULT 'Bénin',
        city TEXT NOT NULL,
        neighborhood TEXT NOT NULL,
        address TEXT NOT NULL,
        items_json JSONB NOT NULL,
        primary_product_id TEXT NOT NULL REFERENCES products(id),
        primary_product_name TEXT NOT NULL,
        unit_price INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        subtotal INTEGER NOT NULL,
        estimated_delivery_fee INTEGER NOT NULL,
        final_delivery_fee INTEGER,
        estimated_total INTEGER NOT NULL,
        final_total INTEGER,
        status TEXT NOT NULL DEFAULT 'Nouvelle commande',
        admin_notes TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS delivery_fee_history (
        id BIGSERIAL PRIMARY KEY,
        order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        previous_fee INTEGER,
        new_fee INTEGER NOT NULL,
        reason TEXT,
        changed_by TEXT NOT NULL,
        changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS order_status_history (
        id BIGSERIAL PRIMARY KEY,
        order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        previous_status TEXT,
        new_status TEXT NOT NULL,
        changed_by TEXT NOT NULL,
        changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS faqs (
        id BIGSERIAL PRIMARY KEY,
        question TEXT NOT NULL,
        answer TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS testimonials (
        id BIGSERIAL PRIMARY KEY,
        customer_name TEXT NOT NULL,
        city TEXT,
        rating INTEGER CHECK (rating BETWEEN 1 AND 5),
        quote TEXT NOT NULL,
        photo_url TEXT,
        verified BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS admin_users (
        id BIGSERIAL PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'admin',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS admin_sessions (
        token_hash TEXT PRIMARY KEY,
        admin_id BIGINT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
      ALTER TABLE delivery_fee_history ENABLE ROW LEVEL SECURITY;
      ALTER TABLE order_status_history ENABLE ROW LEVEL SECURITY;
      ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
      ALTER TABLE admin_sessions ENABLE ROW LEVEL SECURITY;
    `);
    }

    // Synchronisation collections & 7 kits officiels
    await client.query('BEGIN');
    for (const c of COLLECTIONS) {
      await client.query(
        `INSERT INTO collections (slug, title, subtitle, description, image, starting_price, kit_count)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (slug) DO UPDATE SET
           title = EXCLUDED.title,
           subtitle = EXCLUDED.subtitle,
           description = EXCLUDED.description,
           image = EXCLUDED.image,
           starting_price = EXCLUDED.starting_price,
           kit_count = EXCLUDED.kit_count`,
        [c.slug, c.title, c.subtitle, c.description, c.image, c.startingPrice, c.kitCount]
      );
    }

    for (const p of PRODUCTS) {
      await client.query(
        `INSERT INTO products (id, slug, name, collection, price, compare_at_price, discount_percent, product_count, image, short_description, available)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name,
           collection = EXCLUDED.collection,
           price = EXCLUDED.price,
           compare_at_price = EXCLUDED.compare_at_price,
           discount_percent = EXCLUDED.discount_percent,
           product_count = EXCLUDED.product_count,
           image = EXCLUDED.image,
           short_description = EXCLUDED.short_description,
           available = EXCLUDED.available`,
        [
          p.id,
          p.slug,
          p.name,
          p.collection,
          p.price,
          p.compareAtPrice,
          p.discountPercent,
          p.productCount,
          p.image ?? '',
          p.shortDescription,
          p.available,
        ]
      );
      await client.query('DELETE FROM kit_compositions WHERE product_id = $1', [p.id]);
      for (let idx = 0; idx < p.composition.length; idx += 1) {
        await client.query(
          'INSERT INTO kit_compositions (product_id, item_label, sort_order) VALUES ($1, $2, $3)',
          [p.id, p.composition[idx], idx + 1]
        );
      }
    }

    // Seed zones de livraison uniquement si vide
    const zoneCountRes = await client.query<{ count: string }>(
      'SELECT COUNT(*)::text AS count FROM delivery_zones'
    );
    if (Number(zoneCountRes.rows[0]?.count ?? 0) === 0) {
      for (let idx = 0; idx < DELIVERY_ZONES.length; idx += 1) {
        const z = DELIVERY_ZONES[idx];
        await client.query(
          'INSERT INTO delivery_zones (id, label, city, estimated_fee, note, sort_order) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id) DO NOTHING',
          [z.id, z.label, z.city, z.estimatedFee, z.note, idx + 1]
        );
      }
    }

    // Seed FAQs uniquement si vide
    const faqCountRes = await client.query<{ count: string }>(
      'SELECT COUNT(*)::text AS count FROM faqs'
    );
    if (Number(faqCountRes.rows[0]?.count ?? 0) === 0) {
      for (let idx = 0; idx < DEFAULT_FAQS.length; idx += 1) {
        const f = DEFAULT_FAQS[idx];
        await client.query(
          'INSERT INTO faqs (question, answer, sort_order) VALUES ($1, $2, $3)',
          [f.question, f.answer, idx + 1]
        );
      }
    }

    // Bootstrap compte admin depuis ZI_ADMIN_USERNAME / ZI_ADMIN_PASSWORD
    const adminCountRes = await client.query<{ count: string }>(
      'SELECT COUNT(*)::text AS count FROM admin_users'
    );
    if (Number(adminCountRes.rows[0]?.count ?? 0) === 0) {
      const username = (process.env.ZI_ADMIN_USERNAME || 'admin').trim();
      const initialPassword = process.env.ZI_ADMIN_PASSWORD?.trim();
      if (initialPassword) {
        await client.query(
          'INSERT INTO admin_users (username, password_hash, role) VALUES ($1, $2, $3) ON CONFLICT (username) DO NOTHING',
          [username, hashPassword(initialPassword), 'admin']
        );
      } else {
        console.warn(
          '[ZI STORE SECURITY] ZI_ADMIN_PASSWORD is not set in environment variables. Admin login disabled until configured.'
        );
      }
    }

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

async function ensurePgReady(): Promise<Pool> {
  const pool = getPgPool();
  if (!globalForDb.__ziPgInitPromise) {
    globalForDb.__ziPgInitPromise = initializePostgres(pool).catch((err: unknown) => {
      globalForDb.__ziPgInitPromise = undefined;
      const e = err as { code?: string; message?: string };
      console.error('[ZI STORE DB INIT ERROR]', {
        code: e?.code || 'UNKNOWN',
        message: e?.message || 'Database initialization failed',
      });
      throw err;
    });
  }
  await globalForDb.__ziPgInitPromise;
  return pool;
}

// ============================================================================
// INITIALISATION SQLITE LOCAL (FALLBACK DEV SANS DATABASE_URL)
// ============================================================================
function initializeSqlite(db: Database.Database): void {
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS collections (
      slug TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      description TEXT NOT NULL,
      image TEXT NOT NULL,
      starting_price INTEGER NOT NULL,
      kit_count INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      collection TEXT NOT NULL,
      price INTEGER NOT NULL,
      compare_at_price INTEGER,
      discount_percent INTEGER,
      product_count INTEGER NOT NULL DEFAULT 1,
      image TEXT NOT NULL,
      short_description TEXT NOT NULL,
      available INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS kit_compositions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id TEXT NOT NULL,
      item_label TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS delivery_zones (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      city TEXT NOT NULL,
      estimated_fee INTEGER NOT NULL,
      note TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      whatsapp TEXT NOT NULL,
      country TEXT NOT NULL DEFAULT 'Bénin',
      city TEXT NOT NULL,
      neighborhood TEXT NOT NULL,
      address TEXT NOT NULL,
      items_json TEXT NOT NULL,
      primary_product_id TEXT NOT NULL,
      primary_product_name TEXT NOT NULL,
      unit_price INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      subtotal INTEGER NOT NULL,
      estimated_delivery_fee INTEGER NOT NULL,
      final_delivery_fee INTEGER,
      estimated_total INTEGER NOT NULL,
      final_total INTEGER,
      status TEXT NOT NULL DEFAULT 'Nouvelle commande',
      admin_notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS delivery_fee_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      previous_fee INTEGER,
      new_fee INTEGER NOT NULL,
      reason TEXT,
      changed_by TEXT NOT NULL,
      changed_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS order_status_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      previous_status TEXT,
      new_status TEXT NOT NULL,
      changed_by TEXT NOT NULL,
      changed_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS faqs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      city TEXT,
      rating INTEGER,
      quote TEXT NOT NULL,
      photo_url TEXT,
      verified INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      token_hash TEXT PRIMARY KEY,
      admin_id INTEGER NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE CASCADE
    );
  `);

  const prodCols = db.prepare('PRAGMA table_info(products)').all() as Array<{ name: string }>;
  if (!prodCols.some((c) => c.name === 'product_count')) {
    db.exec('ALTER TABLE products ADD COLUMN product_count INTEGER NOT NULL DEFAULT 1');
  }

  const upsertCollection = db.prepare(`
    INSERT INTO collections (slug, title, subtitle, description, image, starting_price, kit_count)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      title = excluded.title,
      subtitle = excluded.subtitle,
      description = excluded.description,
      image = excluded.image,
      starting_price = excluded.starting_price,
      kit_count = excluded.kit_count
  `);

  const upsertProduct = db.prepare(`
    INSERT INTO products (id, slug, name, collection, price, compare_at_price, discount_percent, product_count, image, short_description, available)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      collection = excluded.collection,
      price = excluded.price,
      compare_at_price = excluded.compare_at_price,
      discount_percent = excluded.discount_percent,
      product_count = excluded.product_count,
      image = excluded.image,
      short_description = excluded.short_description,
      available = excluded.available
  `);

  const deleteComp = db.prepare('DELETE FROM kit_compositions WHERE product_id = ?');
  const insertComp = db.prepare(
    'INSERT INTO kit_compositions (product_id, item_label, sort_order) VALUES (?, ?, ?)'
  );

  const seedCatalogTx = db.transaction(() => {
    for (const c of COLLECTIONS) {
      upsertCollection.run(
        c.slug,
        c.title,
        c.subtitle,
        c.description,
        c.image,
        c.startingPrice,
        c.kitCount
      );
    }
    for (const p of PRODUCTS) {
      upsertProduct.run(
        p.id,
        p.slug,
        p.name,
        p.collection,
        p.price,
        p.compareAtPrice,
        p.discountPercent,
        p.productCount,
        p.image ?? '',
        p.shortDescription,
        p.available ? 1 : 0
      );
      deleteComp.run(p.id);
      p.composition.forEach((label, idx) => {
        insertComp.run(p.id, label, idx + 1);
      });
    }
  });
  seedCatalogTx();

  const zoneCount = db.prepare('SELECT COUNT(*) as count FROM delivery_zones').get() as {
    count: number;
  };
  if (zoneCount.count === 0) {
    const insertZone = db.prepare(
      'INSERT INTO delivery_zones (id, label, city, estimated_fee, note, sort_order) VALUES (?, ?, ?, ?, ?, ?)'
    );
    const seedZonesTx = db.transaction(() => {
      DELIVERY_ZONES.forEach((z, idx) => {
        insertZone.run(z.id, z.label, z.city, z.estimatedFee, z.note, idx + 1);
      });
    });
    seedZonesTx();
  }

  const faqRows = db
    .prepare('SELECT id, question FROM faqs ORDER BY sort_order ASC, id ASC')
    .all() as Array<{ id: number; question: string }>;
  const isLegacySixDefaults =
    faqRows.length === 6 && faqRows[0]?.question === 'Quels produits propose ZI STORE ?';
  if (faqRows.length === 0 || isLegacySixDefaults) {
    const seedFaqsTx = db.transaction(() => {
      if (isLegacySixDefaults) {
        db.prepare('DELETE FROM faqs').run();
      }
      const insertFaq = db.prepare(
        'INSERT INTO faqs (question, answer, sort_order) VALUES (?, ?, ?)'
      );
      DEFAULT_FAQS.forEach((f, idx) => {
        insertFaq.run(f.question, f.answer, idx + 1);
      });
    });
    seedFaqsTx();
  }

  const adminCount = db.prepare('SELECT COUNT(*) as count FROM admin_users').get() as {
    count: number;
  };
  if (adminCount.count === 0) {
    const username = (process.env.ZI_ADMIN_USERNAME || 'admin').trim();
    let initialPassword = process.env.ZI_ADMIN_PASSWORD?.trim();

    if (!initialPassword) {
      const bootstrapFile = path.join(DATA_DIR, '.admin-bootstrap.txt');
      if (fs.existsSync(bootstrapFile)) {
        const content = fs.readFileSync(bootstrapFile, 'utf-8');
        const match = content.match(/^PASSWORD=(.+)$/m);
        if (match) {
          initialPassword = match[1].trim();
        }
      }
      if (!initialPassword) {
        initialPassword = `ZiStore-${crypto.randomBytes(9).toString('base64url')}`;
        fs.writeFileSync(
          bootstrapFile,
          `USERNAME=${username}\nPASSWORD=${initialPassword}\n`,
          { mode: 0o600 }
        );
        console.warn(
          '[ZI STORE SECURITY] Initial admin credentials created in data/.admin-bootstrap.txt (set ZI_ADMIN_PASSWORD in .env.local for production).'
        );
      }
    }

    const passwordHash = hashPassword(initialPassword);
    db.prepare(
      'INSERT INTO admin_users (username, password_hash, role) VALUES (?, ?, ?)'
    ).run(username, passwordHash, 'admin');
  }
}

function getSqliteDb(): Database.Database {
  if (!globalForDb.__ziSqliteDb) {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
    }
    // Chargement dynamique via Node createRequire : évite la résolution statique Webpack sur Vercel (où Supabase Postgres est utilisé)
    const runtimeRequire = createRequire(import.meta.url);
    const sqliteModuleName = ['better', 'sqlite3'].join('-');
    const BetterSqlite3 = runtimeRequire(sqliteModuleName) as typeof Database;
    const db = new BetterSqlite3(DB_PATH);
    initializeSqlite(db);
    globalForDb.__ziSqliteDb = db;
  }
  return globalForDb.__ziSqliteDb;
}

// ============================================================================
// COUCHE REPOSITORY ASYNC UNIFIÉE (SUPABASE POSTGRES + SQLITE LOCAL)
// ============================================================================

export async function getDeliveryZonesFromDb(): Promise<DeliveryZoneRecord[]> {
  if (isPostgresMode()) {
    const pool = await ensurePgReady();
    const res = await pool.query('SELECT * FROM delivery_zones ORDER BY sort_order ASC');
    return res.rows.map((r) => normalizeRowNumbers<DeliveryZoneRecord>(r));
  }
  const db = getSqliteDb();
  return db
    .prepare('SELECT * FROM delivery_zones ORDER BY sort_order ASC')
    .all() as DeliveryZoneRecord[];
}

export async function updateDeliveryZoneInDb(
  id: string,
  estimatedFee: number,
  note: string | null
): Promise<boolean> {
  if (isPostgresMode()) {
    const pool = await ensurePgReady();
    const res = await pool.query(
      `UPDATE delivery_zones
       SET estimated_fee = $1, note = COALESCE($2, note), updated_at = NOW()
       WHERE id = $3`,
      [estimatedFee, note, id]
    );
    return (res.rowCount ?? 0) > 0;
  }
  const db = getSqliteDb();
  const result = db
    .prepare(
      `UPDATE delivery_zones
       SET estimated_fee = ?, note = COALESCE(?, note), updated_at = datetime('now')
       WHERE id = ?`
    )
    .run(estimatedFee, note, id);
  return result.changes > 0;
}

export async function getEstimatedDeliveryFeeFromDb(cityOrZone: string): Promise<number> {
  const zones = await getDeliveryZonesFromDb();
  const normalized = cityOrZone.trim().toLowerCase();
  const exact = zones.find(
    (z) =>
      z.id.toLowerCase() === normalized ||
      z.city.toLowerCase() === normalized ||
      (normalized === 'porto novo' && z.id === 'porto-novo') ||
      ((normalized === 'abomey calavi' || normalized === 'calavi') && z.id === 'abomey-calavi')
  );
  if (exact) return exact.estimated_fee;
  const fallback = zones.find((z) => z.id === 'autres-villes');
  return fallback ? fallback.estimated_fee : 2000;
}

export interface CreateOrderInput {
  orderNumber: string;
  customerName: string;
  phone: string;
  whatsapp: string;
  country: string;
  city: string;
  neighborhood: string;
  address: string;
  items: OrderItemLine[];
  primaryProductId: string;
  primaryProductName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  estimatedDeliveryFee: number;
  estimatedTotal: number;
}

export async function createOrderInDb(input: CreateOrderInput): Promise<void> {
  const itemsJson = JSON.stringify(input.items);

  if (isPostgresMode()) {
    const pool = await ensurePgReady();
    const client: PoolClient = await pool.connect();
    try {
      await client.query('BEGIN');
      const insertRes = await client.query<{ id: string }>(
        `INSERT INTO orders (
          order_number, customer_name, phone, whatsapp, country, city, neighborhood, address,
          items_json, primary_product_id, primary_product_name, unit_price, quantity,
          subtotal, estimated_delivery_fee, final_delivery_fee, estimated_total, final_total, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10, $11, $12, $13, $14, $15, NULL, $16, NULL, 'Nouvelle commande')
        RETURNING id`,
        [
          input.orderNumber,
          input.customerName,
          input.phone,
          input.whatsapp,
          input.country,
          input.city,
          input.neighborhood,
          input.address,
          itemsJson,
          input.primaryProductId,
          input.primaryProductName,
          input.unitPrice,
          input.quantity,
          input.subtotal,
          input.estimatedDeliveryFee,
          input.estimatedTotal,
        ]
      );
      const orderId = Number(insertRes.rows[0].id);
      await client.query(
        `INSERT INTO order_status_history (order_id, previous_status, new_status, changed_by)
         VALUES ($1, NULL, 'Nouvelle commande', 'client')`,
        [orderId]
      );
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }
    return;
  }

  const db = getSqliteDb();
  const insertOrderTx = db.transaction(() => {
    const info = db
      .prepare(
        `INSERT INTO orders (
          order_number, customer_name, phone, whatsapp, country, city, neighborhood, address,
          items_json, primary_product_id, primary_product_name, unit_price, quantity,
          subtotal, estimated_delivery_fee, final_delivery_fee, estimated_total, final_total, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, NULL, 'Nouvelle commande')`
      )
      .run(
        input.orderNumber,
        input.customerName,
        input.phone,
        input.whatsapp,
        input.country,
        input.city,
        input.neighborhood,
        input.address,
        itemsJson,
        input.primaryProductId,
        input.primaryProductName,
        input.unitPrice,
        input.quantity,
        input.subtotal,
        input.estimatedDeliveryFee,
        input.estimatedTotal
      );

    db.prepare(
      `INSERT INTO order_status_history (order_id, previous_status, new_status, changed_by)
       VALUES (?, NULL, 'Nouvelle commande', 'client')`
    ).run(info.lastInsertRowid);
  });
  insertOrderTx();
}

export interface ListOrdersFilters {
  status?: string;
  search?: string;
  fromDate?: string;
  toDate?: string;
}

export async function listOrdersWithStatsFromDb(filters: ListOrdersFilters) {
  if (isPostgresMode()) {
    const pool = await ensurePgReady();
    const whereClauses: string[] = [];
    const params: unknown[] = [];

    if (filters.status && filters.status !== 'Tous') {
      params.push(filters.status);
      whereClauses.push(`status = $${params.length}`);
    }
    if (filters.search) {
      params.push(`%${filters.search}%`);
      const p = `$${params.length}`;
      whereClauses.push(
        `(order_number ILIKE ${p} OR customer_name ILIKE ${p} OR phone ILIKE ${p} OR whatsapp ILIKE ${p} OR city ILIKE ${p} OR primary_product_name ILIKE ${p})`
      );
    }
    if (filters.fromDate && /^\d{4}-\d{2}-\d{2}$/.test(filters.fromDate)) {
      params.push(filters.fromDate);
      whereClauses.push(`created_at::date >= $${params.length}::date`);
    }
    if (filters.toDate && /^\d{4}-\d{2}-\d{2}$/.test(filters.toDate)) {
      params.push(filters.toDate);
      whereClauses.push(`created_at::date <= $${params.length}::date`);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
    const [ordersRes, feeHistRes, statusHistRes, statsRes] = await Promise.all([
      pool.query(`SELECT * FROM orders ${whereSql} ORDER BY id DESC LIMIT 300`, params),
      pool.query('SELECT * FROM delivery_fee_history ORDER BY id DESC LIMIT 500'),
      pool.query('SELECT * FROM order_status_history ORDER BY id DESC LIMIT 600'),
      pool.query(
        `SELECT
          COUNT(*)::int AS "totalOrders",
          COALESCE(SUM(CASE WHEN status = 'Nouvelle commande' THEN 1 ELSE 0 END), 0)::int AS "newOrders",
          COALESCE(SUM(CASE WHEN status IN ('Confirmée', 'En préparation', 'En livraison', 'Livrée') THEN 1 ELSE 0 END), 0)::int AS "confirmedOrders",
          COALESCE(SUM(CASE WHEN status = 'Livrée' THEN 1 ELSE 0 END), 0)::int AS "deliveredOrders",
          COALESCE(SUM(CASE WHEN status != 'Annulée' THEN COALESCE(final_total, estimated_total) ELSE 0 END), 0)::bigint AS "projectedRevenue"
         FROM orders`
      ),
    ]);

    const orders = ordersRes.rows.map((r) => normalizeRowNumbers<OrderRecord>(r));
    const historyRows = feeHistRes.rows.map((r) =>
      normalizeRowNumbers<DeliveryFeeHistoryRecord>(r)
    );
    const statusHistoryRows = statusHistRes.rows.map((r) =>
      normalizeRowNumbers<OrderStatusHistoryRecord>(r)
    );
    const stats = normalizeRowNumbers<Record<string, number>>(statsRes.rows[0] ?? {});

    return { orders, historyRows, statusHistoryRows, stats };
  }

  const db = getSqliteDb();
  const whereClauses: string[] = [];
  const params: Array<string | number> = [];

  if (filters.status && filters.status !== 'Tous') {
    whereClauses.push('status = ?');
    params.push(filters.status);
  }
  if (filters.search) {
    whereClauses.push(
      '(order_number LIKE ? OR customer_name LIKE ? OR phone LIKE ? OR whatsapp LIKE ? OR city LIKE ? OR primary_product_name LIKE ?)'
    );
    const term = `%${filters.search}%`;
    params.push(term, term, term, term, term, term);
  }
  if (filters.fromDate && /^\d{4}-\d{2}-\d{2}$/.test(filters.fromDate)) {
    whereClauses.push('date(created_at) >= date(?)');
    params.push(filters.fromDate);
  }
  if (filters.toDate && /^\d{4}-\d{2}-\d{2}$/.test(filters.toDate)) {
    whereClauses.push('date(created_at) <= date(?)');
    params.push(filters.toDate);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
  const orders = db
    .prepare(`SELECT * FROM orders ${whereSql} ORDER BY id DESC LIMIT 300`)
    .all(...params) as OrderRecord[];
  const historyRows = db
    .prepare('SELECT * FROM delivery_fee_history ORDER BY id DESC LIMIT 500')
    .all() as DeliveryFeeHistoryRecord[];
  const statusHistoryRows = db
    .prepare('SELECT * FROM order_status_history ORDER BY id DESC LIMIT 600')
    .all() as OrderStatusHistoryRecord[];
  const stats = db
    .prepare(
      `SELECT
        COUNT(*) as totalOrders,
        COALESCE(SUM(CASE WHEN status = 'Nouvelle commande' THEN 1 ELSE 0 END), 0) as newOrders,
        COALESCE(SUM(CASE WHEN status IN ('Confirmée', 'En préparation', 'En livraison', 'Livrée') THEN 1 ELSE 0 END), 0) as confirmedOrders,
        COALESCE(SUM(CASE WHEN status = 'Livrée' THEN 1 ELSE 0 END), 0) as deliveredOrders,
        COALESCE(SUM(CASE WHEN status != 'Annulée' THEN COALESCE(final_total, estimated_total) ELSE 0 END), 0) as projectedRevenue
       FROM orders`
    )
    .get() as Record<string, number>;

  return { orders, historyRows, statusHistoryRows, stats };
}

export async function updateOrderInDb(params: {
  orderId: number;
  status?: string;
  finalDeliveryFee?: number | null;
  deliveryFeeReason?: string;
  adminNotes?: string | null;
  adminUsername: string;
}): Promise<{
  order: OrderRecord;
  deliveryFeeHistory: DeliveryFeeHistoryRecord[];
  statusHistory: OrderStatusHistoryRecord[];
} | null> {
  if (isPostgresMode()) {
    const pool = await ensurePgReady();
    const client = await pool.connect();
    try {
      const existingRes = await client.query('SELECT * FROM orders WHERE id = $1', [
        params.orderId,
      ]);
      if (existingRes.rows.length === 0) return null;
      const existing = normalizeRowNumbers<OrderRecord>(existingRes.rows[0]);

      const nextStatus = params.status ?? existing.status;
      const statusChanged = nextStatus !== existing.status;
      const nextAdminNotes =
        params.adminNotes !== undefined ? params.adminNotes : existing.admin_notes;

      let nextFinalFee = existing.final_delivery_fee;
      let nextFinalTotal = existing.final_total;
      let feeChanged = false;

      if (params.finalDeliveryFee !== undefined) {
        nextFinalFee = params.finalDeliveryFee;
        nextFinalTotal = nextFinalFee !== null ? existing.subtotal + nextFinalFee : null;
        if (nextFinalFee !== null && nextFinalFee !== existing.final_delivery_fee) {
          feeChanged = true;
        }
      }

      await client.query('BEGIN');
      await client.query(
        `UPDATE orders
         SET status = $1, final_delivery_fee = $2, final_total = $3, admin_notes = $4, updated_at = NOW()
         WHERE id = $5`,
        [nextStatus, nextFinalFee, nextFinalTotal, nextAdminNotes, params.orderId]
      );

      if (feeChanged && nextFinalFee !== null) {
        const previousFee =
          existing.final_delivery_fee !== null
            ? existing.final_delivery_fee
            : existing.estimated_delivery_fee;
        await client.query(
          `INSERT INTO delivery_fee_history (order_id, previous_fee, new_fee, reason, changed_by)
           VALUES ($1, $2, $3, $4, $5)`,
          [
            params.orderId,
            previousFee,
            nextFinalFee,
            params.deliveryFeeReason || 'Ajustement après vérification de l’adresse',
            params.adminUsername,
          ]
        );
      }

      if (statusChanged) {
        await client.query(
          `INSERT INTO order_status_history (order_id, previous_status, new_status, changed_by)
           VALUES ($1, $2, $3, $4)`,
          [params.orderId, existing.status, nextStatus, params.adminUsername]
        );
      }
      await client.query('COMMIT');

      const [updatedRes, historyRes, statusRes] = await Promise.all([
        client.query('SELECT * FROM orders WHERE id = $1', [params.orderId]),
        client.query(
          'SELECT * FROM delivery_fee_history WHERE order_id = $1 ORDER BY id DESC',
          [params.orderId]
        ),
        client.query(
          'SELECT * FROM order_status_history WHERE order_id = $1 ORDER BY id DESC',
          [params.orderId]
        ),
      ]);

      return {
        order: normalizeRowNumbers<OrderRecord>(updatedRes.rows[0]),
        deliveryFeeHistory: historyRes.rows.map((r) =>
          normalizeRowNumbers<DeliveryFeeHistoryRecord>(r)
        ),
        statusHistory: statusRes.rows.map((r) =>
          normalizeRowNumbers<OrderStatusHistoryRecord>(r)
        ),
      };
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }

  const db = getSqliteDb();
  const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(params.orderId) as
    | OrderRecord
    | undefined;
  if (!existing) return null;

  const nextStatus = params.status ?? existing.status;
  const statusChanged = nextStatus !== existing.status;
  const nextAdminNotes =
    params.adminNotes !== undefined ? params.adminNotes : existing.admin_notes;

  let nextFinalFee = existing.final_delivery_fee;
  let nextFinalTotal = existing.final_total;
  let feeChanged = false;

  if (params.finalDeliveryFee !== undefined) {
    nextFinalFee = params.finalDeliveryFee;
    nextFinalTotal = nextFinalFee !== null ? existing.subtotal + nextFinalFee : null;
    if (nextFinalFee !== null && nextFinalFee !== existing.final_delivery_fee) {
      feeChanged = true;
    }
  }

  const updateTx = db.transaction(() => {
    db.prepare(
      `UPDATE orders
       SET status = ?, final_delivery_fee = ?, final_total = ?, admin_notes = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(nextStatus, nextFinalFee, nextFinalTotal, nextAdminNotes, params.orderId);

    if (feeChanged && nextFinalFee !== null) {
      const previousFee =
        existing.final_delivery_fee !== null
          ? existing.final_delivery_fee
          : existing.estimated_delivery_fee;
      db.prepare(
        `INSERT INTO delivery_fee_history (order_id, previous_fee, new_fee, reason, changed_by)
         VALUES (?, ?, ?, ?, ?)`
      ).run(
        params.orderId,
        previousFee,
        nextFinalFee,
        params.deliveryFeeReason || 'Ajustement après vérification de l’adresse',
        params.adminUsername
      );
    }

    if (statusChanged) {
      db.prepare(
        `INSERT INTO order_status_history (order_id, previous_status, new_status, changed_by)
         VALUES (?, ?, ?, ?)`
      ).run(params.orderId, existing.status, nextStatus, params.adminUsername);
    }
  });
  updateTx();

  const updated = db
    .prepare('SELECT * FROM orders WHERE id = ?')
    .get(params.orderId) as OrderRecord;
  const deliveryFeeHistory = db
    .prepare('SELECT * FROM delivery_fee_history WHERE order_id = ? ORDER BY id DESC')
    .all(params.orderId) as DeliveryFeeHistoryRecord[];
  const statusHistory = db
    .prepare('SELECT * FROM order_status_history WHERE order_id = ? ORDER BY id DESC')
    .all(params.orderId) as OrderStatusHistoryRecord[];

  return { order: updated, deliveryFeeHistory, statusHistory };
}

// --- FAQS ---
export async function listFaqsFromDb(): Promise<FaqRecord[]> {
  if (isPostgresMode()) {
    const pool = await ensurePgReady();
    const res = await pool.query(
      'SELECT id, question, answer, sort_order, updated_at FROM faqs ORDER BY sort_order ASC, id ASC'
    );
    return res.rows.map((r) => normalizeRowNumbers<FaqRecord>(r));
  }
  const db = getSqliteDb();
  return db
    .prepare(
      'SELECT id, question, answer, sort_order, updated_at FROM faqs ORDER BY sort_order ASC, id ASC'
    )
    .all() as FaqRecord[];
}

export async function upsertFaqInDb(input: {
  id?: number;
  question: string;
  answer: string;
  sortOrder?: number;
}): Promise<FaqRecord[]> {
  if (isPostgresMode()) {
    const pool = await ensurePgReady();
    if (input.id) {
      await pool.query(
        'UPDATE faqs SET question = $1, answer = $2, sort_order = COALESCE($3, sort_order), updated_at = NOW() WHERE id = $4',
        [input.question, input.answer, input.sortOrder ?? null, input.id]
      );
    } else {
      await pool.query('INSERT INTO faqs (question, answer, sort_order) VALUES ($1, $2, $3)', [
        input.question,
        input.answer,
        input.sortOrder ?? 99,
      ]);
    }
    return listFaqsFromDb();
  }

  const db = getSqliteDb();
  if (input.id) {
    db.prepare(
      "UPDATE faqs SET question = ?, answer = ?, sort_order = COALESCE(?, sort_order), updated_at = datetime('now') WHERE id = ?"
    ).run(input.question, input.answer, input.sortOrder ?? null, input.id);
  } else {
    db.prepare('INSERT INTO faqs (question, answer, sort_order) VALUES (?, ?, ?)').run(
      input.question,
      input.answer,
      input.sortOrder ?? 99
    );
  }
  return listFaqsFromDb();
}

export async function deleteFaqInDb(id: number): Promise<FaqRecord[]> {
  if (isPostgresMode()) {
    const pool = await ensurePgReady();
    await pool.query('DELETE FROM faqs WHERE id = $1', [id]);
    return listFaqsFromDb();
  }
  const db = getSqliteDb();
  db.prepare('DELETE FROM faqs WHERE id = ?').run(id);
  return listFaqsFromDb();
}

// --- TESTIMONIALS ---
export async function listTestimonialsFromDb(onlyVerified: boolean): Promise<TestimonialRecord[]> {
  if (isPostgresMode()) {
    const pool = await ensurePgReady();
    const sql = onlyVerified
      ? 'SELECT id, customer_name, city, rating, quote, photo_url, verified, created_at FROM testimonials WHERE verified = TRUE ORDER BY id DESC'
      : 'SELECT id, customer_name, city, rating, quote, photo_url, verified, created_at FROM testimonials ORDER BY id DESC';
    const res = await pool.query(sql);
    return res.rows.map((r) => normalizeRowNumbers<TestimonialRecord>(r));
  }
  const db = getSqliteDb();
  const sql = onlyVerified
    ? 'SELECT id, customer_name, city, rating, quote, photo_url, verified, created_at FROM testimonials WHERE verified = 1 ORDER BY id DESC'
    : 'SELECT id, customer_name, city, rating, quote, photo_url, verified, created_at FROM testimonials ORDER BY id DESC';
  return db.prepare(sql).all() as TestimonialRecord[];
}

export async function createTestimonialInDb(input: {
  customerName: string;
  city?: string | null;
  rating?: number | null;
  quote: string;
  verified: boolean;
}): Promise<TestimonialRecord[]> {
  if (isPostgresMode()) {
    const pool = await ensurePgReady();
    await pool.query(
      'INSERT INTO testimonials (customer_name, city, rating, quote, verified) VALUES ($1, $2, $3, $4, $5)',
      [input.customerName, input.city || null, input.rating ?? 5, input.quote, input.verified]
    );
    return listTestimonialsFromDb(false);
  }
  const db = getSqliteDb();
  db.prepare(
    'INSERT INTO testimonials (customer_name, city, rating, quote, verified) VALUES (?, ?, ?, ?, ?)'
  ).run(
    input.customerName,
    input.city || null,
    input.rating ?? 5,
    input.quote,
    input.verified ? 1 : 0
  );
  return listTestimonialsFromDb(false);
}

export async function deleteTestimonialInDb(id: number): Promise<TestimonialRecord[]> {
  if (isPostgresMode()) {
    const pool = await ensurePgReady();
    await pool.query('DELETE FROM testimonials WHERE id = $1', [id]);
    return listTestimonialsFromDb(false);
  }
  const db = getSqliteDb();
  db.prepare('DELETE FROM testimonials WHERE id = ?').run(id);
  return listTestimonialsFromDb(false);
}

// --- ADMIN USERS & SESSIONS ---
export async function findAdminUserByUsername(
  username: string
): Promise<{ id: number; username: string; password_hash: string; role: string } | null> {
  if (isPostgresMode()) {
    const pool = await ensurePgReady();
    const res = await pool.query(
      'SELECT id, username, password_hash, role FROM admin_users WHERE username = $1',
      [username]
    );
    if (res.rows.length === 0) return null;
    return normalizeRowNumbers<{ id: number; username: string; password_hash: string; role: string }>(
      res.rows[0]
    );
  }
  const db = getSqliteDb();
  const row = db
    .prepare('SELECT id, username, password_hash, role FROM admin_users WHERE username = ?')
    .get(username) as
    | { id: number; username: string; password_hash: string; role: string }
    | undefined;
  return row ?? null;
}

export async function insertAdminSessionInDb(
  tokenHash: string,
  adminId: number,
  expiresAt: Date
): Promise<void> {
  if (isPostgresMode()) {
    const pool = await ensurePgReady();
    await pool.query('DELETE FROM admin_sessions WHERE expires_at <= NOW()');
    await pool.query(
      'INSERT INTO admin_sessions (token_hash, admin_id, expires_at) VALUES ($1, $2, $3)',
      [tokenHash, adminId, expiresAt.toISOString()]
    );
    return;
  }
  const db = getSqliteDb();
  db.prepare("DELETE FROM admin_sessions WHERE expires_at <= datetime('now')").run();
  const expiresIso = expiresAt.toISOString().replace('T', ' ').slice(0, 19);
  db.prepare(
    'INSERT INTO admin_sessions (token_hash, admin_id, expires_at) VALUES (?, ?, ?)'
  ).run(tokenHash, adminId, expiresIso);
}

export async function deleteAdminSessionsByAdminId(adminId: number): Promise<void> {
  if (isPostgresMode()) {
    const pool = await ensurePgReady();
    await pool.query('DELETE FROM admin_sessions WHERE admin_id = $1', [adminId]);
    return;
  }
  const db = getSqliteDb();
  db.prepare('DELETE FROM admin_sessions WHERE admin_id = ?').run(adminId);
}

export async function findActiveAdminBySessionHash(
  tokenHash: string
): Promise<{ id: number; username: string; role: string } | null> {
  if (isPostgresMode()) {
    const pool = await ensurePgReady();
    const res = await pool.query(
      `SELECT u.id, u.username, u.role
       FROM admin_sessions s
       INNER JOIN admin_users u ON u.id = s.admin_id
       WHERE s.token_hash = $1 AND s.expires_at > NOW()`,
      [tokenHash]
    );
    if (res.rows.length === 0) return null;
    return normalizeRowNumbers<{ id: number; username: string; role: string }>(res.rows[0]);
  }
  const db = getSqliteDb();
  const row = db
    .prepare(
      `SELECT u.id, u.username, u.role
       FROM admin_sessions s
       INNER JOIN admin_users u ON u.id = s.admin_id
       WHERE s.token_hash = ? AND s.expires_at > datetime('now')`
    )
    .get(tokenHash) as { id: number; username: string; role: string } | undefined;
  return row ?? null;
}
