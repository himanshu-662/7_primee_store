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
  createdAt: string;
}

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
  status: 'Confirmed' | 'Packed' | 'Dispatched';
  items: {
    productId: string;
    name: string;
    swatchName: string;
    device: string;
    qty: number;
    price: number;
  }[];
}

export interface DatabaseState {
  products: ProductRecord[];
  users: UserRecord[];
  orders: OrderRecord[];
  reviews: ReviewRecord[];
  subscribers: string[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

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
      subscribers: [],
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw) as DatabaseState;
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
