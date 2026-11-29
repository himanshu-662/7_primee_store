import type { Product, Swatch } from '../data/products';

export type RoleName =
  | 'CUSTOMER'
  | 'SUPER_ADMIN'
  | 'STORE_MANAGER'
  | 'DELIVERY_PARTNER';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: RoleName;
  active: boolean;
  points: number;
  addresses: string[];
  storeLocation?: string;
  phone?: string;
  createdAt?: string;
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
  paymentMethod?: 'UPI' | 'Card' | 'COD' | 'Cash';
  fulfillmentType?: 'delivery' | 'pickup';
  orderChannel?: 'online' | 'pos';
  subtotal?: number;
  discount?: number;
  shipping?: number;
  total: number;
  status: OrderStatus;
  items: OrderItemSummary[];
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

export interface StoreSettingsRecord {
  storeName: string;
  freeShippingThreshold: number;
  shippingFee: number;
  supportEmail: string;
  pickupAddress: string;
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

export interface NlpRecommendation {
  product: Product;
  score: number;
  matchPct: number;
  matchedTerms: string[];
}
