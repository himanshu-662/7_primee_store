import type { Product } from '../data/products';
import type {
  AuditLogRecord,
  AuthUser,
  CouponRecord,
  DeliveryAssignmentRecord,
  NlpRecommendation,
  OrderRecord,
  OrderStatus,
  ProductReview,
  RoleName,
  StoreSettingsRecord,
  SupportTicketRecord,
} from '../types/store';

const API_BASE =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? '/api' : 'http://localhost:4000/api');
const TOKEN_KEY = '7primee_auth_token';

export function resolveMediaUrl(url?: string): string {
  if (!url) return `${import.meta.env.BASE_URL}images/case-aramid.jpg`;
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  if (url.startsWith('/uploads/')) {
    if (import.meta.env.VITE_API_URL) {
      return `${import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')}${url}`;
    }
    if (import.meta.env.DEV) {
      return url;
    }
    const host = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
    return `http://${host}:4000${url}`;
  }
  return `${import.meta.env.BASE_URL}${url.replace(/^\//, '')}`;
}

const OFFLINE_DEMO_USERS: Record<string, { password: string; user: AuthUser }> = {
  'customer@7primee.store': {
    password: 'Customer@123',
    user: {
      id: 'usr_customer_1',
      email: 'customer@7primee.store',
      name: 'Aarav Mehta',
      role: 'CUSTOMER',
      active: true,
      points: 250,
      addresses: ['420 Indiranagar 100ft Rd, Bengaluru 560038'],
    },
  },
  'admin@7primee.store': {
    password: 'Admin@123',
    user: {
      id: 'usr_admin_1',
      email: 'admin@7primee.store',
      name: 'Himanshu Admin',
      role: 'SUPER_ADMIN',
      active: true,
      points: 250,
      addresses: ['HQ Operations'],
      storeLocation: 'HQ Operations',
    },
  },
  'manager@7primee.store': {
    password: 'Manager@123',
    user: {
      id: 'usr_manager_1',
      email: 'manager@7primee.store',
      name: 'Priya Nair',
      role: 'STORE_MANAGER',
      active: true,
      points: 250,
      addresses: ['Bengaluru Flagship Store'],
      storeLocation: 'Bengaluru Flagship Store',
    },
  },
  'delivery@7primee.store': {
    password: 'Delivery@123',
    user: {
      id: 'usr_delivery_1',
      email: 'delivery@7primee.store',
      name: 'Vikram Singh',
      role: 'DELIVERY_PARTNER',
      active: true,
      points: 250,
      addresses: ['Bengaluru Central Zone'],
      storeLocation: 'Bengaluru Central Zone',
    },
  },
};

export function getAuthToken(): string {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const token = getAuthToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(init?.headers as Record<string, string> | undefined),
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    const res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

async function requestWithError<T>(
  path: string,
  init?: RequestInit
): Promise<{ data: T | null; error: string | null }> {
  try {
    const token = getAuthToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(init?.headers as Record<string, string> | undefined),
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    const res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers,
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { data: null, error: String(body?.error || `Request failed (${res.status})`) };
    }
    return { data: body as T, error: null };
  } catch {
    return { data: null, error: 'Network error reaching backend API' };
  }
}

export const api = {
  async getProducts() {
    const data = await request<{ products: Product[] }>('/products');
    return data?.products ?? null;
  },

  async getProductDetail(id: string) {
    return request<{
      product: Product;
      reviews: ProductReview[];
      recommendations: NlpRecommendation[];
    }>(`/products/${encodeURIComponent(id)}`);
  },

  async createProduct(payload: {
    name: string;
    category: string;
    price: number;
    compareAtPrice?: number;
    brand: string;
    tagline: string;
    description?: string;
    devices?: string[];
    swatches?: { name: string; hex: string }[];
    highlights?: string[];
    warranty?: string;
    inStock?: boolean;
    uploadedImages?: { dataUrl?: string; url?: string; label?: string; viewMode?: 'hero' | 'angle' | 'detail' | 'lifestyle' }[];
  }) {
    const res = await requestWithError<{ product: Product }>('/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data?.product ?? null;
  },

  async replaceProduct(
    id: string,
    payload: Partial<Product> & {
      uploadedImages?: { dataUrl?: string; url?: string; label?: string; viewMode?: 'hero' | 'angle' | 'detail' | 'lifestyle' }[];
    }
  ) {
    return requestWithError<{ product: Product }>(`/products/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async uploadProductImages(
    id: string,
    images: { dataUrl?: string; url?: string; label?: string; viewMode?: 'hero' | 'angle' | 'detail' | 'lifestyle' }[]
  ) {
    return requestWithError<{ images: NonNullable<Product['images']>; product: Product }>(
      `/products/${encodeURIComponent(id)}/images`,
      {
        method: 'POST',
        body: JSON.stringify({ images }),
      }
    );
  },

  async deleteProduct(id: string) {
    return requestWithError<{ deleted: boolean; id: string }>(
      `/products/${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );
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

  async loginWithPassword(email: string, password: string) {
    const result = await requestWithError<{ token: string; user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (result.data?.token) {
      setAuthToken(result.data.token);
      return result;
    }
    if (result.error === 'Network error reaching backend API') {
      const demo = OFFLINE_DEMO_USERS[email.trim().toLowerCase()];
      if (demo && demo.password === password) {
        const token = `demo_${demo.user.role.toLowerCase()}`;
        setAuthToken(token);
        return { data: { token, user: demo.user }, error: null };
      }
    }
    return result;
  },

  async registerCustomer(name: string, email: string, password: string) {
    const result = await requestWithError<{ token: string; user: AuthUser }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    if (result.data?.token) {
      setAuthToken(result.data.token);
      return result;
    }
    if (result.error === 'Network error reaching backend API') {
      const cleanEmail = email.trim().toLowerCase();
      const user: AuthUser = {
        id: `usr_${Date.now()}`,
        name: name.trim(),
        email: cleanEmail,
        role: 'CUSTOMER',
        active: true,
        points: 250,
        addresses: ['420 Indiranagar 100ft Rd, Bengaluru 560038'],
      };
      const token = `demo_customer_${Date.now()}`;
      setAuthToken(token);
      return { data: { token, user }, error: null };
    }
    return result;
  },

  async getMe() {
    if (!getAuthToken()) return null;
    const data = await request<{ user: AuthUser }>('/auth/me');
    return data?.user ?? null;
  },

  async logout() {
    await request('/auth/logout', { method: 'POST' });
    setAuthToken(null);
  },

  async addAddress(email: string, address: string) {
    const data = await request<{ user: AuthUser }>('/auth/addresses', {
      method: 'POST',
      body: JSON.stringify({ email, address }),
    });
    return data?.user ?? null;
  },

  async getUsers(role?: RoleName) {
    const qs = role ? `?role=${encodeURIComponent(role)}` : '';
    const data = await request<{ users: AuthUser[] }>(`/users${qs}`);
    return data?.users ?? null;
  },

  async createUser(payload: {
    name: string;
    email: string;
    password: string;
    role: RoleName;
    storeLocation?: string;
    phone?: string;
  }) {
    return requestWithError<{ user: AuthUser }>('/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async toggleUserActive(email: string) {
    const data = await request<{ user: AuthUser }>(`/users/${encodeURIComponent(email)}/toggle`, {
      method: 'PATCH',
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
    fulfillmentType?: 'delivery' | 'pickup';
    promoCode?: string;
    items: { productId: string; swatchName: string; device: string; qty: number }[];
  }) {
    const data = await request<{ order: OrderRecord }>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data?.order ?? null;
  },

  async createPosBill(payload: {
    customerName: string;
    customerEmail?: string;
    paymentMethod: 'UPI' | 'Card' | 'Cash';
    promoCode?: string;
    items: { productId: string; swatchName: string; device: string; qty: number }[];
  }) {
    return requestWithError<{ order: OrderRecord }>('/pos/bills', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async advanceOrderStatus(orderId: string, status?: OrderStatus) {
    const data = await request<{ order: OrderRecord }>(`/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify(status ? { status } : {}),
    });
    return data?.order ?? null;
  },

  async cancelOrder(orderId: string) {
    return requestWithError<{ order: OrderRecord }>(`/orders/${orderId}/cancel`, {
      method: 'POST',
    });
  },

  async requestReturn(orderId: string) {
    return requestWithError<{ order: OrderRecord }>(`/orders/${orderId}/return`, {
      method: 'POST',
    });
  },

  async getDeliveries() {
    const data = await request<{ deliveries: DeliveryAssignmentRecord[] }>('/deliveries');
    return data?.deliveries ?? null;
  },

  async assignDelivery(payload: { orderId: string; partnerEmail: string; deliveryAddress?: string }) {
    return requestWithError<{ delivery: DeliveryAssignmentRecord }>('/deliveries/assign', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async updateDelivery(
    id: string,
    payload: {
      status: 'Out for Delivery' | 'Delivered' | 'Failed';
      codCollected?: boolean;
      proofNote?: string;
      failureReason?: string;
    }
  ) {
    return requestWithError<{ delivery: DeliveryAssignmentRecord }>(`/deliveries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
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

  async getSettings() {
    const data = await request<{ settings: StoreSettingsRecord }>('/settings');
    return data?.settings ?? null;
  },

  async updateSettings(payload: Partial<StoreSettingsRecord>) {
    return requestWithError<{ settings: StoreSettingsRecord }>('/settings', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async subscribeNewsletter(email: string) {
    return request<{ subscribed: boolean }>('/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },
};
