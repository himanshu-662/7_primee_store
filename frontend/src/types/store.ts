import type { Product, Swatch } from '../data/products';

export interface OrderItemSummary {
  productId: string;
  name: string;
  swatchName: string;
  device: string;
  qty: number;
  price: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  total: number;
  status: 'Confirmed' | 'Packed' | 'Dispatched';
  items: OrderItemSummary[];
}

export interface ProductReview {
  id: string;
  productId: string;
  author: string;
  device: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface RecentlyViewedEntry {
  product: Product;
  swatch: Swatch;
}
