import type { Product } from '../data/products';
import type {
  AuditLogRecord,
  CouponRecord,
  OrderRecord,
  ProductReview,
  SupportTicketRecord,
} from '../types/store';
import type { UserProfile } from '../components/AccountModal';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

async function request<T>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
      ...init,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export const api = {
  async getProducts() {
    const data = await request<{ products: Product[] }>('/products');
    return data?.products ?? null;
  },

  async createProduct(payload: {
    name: string;
    category: string;
    price: number;
    brand: string;
    tagline: string;
  }) {
    const data = await request<{ product: Product }>('/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data?.product ?? null;
  },

  async updateProduct(id: string, payload: { inStock?: boolean; price?: number }) {
    const data = await request<{ product: Product }>(`/products/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    return data?.product ?? null;
  },

  async getReviews() {
    const data = await request<{ reviews: ProductReview[] }>('/reviews');
    return data?.reviews ?? null;
  },

  async createReview(
    productId: string,
    payload: { author: string; device: string; rating: number; comment: string }
  ) {
    const data = await request<{ review: ProductReview }>(`/products/${productId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data?.review ?? null;
  },

  async markReviewHelpful(reviewId: string) {
    const data = await request<{ review: ProductReview }>(`/reviews/${reviewId}/helpful`, {
      method: 'POST',
    });
    return data?.review ?? null;
  },

  async deleteReview(reviewId: string) {
    return request<{ deleted: boolean }>(`/reviews/${reviewId}`, { method: 'DELETE' });
  },

  async login(name: string, email: string) {
    const data = await request<{ user: UserProfile }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ name, email }),
    });
    return data?.user ?? null;
  },

  async addAddress(email: string, address: string) {
    const data = await request<{ user: UserProfile }>('/auth/addresses', {
      method: 'POST',
      body: JSON.stringify({ email, address }),
    });
    return data?.user ?? null;
  },

  async getOrders(email?: string) {
    const qs = email ? `?email=${encodeURIComponent(email)}` : '';
    const data = await request<{ orders: OrderRecord[] }>(`/orders${qs}`);
    return data?.orders ?? null;
  },

  async createOrder(payload: {
    customerName: string;
    customerEmail: string;
    paymentMethod: 'UPI' | 'Card' | 'COD';
    promoCode?: string;
    items: { productId: string; swatchName: string; device: string; qty: number }[];
  }) {
    const data = await request<{ order: OrderRecord }>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data?.order ?? null;
  },

  async advanceOrderStatus(orderId: string) {
    const data = await request<{ order: OrderRecord }>(`/orders/${orderId}/status`, {
      method: 'PATCH',
    });
    return data?.order ?? null;
  },

  async getCoupons() {
    const data = await request<{ coupons: CouponRecord[] }>('/coupons');
    return data?.coupons ?? null;
  },

  async createCoupon(payload: { code: string; discountPct: number; minSubtotal: number }) {
    const data = await request<{ coupon: CouponRecord }>('/coupons', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data?.coupon ?? null;
  },

  async getTickets() {
    const data = await request<{ tickets: SupportTicketRecord[] }>('/tickets');
    return data?.tickets ?? null;
  },

  async createTicket(payload: {
    name: string;
    email: string;
    topic: string;
    message: string;
  }) {
    const data = await request<{ ticket: SupportTicketRecord }>('/tickets', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data?.ticket ?? null;
  },

  async getAuditLogs() {
    const data = await request<{ auditLogs: AuditLogRecord[] }>('/audit-logs');
    return data?.auditLogs ?? null;
  },

  async subscribeNewsletter(email: string) {
    return request<{ subscribed: boolean }>('/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },
};
