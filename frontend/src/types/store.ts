import type { Product, Swatch } from '../data/products';

export type OrderStatus =
  | 'Order Placed'
  | 'Payment Confirmed'
  | 'Processing'
  | 'Packed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered';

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
  paymentMethod?: 'UPI' | 'Card' | 'COD';
  total: number;
  status: OrderStatus;
  items: OrderItemSummary[];
}

export interface ProductReview {
  id: string;
  productId: string;
  author: string;
  device: string;
  rating: number;
  comment: string;
  helpful?: number;
  verified?: boolean;
  createdAt: string;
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

export interface RecentlyViewedEntry {
  product: Product;
  swatch: Swatch;
}
