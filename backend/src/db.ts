import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { SEED_PRODUCTS, type ProductRecord } from './seed.js';

export interface UserRecord {
  email: string;
  name: string;
  points: number;
  addresses: string[];
}

export interface ReviewRecord {
  id: string;
  productId: string;
  author: string;
  device: string;
  rating: number;
  comment: string;
  helpful: number;
  verified: boolean;
  createdAt: string;
}

export type OrderStatus =
  | 'Order Placed'
  | 'Payment Confirmed'
  | 'Processing'
  | 'Packed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered';

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  paymentMethod: 'UPI' | 'Card' | 'COD';
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  items: {
    productId: string;
    name: string;
    swatchName: string;
    device: string;
    qty: number;
    price: number;
  }[];
}

export interface CouponRecord {
  code: string;
  discountPct: number;
  minSubtotal: number;
  active: boolean;
  redemptions: number;
}

export interface SupportTicketRecord {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  status: 'Open' | 'Resolved';
  createdAt: string;
}

export interface AuditLogRecord {
  id: string;
  actor: string;
  action: string;
  timestamp: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const SQLITE_PATH = path.join(DATA_DIR, '7primee.db');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export const db = new DatabaseSync(SQLITE_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    sku TEXT UNIQUE NOT NULL,
    brand TEXT NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price INTEGER NOT NULL,
    compare_at_price INTEGER,
    rating REAL NOT NULL,
    review_count INTEGER NOT NULL,
    in_stock INTEGER NOT NULL DEFAULT 1,
    is_new INTEGER NOT NULL DEFAULT 0,
    is_best_seller INTEGER NOT NULL DEFAULT 0,
    badge TEXT,
    tagline TEXT NOT NULL,
    description TEXT NOT NULL,
    devices_json TEXT NOT NULL,
    swatches_json TEXT NOT NULL,
    specs_json TEXT NOT NULL,
    visual_type TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS users (
    email TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    points INTEGER NOT NULL DEFAULT 250,
    addresses_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    payment_method TEXT NOT NULL,
    subtotal INTEGER NOT NULL,
    discount INTEGER NOT NULL,
    shipping INTEGER NOT NULL,
    total INTEGER NOT NULL,
    status TEXT NOT NULL,
    items_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL,
    author TEXT NOT NULL,
    device TEXT NOT NULL,
    rating INTEGER NOT NULL,
    comment TEXT NOT NULL,
    helpful INTEGER NOT NULL DEFAULT 0,
    verified INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS coupons (
    code TEXT PRIMARY KEY,
    discount_pct INTEGER NOT NULL,
    min_subtotal INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1,
    redemptions INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS tickets (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    topic TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Open',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    actor TEXT NOT NULL,
    action TEXT NOT NULL,
    timestamp TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS subscribers (
    email TEXT PRIMARY KEY,
    created_at TEXT NOT NULL
  );
`);

function seedInitialData() {
  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM products').get();
  if (Number(countRow?.cnt ?? 0) === 0) {
    const stmt = db.prepare(`
      INSERT INTO products (
        id, sku, brand, name, category, price, compare_at_price,
        rating, review_count, in_stock, is_new, is_best_seller, badge,
        tagline, description, devices_json, swatches_json, specs_json, visual_type
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const p of SEED_PRODUCTS) {
      stmt.run(
        p.id,
        p.sku,
        p.brand,
        p.name,
        p.category,
        p.price,
        p.compareAtPrice ?? null,
        p.rating,
        p.reviewCount,
        p.inStock ? 1 : 0,
        p.isNew ? 1 : 0,
        p.isBestSeller ? 1 : 0,
        p.badge ?? null,
        p.tagline,
        p.description,
        JSON.stringify(p.devices),
        JSON.stringify(p.swatches),
        JSON.stringify(p.specs),
        p.visualType
      );
    }
  }

  const couponRow = db.prepare('SELECT COUNT(*) AS cnt FROM coupons').get();
  if (Number(couponRow?.cnt ?? 0) === 0) {
    const cStmt = db.prepare(
      'INSERT INTO coupons (code, discount_pct, min_subtotal, active, redemptions) VALUES (?, ?, ?, ?, ?)'
    );
    cStmt.run('PRIME10', 10, 0, 1, 0);
    cStmt.run('FESTIVE15', 15, 1999, 1, 0);
  }
}

seedInitialData();

function mapProduct(row: Record<string, unknown>): ProductRecord {
  return {
    id: String(row.id),
    sku: String(row.sku),
    brand: String(row.brand),
    name: String(row.name),
    category: String(row.category),
    price: Number(row.price),
    compareAtPrice: row.compare_at_price != null ? Number(row.compare_at_price) : undefined,
    rating: Number(row.rating),
    reviewCount: Number(row.review_count),
    inStock: Boolean(row.in_stock),
    isNew: Boolean(row.is_new),
    isBestSeller: Boolean(row.is_best_seller),
    badge: row.badge != null ? String(row.badge) : undefined,
    tagline: String(row.tagline),
    description: String(row.description),
    devices: JSON.parse(String(row.devices_json)) as string[],
    swatches: JSON.parse(String(row.swatches_json)) as { name: string; hex: string }[],
    specs: JSON.parse(String(row.specs_json)) as { label: string; value: string }[],
    visualType: String(row.visual_type),
  };
}

function mapOrder(row: Record<string, unknown>): OrderRecord {
  return {
    id: String(row.id),
    createdAt: String(row.created_at),
    customerName: String(row.customer_name),
    customerEmail: String(row.customer_email),
    paymentMethod: String(row.payment_method) as OrderRecord['paymentMethod'],
    subtotal: Number(row.subtotal),
    discount: Number(row.discount),
    shipping: Number(row.shipping),
    total: Number(row.total),
    status: String(row.status) as OrderStatus,
    items: JSON.parse(String(row.items_json)) as OrderRecord['items'],
  };
}

function mapReview(row: Record<string, unknown>): ReviewRecord {
  return {
    id: String(row.id),
    productId: String(row.product_id),
    author: String(row.author),
    device: String(row.device),
    rating: Number(row.rating),
    comment: String(row.comment),
    helpful: Number(row.helpful),
    verified: Boolean(row.verified),
    createdAt: String(row.created_at),
  };
}

export const store = {
  listProducts(): ProductRecord[] {
    return db.prepare('SELECT * FROM products').all().map(mapProduct);
  },

  getProductById(id: string): ProductRecord | undefined {
    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    return row ? mapProduct(row) : undefined;
  },

  insertProduct(p: ProductRecord): ProductRecord {
    db.prepare(`
      INSERT INTO products (
        id, sku, brand, name, category, price, compare_at_price,
        rating, review_count, in_stock, is_new, is_best_seller, badge,
        tagline, description, devices_json, swatches_json, specs_json, visual_type
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      p.id, p.sku, p.brand, p.name, p.category, p.price, p.compareAtPrice ?? null,
      p.rating, p.reviewCount, p.inStock ? 1 : 0, p.isNew ? 1 : 0, p.isBestSeller ? 1 : 0,
      p.badge ?? null, p.tagline, p.description,
      JSON.stringify(p.devices), JSON.stringify(p.swatches), JSON.stringify(p.specs), p.visualType
    );
    return p;
  },

  updateProduct(id: string, fields: { inStock?: boolean; price?: number }): ProductRecord | undefined {
    const existing = this.getProductById(id);
    if (!existing) return undefined;
    const nextStock = typeof fields.inStock === 'boolean' ? fields.inStock : existing.inStock;
    const nextPrice = typeof fields.price === 'number' && fields.price > 0 ? fields.price : existing.price;
    db.prepare('UPDATE products SET in_stock = ?, price = ? WHERE id = ?').run(
      nextStock ? 1 : 0,
      nextPrice,
      id
    );
    return { ...existing, inStock: nextStock, price: nextPrice };
  },

  listReviews(productId?: string): ReviewRecord[] {
    const rows = productId
      ? db.prepare('SELECT * FROM reviews WHERE product_id = ? ORDER BY rowid DESC').all(productId)
      : db.prepare('SELECT * FROM reviews ORDER BY rowid DESC').all();
    return rows.map(mapReview);
  },

  insertReview(rev: ReviewRecord): ReviewRecord {
    db.prepare(`
      INSERT INTO reviews (id, product_id, author, device, rating, comment, helpful, verified, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      rev.id, rev.productId, rev.author, rev.device, rev.rating,
      rev.comment, rev.helpful, rev.verified ? 1 : 0, rev.createdAt
    );
    return rev;
  },

  incrementReviewHelpful(id: string): ReviewRecord | undefined {
    db.prepare('UPDATE reviews SET helpful = helpful + 1 WHERE id = ?').run(id);
    const row = db.prepare('SELECT * FROM reviews WHERE id = ?').get(id);
    return row ? mapReview(row) : undefined;
  },

  deleteReview(id: string): void {
    db.prepare('DELETE FROM reviews WHERE id = ?').run(id);
  },

  findOrCreateUser(name: string, email: string): UserRecord {
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (row) {
      return {
        email: String(row.email),
        name: String(row.name),
        points: Number(row.points),
        addresses: JSON.parse(String(row.addresses_json)) as string[],
      };
    }
    const user: UserRecord = {
      email,
      name,
      points: 250,
      addresses: ['420 Indiranagar 100ft Rd, Bengaluru 560038'],
    };
    db.prepare('INSERT INTO users (email, name, points, addresses_json) VALUES (?, ?, ?, ?)').run(
      user.email,
      user.name,
      user.points,
      JSON.stringify(user.addresses)
    );
    return user;
  },

  addUserAddress(email: string, address: string): UserRecord | undefined {
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!row) return undefined;
    const addresses = JSON.parse(String(row.addresses_json)) as string[];
    addresses.push(address);
    db.prepare('UPDATE users SET addresses_json = ? WHERE email = ?').run(
      JSON.stringify(addresses),
      email
    );
    return {
      email: String(row.email),
      name: String(row.name),
      points: Number(row.points),
      addresses,
    };
  },

  listCoupons(): CouponRecord[] {
    return db
      .prepare('SELECT * FROM coupons')
      .all()
      .map((r) => ({
        code: String(r.code),
        discountPct: Number(r.discount_pct),
        minSubtotal: Number(r.min_subtotal),
        active: Boolean(r.active),
        redemptions: Number(r.redemptions),
      }));
  },

  upsertCoupon(c: CouponRecord): CouponRecord {
    db.prepare(`
      INSERT INTO coupons (code, discount_pct, min_subtotal, active, redemptions)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(code) DO UPDATE SET discount_pct = excluded.discount_pct, min_subtotal = excluded.min_subtotal, active = excluded.active
    `).run(c.code, c.discountPct, c.minSubtotal, c.active ? 1 : 0, c.redemptions);
    return c;
  },

  listOrders(email?: string): OrderRecord[] {
    const rows = email
      ? db.prepare('SELECT * FROM orders WHERE LOWER(customer_email) = ? ORDER BY rowid DESC').all(email.toLowerCase())
      : db.prepare('SELECT * FROM orders ORDER BY rowid DESC').all();
    return rows.map(mapOrder);
  },

  createOrderTransaction(order: OrderRecord, usedCouponCode?: string): OrderRecord {
    db.exec('BEGIN');
    try {
      db.prepare(`
        INSERT INTO orders (
          id, created_at, customer_name, customer_email, payment_method,
          subtotal, discount, shipping, total, status, items_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        order.id, order.createdAt, order.customerName, order.customerEmail,
        order.paymentMethod, order.subtotal, order.discount, order.shipping,
        order.total, order.status, JSON.stringify(order.items)
      );
      if (usedCouponCode) {
        db.prepare('UPDATE coupons SET redemptions = redemptions + 1 WHERE code = ?').run(usedCouponCode);
      }
      db.prepare('UPDATE users SET points = points + 100 WHERE email = ?').run(
        order.customerEmail.toLowerCase()
      );
      db.exec('COMMIT');
      return order;
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  },

  updateOrderStatus(id: string, status: OrderStatus): OrderRecord | undefined {
    db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, id);
    const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    return row ? mapOrder(row) : undefined;
  },

  listTickets(): SupportTicketRecord[] {
    return db
      .prepare('SELECT * FROM tickets ORDER BY rowid DESC')
      .all()
      .map((r) => ({
        id: String(r.id),
        name: String(r.name),
        email: String(r.email),
        topic: String(r.topic),
        message: String(r.message),
        status: String(r.status) as 'Open' | 'Resolved',
        createdAt: String(r.created_at),
      }));
  },

  insertTicket(t: SupportTicketRecord): SupportTicketRecord {
    db.prepare(
      'INSERT INTO tickets (id, name, email, topic, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(t.id, t.name, t.email, t.topic, t.message, t.status, t.createdAt);
    return t;
  },

  listAuditLogs(): AuditLogRecord[] {
    return db
      .prepare('SELECT * FROM audit_logs ORDER BY rowid DESC LIMIT 50')
      .all()
      .map((r) => ({
        id: String(r.id),
        actor: String(r.actor),
        action: String(r.action),
        timestamp: String(r.timestamp),
      }));
  },

  insertAuditLog(actor: string, action: string): void {
    db.prepare(
      'INSERT INTO audit_logs (id, actor, action, timestamp) VALUES (?, ?, ?, ?)'
    ).run(`aud-${Date.now()}`, actor, action, new Date().toLocaleTimeString('en-IN'));
  },

  addSubscriber(email: string): void {
    db.prepare(
      'INSERT OR IGNORE INTO subscribers (email, created_at) VALUES (?, ?)'
    ).run(email, new Date().toISOString());
  },
};
