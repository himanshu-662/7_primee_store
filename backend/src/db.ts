import fs from 'node:fs';
import path from 'node:path';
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

export interface DatabaseState {
  products: ProductRecord[];
  users: UserRecord[];
  orders: OrderRecord[];
  reviews: ReviewRecord[];
  coupons: CouponRecord[];
  tickets: SupportTicketRecord[];
  auditLogs: AuditLogRecord[];
  subscribers: string[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

const DEFAULT_COUPONS: CouponRecord[] = [
  { code: 'PRIME10', discountPct: 10, minSubtotal: 0, active: true, redemptions: 0 },
  { code: 'FESTIVE15', discountPct: 15, minSubtotal: 1999, active: true, redemptions: 0 },
];

function ensureDb(): DatabaseState {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial: DatabaseState = {
      products: SEED_PRODUCTS,
      users: [],
      orders: [],
      reviews: [],
      coupons: DEFAULT_COUPONS,
      tickets: [],
      auditLogs: [],
      subscribers: [],
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  const parsed = JSON.parse(raw) as Partial<DatabaseState>;
  return {
    products: parsed.products ?? SEED_PRODUCTS,
    users: parsed.users ?? [],
    orders: parsed.orders ?? [],
    reviews: parsed.reviews ?? [],
    coupons: parsed.coupons ?? DEFAULT_COUPONS,
    tickets: parsed.tickets ?? [],
    auditLogs: parsed.auditLogs ?? [],
    subscribers: parsed.subscribers ?? [],
  };
}

export function readDb(): DatabaseState {
  return ensureDb();
}

export function writeDb(next: DatabaseState): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(next, null, 2), 'utf8');
}
