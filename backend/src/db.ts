import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  SEED_PRODUCTS,
  enrichProductDetails,
  type ProductImageSlide,
  type ProductRecord,
} from './seed.js';
import { PRIMARY_ROLES, ROLE_PERMISSIONS, type RoleName } from './rbac.js';

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  role: RoleName;
  active: boolean;
  points: number;
  addresses: string[];
  storeLocation?: string;
  phone?: string;
  createdAt: string;
}

export interface SessionRecord {
  token: string;
  userId: string;
  email: string;
  name: string;
  role: RoleName;
  createdAt: string;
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
  | 'Delivered'
  | 'Cancelled'
  | 'Return Requested';

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  paymentMethod: 'UPI' | 'Card' | 'COD' | 'Cash';
  fulfillmentType: 'delivery' | 'pickup';
  orderChannel: 'online' | 'pos';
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

export interface DeliveryAssignmentRecord {
  id: string;
  orderId: string;
  partnerEmail: string;
  partnerName: string;
  customerName: string;
  deliveryAddress: string;
  orderTotal: number;
  paymentMethod: string;
  status: 'Assigned' | 'Out for Delivery' | 'Delivered' | 'Failed';
  codCollected: boolean;
  proofNote: string;
  failureReason: string;
  updatedAt: string;
}

export interface DeliveryStatusHistoryRecord {
  id: string;
  assignmentId: string;
  status: string;
  note: string;
  timestamp: string;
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

export interface StoreSettingsRecord {
  storeName: string;
  freeShippingThreshold: number;
  shippingFee: number;
  supportEmail: string;
  pickupAddress: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const SQLITE_PATH = path.join(DATA_DIR, '7primee.db');
export const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads', 'products');
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(`7primee_salt_${password}`).digest('hex');
}

export const db = new DatabaseSync(SQLITE_PATH);
db.exec('PRAGMA busy_timeout = 5000;');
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

  CREATE TABLE IF NOT EXISTS roles (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    description TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS permissions (
    id TEXT PRIMARY KEY,
    key TEXT UNIQUE NOT NULL
  );

  CREATE TABLE IF NOT EXISTS role_permissions (
    role_id TEXT NOT NULL,
    permission_id TEXT NOT NULL,
    PRIMARY KEY (role_id, permission_id)
  );

  CREATE TABLE IF NOT EXISTS users (
    email TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    points INTEGER NOT NULL DEFAULT 250,
    addresses_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS user_roles (
    user_email TEXT NOT NULL,
    role_id TEXT NOT NULL,
    PRIMARY KEY (user_email, role_id)
  );

  CREATE TABLE IF NOT EXISTS customers (
    user_email TEXT PRIMARY KEY,
    loyalty_points INTEGER NOT NULL DEFAULT 250,
    addresses_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS employees (
    user_email TEXT PRIMARY KEY,
    role_name TEXT NOT NULL,
    store_location TEXT NOT NULL,
    phone TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_email TEXT NOT NULL,
    role TEXT NOT NULL,
    created_at TEXT NOT NULL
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

  CREATE TABLE IF NOT EXISTS delivery_assignments (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL,
    partner_email TEXT NOT NULL,
    partner_name TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    delivery_address TEXT NOT NULL,
    order_total INTEGER NOT NULL,
    payment_method TEXT NOT NULL,
    status TEXT NOT NULL,
    cod_collected INTEGER NOT NULL DEFAULT 0,
    proof_note TEXT NOT NULL DEFAULT '',
    failure_reason TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS delivery_status_history (
    id TEXT PRIMARY KEY,
    assignment_id TEXT NOT NULL,
    status TEXT NOT NULL,
    note TEXT NOT NULL,
    timestamp TEXT NOT NULL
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

  CREATE TABLE IF NOT EXISTS store_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    store_name TEXT NOT NULL,
    free_shipping_threshold INTEGER NOT NULL,
    shipping_fee INTEGER NOT NULL,
    support_email TEXT NOT NULL,
    pickup_address TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS product_images (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL,
    file_name TEXT NOT NULL,
    url TEXT NOT NULL,
    label TEXT NOT NULL,
    view_mode TEXT NOT NULL DEFAULT 'hero',
    created_at TEXT NOT NULL
  );
`);

function ensureColumn(table: string, col: string, defSql: string) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!cols.some((c) => c.name === col)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${defSql}`);
  }
}

// Non-destructive schema migrations on existing tables
ensureColumn('users', 'id', "TEXT NOT NULL DEFAULT ''");
ensureColumn('users', 'password_hash', "TEXT NOT NULL DEFAULT ''");
ensureColumn('users', 'role', "TEXT NOT NULL DEFAULT 'CUSTOMER'");
ensureColumn('users', 'active', 'INTEGER NOT NULL DEFAULT 1');
ensureColumn('users', 'created_at', "TEXT NOT NULL DEFAULT ''");
ensureColumn('orders', 'fulfillment_type', "TEXT NOT NULL DEFAULT 'delivery'");
ensureColumn('orders', 'order_channel', "TEXT NOT NULL DEFAULT 'online'");
ensureColumn('products', 'images_json', "TEXT NOT NULL DEFAULT '[]'");
ensureColumn('products', 'highlights_json', "TEXT NOT NULL DEFAULT '[]'");
ensureColumn('products', 'in_the_box_json', "TEXT NOT NULL DEFAULT '[]'");
ensureColumn('products', 'warranty', "TEXT NOT NULL DEFAULT '24 Months 7 primee Replacement Warranty'");
ensureColumn('products', 'manufacturer', "TEXT NOT NULL DEFAULT '7 primee Hardware Labs, Bengaluru'");

function seedRbacAndAccounts() {
  const roleDesc: Record<RoleName, string> = {
    CUSTOMER: 'Shopper account for orders, reviews, wishlist, and returns',
    SUPER_ADMIN: 'Complete platform authority across users, store, and settings',
    STORE_MANAGER: 'Daily store operations, POS billing, inventory, and delivery assignment',
    DELIVERY_PARTNER: 'Assigned deliveries, COD collection, and delivery proof updates',
  };

  for (const r of PRIMARY_ROLES) {
    db.prepare('INSERT OR IGNORE INTO roles (id, name, description) VALUES (?, ?, ?)').run(
      `role_${r.toLowerCase()}`,
      r,
      roleDesc[r]
    );
    for (const perm of ROLE_PERMISSIONS[r]) {
      const permId = `perm_${perm.replace(':', '_')}`;
      db.prepare('INSERT OR IGNORE INTO permissions (id, key) VALUES (?, ?)').run(permId, perm);
      db.prepare('INSERT OR IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)').run(
        `role_${r.toLowerCase()}`,
        permId
      );
    }
  }

  const defaultAccounts: {
    id: string;
    email: string;
    name: string;
    password: string;
    role: RoleName;
    location?: string;
    phone?: string;
  }[] = [
    {
      id: 'usr_customer_1',
      email: 'customer@7primee.store',
      name: 'Aarav Mehta',
      password: 'Customer@123',
      role: 'CUSTOMER',
    },
    {
      id: 'usr_admin_1',
      email: 'admin@7primee.store',
      name: 'Himanshu Admin',
      password: 'Admin@123',
      role: 'SUPER_ADMIN',
      location: 'HQ Operations',
      phone: '+91 98000 00001',
    },
    {
      id: 'usr_manager_1',
      email: 'manager@7primee.store',
      name: 'Priya Nair',
      password: 'Manager@123',
      role: 'STORE_MANAGER',
      location: 'Bengaluru Flagship Store',
      phone: '+91 98000 00002',
    },
    {
      id: 'usr_delivery_1',
      email: 'delivery@7primee.store',
      name: 'Vikram Singh',
      password: 'Delivery@123',
      role: 'DELIVERY_PARTNER',
      location: 'Bengaluru Central Zone',
      phone: '+91 98000 00003',
    },
  ];

  for (const acc of defaultAccounts) {
    const existing = db.prepare('SELECT email FROM users WHERE email = ?').get(acc.email);
    if (!existing) {
      db.prepare(
        `INSERT INTO users (id, email, name, password_hash, role, active, points, addresses_json, created_at)
         VALUES (?, ?, ?, ?, ?, 1, 250, ?, ?)`
      ).run(
        acc.id,
        acc.email,
        acc.name,
        hashPassword(acc.password),
        acc.role,
        JSON.stringify(['420 Indiranagar 100ft Rd, Bengaluru 560038']),
        new Date().toISOString()
      );
    } else {
      db.prepare(
        'UPDATE users SET id = ?, password_hash = ?, role = ?, active = 1 WHERE email = ?'
      ).run(acc.id, hashPassword(acc.password), acc.role, acc.email);
    }

    db.prepare('INSERT OR IGNORE INTO user_roles (user_email, role_id) VALUES (?, ?)').run(
      acc.email,
      `role_${acc.role.toLowerCase()}`
    );

    if (acc.role === 'CUSTOMER') {
      db.prepare(
        'INSERT OR IGNORE INTO customers (user_email, loyalty_points, addresses_json) VALUES (?, 250, ?)'
      ).run(acc.email, JSON.stringify(['420 Indiranagar 100ft Rd, Bengaluru 560038']));
    } else {
      db.prepare(
        'INSERT OR IGNORE INTO employees (user_email, role_name, store_location, phone, active) VALUES (?, ?, ?, ?, 1)'
      ).run(acc.email, acc.role, acc.location ?? 'Main Store', acc.phone ?? '+91 98000 00000');
    }
  }

  db.prepare(
    `INSERT OR IGNORE INTO store_settings (id, store_name, free_shipping_threshold, shipping_fee, support_email, pickup_address)
     VALUES (1, '7 primee', 499, 79, 'support@7primee.store', '420 Indiranagar 100ft Rd, Bengaluru 560038')`
  ).run();
}

function seedInitialData() {
  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM products').get();
  if (Number(countRow?.cnt ?? 0) === 0) {
    const stmt = db.prepare(`
      INSERT INTO products (
        id, sku, brand, name, category, price, compare_at_price,
        rating, review_count, in_stock, is_new, is_best_seller, badge,
        tagline, description, devices_json, swatches_json, specs_json, visual_type,
        images_json, highlights_json, in_the_box_json, warranty, manufacturer
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const raw of SEED_PRODUCTS) {
      const p = enrichProductDetails(raw);
      stmt.run(
        p.id, p.sku, p.brand, p.name, p.category, p.price, p.compareAtPrice ?? null,
        p.rating, p.reviewCount, p.inStock ? 1 : 0, p.isNew ? 1 : 0, p.isBestSeller ? 1 : 0,
        p.badge ?? null, p.tagline, p.description,
        JSON.stringify(p.devices), JSON.stringify(p.swatches), JSON.stringify(p.specs), p.visualType,
        JSON.stringify(p.images), JSON.stringify(p.highlights), JSON.stringify(p.inTheBox),
        p.warranty ?? '24 Months 7 primee Replacement Warranty',
        p.manufacturer ?? '7 primee Hardware Labs, Bengaluru'
      );
    }
  } else {
    // Backfill newly added rich product detail columns for existing SQLite rows
    const existingRows = db.prepare('SELECT * FROM products').all();
    for (const row of existingRows) {
      const imgs = JSON.parse(String(row.images_json || '[]')) as ProductImageSlide[];
      if (imgs.length === 0) {
        const mapped = enrichProductDetails(mapProduct(row));
        db.prepare(
          `UPDATE products
           SET images_json = ?, highlights_json = ?, in_the_box_json = ?, warranty = ?, manufacturer = ?
           WHERE id = ?`
        ).run(
          JSON.stringify(mapped.images),
          JSON.stringify(mapped.highlights),
          JSON.stringify(mapped.inTheBox),
          mapped.warranty ?? '24 Months 7 primee Replacement Warranty',
          mapped.manufacturer ?? '7 primee Hardware Labs, Bengaluru',
          mapped.id
        );
      }
    }
  }

  const revCount = db.prepare('SELECT COUNT(*) AS cnt FROM reviews').get();
  if (Number(revCount?.cnt ?? 0) === 0) {
    const revStmt = db.prepare(`
      INSERT INTO reviews (id, product_id, author, device, rating, comment, helpful, verified, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);
    const seedReviews: [string, string, string, string, number, string, number, string][] = [
      ['rev_seed_1', 'maglock-aramid-case', 'Rohan Kulkarni', 'iPhone 16 / 15', 5, 'Ultra-thin aramid weave feels grippy without bulk and locks firmly onto my Qi2 desk dock.', 18, 'Nov 12, 2026'],
      ['rev_seed_2', 'maglock-aramid-case', 'Sneha Iyer', 'Galaxy S25 / S24', 5, 'CNC camera rim sits higher than the lenses and the N52 magnet ring is rock solid in the car.', 11, 'Nov 19, 2026'],
      ['rev_seed_3', 'gan-65w-charger', 'Karthik Rao', 'USB-C Universal', 5, 'Replaced both my laptop brick and phone adapter with this one pocketable 65W GaN charger.', 24, 'Nov 10, 2026'],
      ['rev_seed_4', 'qi2-10k-powerbank', 'Ananya Sharma', 'iPhone 16 / 15', 5, 'True 15W Qi2 snapping speed with zero heat spike. Fits comfortably in jeans.', 15, 'Nov 15, 2026'],
      ['rev_seed_5', 'usb-c-240w-braided', 'Devansh Patel', 'USB-C Universal', 4, 'Thick aramid braid and E-Marker chip holds 100W+ steady on my MacBook Pro.', 9, 'Nov 18, 2026'],
      ['rev_seed_6', 'usb-c-dac-earbuds', 'Meera Krishnan', 'Pixel 9', 5, 'Clean 32-bit DAC output with zero hiss and braided cable doesn’t tangle in my bag.', 13, 'Nov 21, 2026'],
    ];
    for (const r of seedReviews) {
      revStmt.run(...r);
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

  seedRbacAndAccounts();
}

seedInitialData();

function mapProduct(row: Record<string, unknown>): ProductRecord {
  const base: ProductRecord = {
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
    images: JSON.parse(String(row.images_json || '[]')) as ProductImageSlide[],
    highlights: JSON.parse(String(row.highlights_json || '[]')) as string[],
    inTheBox: JSON.parse(String(row.in_the_box_json || '[]')) as string[],
    warranty: row.warranty ? String(row.warranty) : undefined,
    manufacturer: row.manufacturer ? String(row.manufacturer) : undefined,
  };
  return enrichProductDetails(base);
}

function mapUser(row: Record<string, unknown>): UserRecord {
  const emp = db
    .prepare('SELECT store_location, phone FROM employees WHERE user_email = ?')
    .get(String(row.email));
  return {
    id: String(row.id || `usr_${String(row.email)}`),
    email: String(row.email),
    name: String(row.name),
    role: (String(row.role || 'CUSTOMER') as RoleName),
    active: Boolean(row.active ?? 1),
    points: Number(row.points ?? 250),
    addresses: JSON.parse(String(row.addresses_json || '[]')) as string[],
    storeLocation: emp ? String(emp.store_location) : undefined,
    phone: emp ? String(emp.phone) : undefined,
    createdAt: String(row.created_at || ''),
  };
}

function mapOrder(row: Record<string, unknown>): OrderRecord {
  return {
    id: String(row.id),
    createdAt: String(row.created_at),
    customerName: String(row.customer_name),
    customerEmail: String(row.customer_email),
    paymentMethod: String(row.payment_method) as OrderRecord['paymentMethod'],
    fulfillmentType: (String(row.fulfillment_type || 'delivery') as 'delivery' | 'pickup'),
    orderChannel: (String(row.order_channel || 'online') as 'online' | 'pos'),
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

function mapDelivery(row: Record<string, unknown>): DeliveryAssignmentRecord {
  return {
    id: String(row.id),
    orderId: String(row.order_id),
    partnerEmail: String(row.partner_email),
    partnerName: String(row.partner_name),
    customerName: String(row.customer_name),
    deliveryAddress: String(row.delivery_address),
    orderTotal: Number(row.order_total),
    paymentMethod: String(row.payment_method),
    status: String(row.status) as DeliveryAssignmentRecord['status'],
    codCollected: Boolean(row.cod_collected),
    proofNote: String(row.proof_note || ''),
    failureReason: String(row.failure_reason || ''),
    updatedAt: String(row.updated_at),
  };
}

export const store = {
  listProducts(): ProductRecord[] {
    return db
      .prepare('SELECT * FROM products ORDER BY CASE WHEN rowid > 12 THEN 0 ELSE 1 END, rowid DESC')
      .all()
      .map(mapProduct);
  },

  getProductById(id: string): ProductRecord | undefined {
    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    return row ? mapProduct(row) : undefined;
  },

  insertProduct(raw: ProductRecord): ProductRecord {
    const p = enrichProductDetails(raw);
    db.prepare(`
      INSERT INTO products (
        id, sku, brand, name, category, price, compare_at_price,
        rating, review_count, in_stock, is_new, is_best_seller, badge,
        tagline, description, devices_json, swatches_json, specs_json, visual_type,
        images_json, highlights_json, in_the_box_json, warranty, manufacturer
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      p.id, p.sku, p.brand, p.name, p.category, p.price, p.compareAtPrice ?? null,
      p.rating, p.reviewCount, p.inStock ? 1 : 0, p.isNew ? 1 : 0, p.isBestSeller ? 1 : 0,
      p.badge ?? null, p.tagline, p.description,
      JSON.stringify(p.devices), JSON.stringify(p.swatches), JSON.stringify(p.specs), p.visualType,
      JSON.stringify(p.images), JSON.stringify(p.highlights), JSON.stringify(p.inTheBox),
      p.warranty ?? '24 Months 7 primee Replacement Warranty',
      p.manufacturer ?? '7 primee Hardware Labs, Bengaluru'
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

  saveProductImages(
    productId: string,
    items: { dataUrl?: string; url?: string; label?: string; viewMode?: ProductImageSlide['viewMode'] }[]
  ): ProductImageSlide[] {
    const existing = this.getProductById(productId);
    if (!existing) return [];
    const saved: ProductImageSlide[] = [];

    items.forEach((item, idx) => {
      const label = String(item.label || `Product View ${idx + 1}`).trim();
      const viewMode: ProductImageSlide['viewMode'] =
        item.viewMode === 'angle' || item.viewMode === 'detail' || item.viewMode === 'lifestyle'
          ? item.viewMode
          : 'hero';
      let finalUrl = String(item.url || '').trim();
      let fileName = `${productId}-${idx + 1}`;

      if (item.dataUrl && item.dataUrl.startsWith('data:image/')) {
        const match = /^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/.exec(item.dataUrl);
        if (match) {
          const ext = match[1] === 'jpeg' ? 'jpg' : match[1].replace(/[^a-z0-9]/gi, '').slice(0, 5) || 'png';
          fileName = `${productId}-${idx + 1}-${Date.now()}.${ext}`;
          const filePath = path.join(UPLOAD_DIR, fileName);
          const buf = Buffer.from(match[2], 'base64');
          fs.writeFileSync(filePath, buf);
          const publicUploadDir = path.resolve(process.cwd(), '..', 'frontend', 'public', 'uploads', 'products');
          if (fs.existsSync(path.resolve(process.cwd(), '..', 'frontend', 'public'))) {
            fs.mkdirSync(publicUploadDir, { recursive: true });
            fs.writeFileSync(path.join(publicUploadDir, fileName), buf);
          }
          finalUrl = `/uploads/products/${fileName}`;
        }
      }

      if (!finalUrl) return;
      const slide: ProductImageSlide = { url: finalUrl, label, viewMode };
      saved.push(slide);
      db.prepare(
        `INSERT OR REPLACE INTO product_images (id, product_id, file_name, url, label, view_mode, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).run(
        `pimg_${productId}_${Date.now()}_${idx}`,
        productId,
        fileName,
        finalUrl,
        label,
        viewMode,
        new Date().toISOString()
      );
    });

    if (saved.length > 0) {
      db.prepare('UPDATE products SET images_json = ? WHERE id = ?').run(
        JSON.stringify(saved),
        productId
      );
    }
    return saved;
  },

  replaceProduct(
    id: string,
    fields: Partial<ProductRecord> & {
      uploadedImages?: { dataUrl?: string; url?: string; label?: string; viewMode?: ProductImageSlide['viewMode'] }[];
    }
  ): ProductRecord | undefined {
    const existing = this.getProductById(id);
    if (!existing) return undefined;

    const merged: ProductRecord = {
      ...existing,
      name: fields.name ? String(fields.name).trim() : existing.name,
      brand: fields.brand ? String(fields.brand).trim() : existing.brand,
      category: fields.category ? String(fields.category).trim() : existing.category,
      price: typeof fields.price === 'number' && fields.price > 0 ? Math.round(fields.price) : existing.price,
      compareAtPrice:
        typeof fields.compareAtPrice === 'number' && fields.compareAtPrice > 0
          ? Math.round(fields.compareAtPrice)
          : fields.compareAtPrice === undefined
          ? existing.compareAtPrice
          : undefined,
      inStock: typeof fields.inStock === 'boolean' ? fields.inStock : existing.inStock,
      tagline: fields.tagline ? String(fields.tagline).trim() : existing.tagline,
      description: fields.description ? String(fields.description).trim() : existing.description,
      devices: Array.isArray(fields.devices) && fields.devices.length > 0 ? fields.devices : existing.devices,
      swatches: Array.isArray(fields.swatches) && fields.swatches.length > 0 ? fields.swatches : existing.swatches,
      specs: Array.isArray(fields.specs) && fields.specs.length > 0 ? fields.specs : existing.specs,
      highlights: Array.isArray(fields.highlights) && fields.highlights.length > 0 ? fields.highlights : existing.highlights,
      inTheBox: Array.isArray(fields.inTheBox) && fields.inTheBox.length > 0 ? fields.inTheBox : existing.inTheBox,
      warranty: fields.warranty ? String(fields.warranty).trim() : existing.warranty,
      manufacturer: fields.manufacturer ? String(fields.manufacturer).trim() : existing.manufacturer,
      images: Array.isArray(fields.images) && fields.images.length > 0 ? fields.images : existing.images,
    };

    db.prepare(`
      UPDATE products
      SET name = ?, brand = ?, category = ?, price = ?, compare_at_price = ?,
          in_stock = ?, tagline = ?, description = ?, devices_json = ?,
          swatches_json = ?, specs_json = ?, images_json = ?, highlights_json = ?,
          in_the_box_json = ?, warranty = ?, manufacturer = ?
      WHERE id = ?
    `).run(
      merged.name,
      merged.brand,
      merged.category,
      merged.price,
      merged.compareAtPrice ?? null,
      merged.inStock ? 1 : 0,
      merged.tagline,
      merged.description,
      JSON.stringify(merged.devices),
      JSON.stringify(merged.swatches),
      JSON.stringify(merged.specs),
      JSON.stringify(merged.images ?? []),
      JSON.stringify(merged.highlights ?? []),
      JSON.stringify(merged.inTheBox ?? []),
      merged.warranty ?? '24 Months 7 primee Replacement Warranty',
      merged.manufacturer ?? '7 primee Hardware Labs, Bengaluru',
      id
    );

    if (Array.isArray(fields.uploadedImages) && fields.uploadedImages.length > 0) {
      this.saveProductImages(id, fields.uploadedImages);
    }

    return this.getProductById(id);
  },

  deleteProduct(id: string): boolean {
    const existing = this.getProductById(id);
    if (!existing) return false;
    db.prepare('DELETE FROM product_images WHERE product_id = ?').run(id);
    db.prepare('DELETE FROM products WHERE id = ?').run(id);
    return true;
  },

  authenticateUser(email: string, password: string): UserRecord | null {
    const row = db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(email.toLowerCase());
    if (!row || !Boolean(row.active ?? 1)) return null;
    if (String(row.password_hash) && String(row.password_hash) !== hashPassword(password)) {
      return null;
    }
    return mapUser(row);
  },

  registerCustomer(name: string, email: string, password: string): UserRecord | { error: string } {
    const cleanEmail = email.toLowerCase();
    const existing = db.prepare('SELECT email FROM users WHERE email = ?').get(cleanEmail);
    if (existing) return { error: 'Email already registered' };
    const id = `usr_${Date.now()}`;
    const addresses = ['420 Indiranagar 100ft Rd, Bengaluru 560038'];
    db.prepare(
      `INSERT INTO users (id, email, name, password_hash, role, active, points, addresses_json, created_at)
       VALUES (?, ?, ?, ?, 'CUSTOMER', 1, 250, ?, ?)`
    ).run(id, cleanEmail, name, hashPassword(password), JSON.stringify(addresses), new Date().toISOString());
    db.prepare('INSERT OR IGNORE INTO user_roles (user_email, role_id) VALUES (?, ?)').run(
      cleanEmail,
      'role_customer'
    );
    db.prepare(
      'INSERT OR IGNORE INTO customers (user_email, loyalty_points, addresses_json) VALUES (?, 250, ?)'
    ).run(cleanEmail, JSON.stringify(addresses));
    return this.getUserByEmail(cleanEmail)!;
  },

  getUserByEmail(email: string): UserRecord | undefined {
    const row = db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(email.toLowerCase());
    return row ? mapUser(row) : undefined;
  },

  listUsers(roleFilter?: RoleName): UserRecord[] {
    const rows = roleFilter
      ? db.prepare('SELECT * FROM users WHERE role = ? ORDER BY created_at DESC').all(roleFilter)
      : db.prepare('SELECT * FROM users ORDER BY created_at DESC').all();
    return rows.map(mapUser);
  },

  createManagedUser(input: {
    name: string;
    email: string;
    password: string;
    role: RoleName;
    storeLocation?: string;
    phone?: string;
  }): UserRecord | { error: string } {
    const cleanEmail = input.email.toLowerCase();
    if (db.prepare('SELECT email FROM users WHERE email = ?').get(cleanEmail)) {
      return { error: 'User with this email already exists' };
    }
    const id = `usr_${Date.now()}`;
    const addresses = [input.storeLocation || 'Bengaluru Store'];
    db.prepare(
      `INSERT INTO users (id, email, name, password_hash, role, active, points, addresses_json, created_at)
       VALUES (?, ?, ?, ?, ?, 1, 0, ?, ?)`
    ).run(
      id,
      cleanEmail,
      input.name,
      hashPassword(input.password),
      input.role,
      JSON.stringify(addresses),
      new Date().toISOString()
    );
    db.prepare('INSERT OR IGNORE INTO user_roles (user_email, role_id) VALUES (?, ?)').run(
      cleanEmail,
      `role_${input.role.toLowerCase()}`
    );
    if (input.role === 'CUSTOMER') {
      db.prepare(
        'INSERT OR IGNORE INTO customers (user_email, loyalty_points, addresses_json) VALUES (?, 250, ?)'
      ).run(cleanEmail, JSON.stringify(addresses));
    } else {
      db.prepare(
        'INSERT OR IGNORE INTO employees (user_email, role_name, store_location, phone, active) VALUES (?, ?, ?, ?, 1)'
      ).run(
        cleanEmail,
        input.role,
        input.storeLocation || 'Main Store',
        input.phone || '+91 98000 00000'
      );
    }
    return this.getUserByEmail(cleanEmail)!;
  },

  toggleUserActive(email: string): UserRecord | undefined {
    const existing = this.getUserByEmail(email);
    if (!existing) return undefined;
    const nextActive = existing.active ? 0 : 1;
    db.prepare('UPDATE users SET active = ? WHERE email = ?').run(nextActive, existing.email);
    db.prepare('UPDATE employees SET active = ? WHERE user_email = ?').run(nextActive, existing.email);
    return this.getUserByEmail(existing.email);
  },

  createSession(user: UserRecord): SessionRecord {
    const token = crypto.randomBytes(24).toString('hex');
    const createdAt = new Date().toISOString();
    db.prepare('INSERT INTO sessions (token, user_email, role, created_at) VALUES (?, ?, ?, ?)').run(
      token,
      user.email,
      user.role,
      createdAt
    );
    return { token, userId: user.id, email: user.email, name: user.name, role: user.role, createdAt };
  },

  getSession(token: string): UserRecord | undefined {
    const sess = db.prepare('SELECT user_email FROM sessions WHERE token = ?').get(token);
    if (!sess) return undefined;
    const user = this.getUserByEmail(String(sess.user_email));
    return user && user.active ? user : undefined;
  },

  deleteSession(token: string): void {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
  },

  addUserAddress(email: string, address: string): UserRecord | undefined {
    const existing = this.getUserByEmail(email);
    if (!existing) return undefined;
    const addresses = [...existing.addresses, address];
    db.prepare('UPDATE users SET addresses_json = ? WHERE email = ?').run(
      JSON.stringify(addresses),
      existing.email
    );
    return this.getUserByEmail(existing.email);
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

  getOrderById(id: string): OrderRecord | undefined {
    const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    return row ? mapOrder(row) : undefined;
  },

  createOrderTransaction(order: OrderRecord, usedCouponCode?: string): OrderRecord {
    db.exec('BEGIN');
    try {
      db.prepare(`
        INSERT INTO orders (
          id, created_at, customer_name, customer_email, payment_method,
          fulfillment_type, order_channel, subtotal, discount, shipping, total, status, items_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        order.id, order.createdAt, order.customerName, order.customerEmail,
        order.paymentMethod, order.fulfillmentType, order.orderChannel,
        order.subtotal, order.discount, order.shipping, order.total, order.status,
        JSON.stringify(order.items)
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
    return this.getOrderById(id);
  },

  listDeliveries(partnerEmail?: string): DeliveryAssignmentRecord[] {
    const rows = partnerEmail
      ? db
          .prepare('SELECT * FROM delivery_assignments WHERE LOWER(partner_email) = ? ORDER BY rowid DESC')
          .all(partnerEmail.toLowerCase())
      : db.prepare('SELECT * FROM delivery_assignments ORDER BY rowid DESC').all();
    return rows.map(mapDelivery);
  },

  assignDelivery(input: {
    order: OrderRecord;
    partner: UserRecord;
    deliveryAddress: string;
  }): DeliveryAssignmentRecord {
    const id = `DLV-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date().toLocaleTimeString('en-IN');
    const assignment: DeliveryAssignmentRecord = {
      id,
      orderId: input.order.id,
      partnerEmail: input.partner.email,
      partnerName: input.partner.name,
      customerName: input.order.customerName,
      deliveryAddress: input.deliveryAddress,
      orderTotal: input.order.total,
      paymentMethod: input.order.paymentMethod,
      status: 'Assigned',
      codCollected: false,
      proofNote: '',
      failureReason: '',
      updatedAt: now,
    };
    db.prepare(
      `INSERT INTO delivery_assignments (
        id, order_id, partner_email, partner_name, customer_name, delivery_address,
        order_total, payment_method, status, cod_collected, proof_note, failure_reason, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, '', '', ?)`
    ).run(
      assignment.id,
      assignment.orderId,
      assignment.partnerEmail,
      assignment.partnerName,
      assignment.customerName,
      assignment.deliveryAddress,
      assignment.orderTotal,
      assignment.paymentMethod,
      assignment.status,
      assignment.updatedAt
    );
    db.prepare(
      'INSERT INTO delivery_status_history (id, assignment_id, status, note, timestamp) VALUES (?, ?, ?, ?, ?)'
    ).run(`dsh-${Date.now()}`, id, 'Assigned', `Assigned to ${input.partner.name}`, now);
    this.updateOrderStatus(input.order.id, 'Shipped');
    return assignment;
  },

  updateDelivery(
    id: string,
    partnerEmail: string,
    patch: {
      status: DeliveryAssignmentRecord['status'];
      codCollected?: boolean;
      proofNote?: string;
      failureReason?: string;
    }
  ): DeliveryAssignmentRecord | null {
    const row = db.prepare('SELECT * FROM delivery_assignments WHERE id = ?').get(id);
    if (!row) return null;
    if (String(row.partner_email).toLowerCase() !== partnerEmail.toLowerCase()) {
      return null;
    }
    const now = new Date().toLocaleTimeString('en-IN');
    db.prepare(
      `UPDATE delivery_assignments
       SET status = ?, cod_collected = ?, proof_note = ?, failure_reason = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      patch.status,
      patch.codCollected ? 1 : 0,
      patch.proofNote ?? String(row.proof_note || ''),
      patch.failureReason ?? String(row.failure_reason || ''),
      now,
      id
    );
    db.prepare(
      'INSERT INTO delivery_status_history (id, assignment_id, status, note, timestamp) VALUES (?, ?, ?, ?, ?)'
    ).run(
      `dsh-${Date.now()}`,
      id,
      patch.status,
      patch.proofNote || patch.failureReason || `Status updated to ${patch.status}`,
      now
    );
    const orderId = String(row.order_id);
    if (patch.status === 'Out for Delivery') this.updateOrderStatus(orderId, 'Out for Delivery');
    if (patch.status === 'Delivered') this.updateOrderStatus(orderId, 'Delivered');
    const updatedRow = db.prepare('SELECT * FROM delivery_assignments WHERE id = ?').get(id);
    return updatedRow ? mapDelivery(updatedRow) : null;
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
      .prepare('SELECT * FROM audit_logs ORDER BY rowid DESC LIMIT 60')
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

  getSettings(): StoreSettingsRecord {
    const row = db.prepare('SELECT * FROM store_settings WHERE id = 1').get();
    return {
      storeName: String(row?.store_name || '7 primee'),
      freeShippingThreshold: Number(row?.free_shipping_threshold ?? 499),
      shippingFee: Number(row?.shipping_fee ?? 79),
      supportEmail: String(row?.support_email || 'support@7primee.store'),
      pickupAddress: String(row?.pickup_address || '420 Indiranagar 100ft Rd, Bengaluru 560038'),
    };
  },

  updateSettings(patch: Partial<StoreSettingsRecord>): StoreSettingsRecord {
    const cur = this.getSettings();
    const next = { ...cur, ...patch };
    db.prepare(
      `UPDATE store_settings
       SET store_name = ?, free_shipping_threshold = ?, shipping_fee = ?, support_email = ?, pickup_address = ?
       WHERE id = 1`
    ).run(
      next.storeName,
      next.freeShippingThreshold,
      next.shippingFee,
      next.supportEmail,
      next.pickupAddress
    );
    return next;
  },

  addSubscriber(email: string): void {
    db.prepare(
      'INSERT OR IGNORE INTO subscribers (email, created_at) VALUES (?, ?)'
    ).run(email, new Date().toISOString());
  },
};
