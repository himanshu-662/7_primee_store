import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Box,
  IndianRupee,
  PackageCheck,
  Plus,
  Shield,
  Tag,
  Trash2,
} from 'lucide-react';
import { CATEGORIES, type Product } from '../data/products';
import type {
  AuditLogRecord,
  CouponRecord,
  OrderRecord,
  ProductReview,
  SupportTicketRecord,
} from '../types/store';
import { formatINR } from '../utils/currency';
import { api } from '../api/client';

interface Props {
  products: Product[];
  orders: OrderRecord[];
  reviews: ProductReview[];
  onAdvanceOrderStatus: (orderId: string) => void;
  onProductCreated: (product: Product) => void;
  onProductUpdated: (product: Product) => void;
  onDeleteReview: (reviewId: string) => void;
  onBack: () => void;
}

const ADMIN_ROLES = [
  'Super Admin',
  'Store Manager',
  'Inventory Manager',
  'Order Manager',
  'Support Agent',
];

export const AdminDashboard: React.FC<Props> = ({
  products,
  orders,
  reviews,
  onAdvanceOrderStatus,
  onProductCreated,
  onProductUpdated,
  onDeleteReview,
  onBack,
}) => {
  const [role, setRole] = useState('Super Admin');
  const [tab, setTab] = useState<'overview' | 'products' | 'orders' | 'coupons' | 'support' | 'audit'>('overview');
  const [coupons, setCoupons] = useState<CouponRecord[]>([
    { code: 'PRIME10', discountPct: 10, minSubtotal: 0, active: true, redemptions: 0 },
    { code: 'FESTIVE15', discountPct: 15, minSubtotal: 1999, active: true, redemptions: 0 },
  ]);
  const [tickets, setTickets] = useState<SupportTicketRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);

  // New Product form
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Cases');
  const [newPrice, setNewPrice] = useState('1499');
  const [newTagline, setNewTagline] = useState('');

  // New Coupon form
  const [couponCode, setCouponCode] = useState('');
  const [couponPct, setCouponPct] = useState('15');
  const [couponMin, setCouponMin] = useState('999');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    void api.getCoupons().then((res) => { if (res) setCoupons(res); });
    void api.getTickets().then((res) => { if (res) setTickets(res); });
    void api.getAuditLogs().then((res) => { if (res) setAuditLogs(res); });
  }, []);

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const avgOrder = orders.length ? Math.round(totalRevenue / orders.length) : 0;

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = await api.createProduct({
      name: newName.trim(),
      category: newCategory,
      price: Number(newPrice) || 999,
      brand: '7 primee',
      tagline: newTagline.trim() || 'Precision mobile accessory',
    });
    if (created) {
      onProductCreated(created);
    }
    setNewName('');
    setNewTagline('');
  };

  const handleToggleStock = async (p: Product) => {
    const updated = await api.updateProduct(p.id, { inStock: !p.inStock });
    onProductUpdated(updated ?? { ...p, inStock: !p.inStock });
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    const created = await api.createCoupon({
      code: couponCode.trim().toUpperCase(),
      discountPct: Number(couponPct) || 10,
      minSubtotal: Number(couponMin) || 0,
    });
    if (created) {
      setCoupons((prev) => [created, ...prev.filter((c) => c.code !== created.code)]);
    }
    setCouponCode('');
  };

  return (
    <div className="container pdp-page">
      <div className="pdp-topbar">
        <button type="button" className="pdp-back-btn" style={{ marginBottom: 0 }} onClick={onBack}>
          <ArrowLeft size={16} />
          <span>Back to Storefront</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Shield size={15} color="#A78BFA" />
          <select
            className="dark-input"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            aria-label="Admin role"
          >
            {ADMIN_ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <span className="kit-kicker">ADMIN CONSOLE · {role.toUpperCase()}</span>
        <h1 style={{ margin: '4px 0 0', fontSize: 28 }}>Store Operations</h1>
      </div>

      <div className="page-tabs" style={{ borderRadius: 14, marginBottom: 20 }}>
        {(['overview', 'products', 'orders', 'coupons', 'support', 'audit'] as const).map((t) => (
          <button
            key={t}
            type="button"
            className={`mini-tab ${tab === t ? 'active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <>
          <div className="admin-kpi-grid">
            <div className="admin-kpi-card">
              <IndianRupee size={18} color="#22C55E" />
              <span>Total Revenue</span>
              <strong>{formatINR(totalRevenue)}</strong>
            </div>
            <div className="admin-kpi-card">
              <PackageCheck size={18} color="#A78BFA" />
              <span>Total Orders</span>
              <strong>{orders.length}</strong>
            </div>
            <div className="admin-kpi-card">
              <BarChart3 size={18} color="#FACC15" />
              <span>Avg. Order Value</span>
              <strong>{formatINR(avgOrder)}</strong>
            </div>
            <div className="admin-kpi-card">
              <Box size={18} color="#60A5FA" />
              <span>Catalog SKUs</span>
              <strong>{products.length}</strong>
            </div>
          </div>

          <div className="admin-panel-box">
            <h3>Catalog by Category</h3>
            <div className="admin-bars">
              {CATEGORIES.slice(1).map((cat) => {
                const count = products.filter((p) => p.category === cat).length;
                const pct = Math.round((count / Math.max(1, products.length)) * 100);
                return (
                  <div key={cat} className="admin-bar-row">
                    <span>{cat}</span>
                    <div className="progress-track" style={{ marginTop: 0 }}>
                      <div className="progress-fill" style={{ width: `${Math.max(10, pct * 2)}%` }} />
                    </div>
                    <span>{count} SKUs</span>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {tab === 'products' && (
        <div style={{ display: 'grid', gap: 20 }}>
          <form className="admin-panel-box" style={{ display: 'grid', gap: 10 }} onSubmit={handleCreateProduct}>
            <h3 style={{ margin: 0 }}>Add New Product</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
              <input
                required
                className="dark-input"
                placeholder="Product name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
              <select
                className="dark-input"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              >
                {CATEGORIES.slice(1).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                required
                type="number"
                className="dark-input"
                placeholder="Price (₹)"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
              />
              <input
                className="dark-input"
                placeholder="Short tagline"
                value={newTagline}
                onChange={(e) => setNewTagline(e.target.value)}
              />
            </div>
            <button type="submit" className="ref-cta-btn" style={{ width: 'fit-content' }}>
              <Plus size={14} />
              <span>Create Product</span>
            </button>
          </form>

          <div className="admin-panel-box">
            <h3>Inventory ({products.length} SKUs)</h3>
            <div style={{ display: 'grid', gap: 8 }}>
              {products.map((p) => (
                <div key={p.id} className="order-card" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong>{p.name}</strong>
                    <span style={{ display: 'block', fontSize: 12, color: 'var(--ink-muted)' }}>
                      {p.sku} · {p.category} · {formatINR(p.price)}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn-glass"
                    style={{ color: p.inStock ? '#22C55E' : '#EF4444' }}
                    onClick={() => handleToggleStock(p)}
                  >
                    {p.inStock ? 'In Stock' : 'Out of Stock'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="admin-panel-box">
          <h3>Order Queue ({orders.length})</h3>
          {orders.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>
              No orders yet. Place a demo order in the storefront to manage fulfillment here.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {orders.map((order) => (
                <div key={order.id} className="order-card">
                  <div className="order-card-head">
                    <div>
                      <strong>{order.id}</strong> · {order.customerName}
                      <span style={{ display: 'block', fontSize: 12, color: 'var(--ink-muted)' }}>
                        {order.createdAt} · {order.items.length} item(s) · {order.paymentMethod ?? 'UPI'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="ref-price">{formatINR(order.total)}</span>
                      <button
                        type="button"
                        className="btn-glass"
                        style={{ height: 32, fontSize: 12 }}
                        onClick={() => onAdvanceOrderStatus(order.id)}
                      >
                        {order.status} → Next
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'coupons' && (
        <div style={{ display: 'grid', gap: 20 }}>
          <form className="admin-panel-box" style={{ display: 'grid', gap: 10 }} onSubmit={handleCreateCoupon}>
            <h3 style={{ margin: 0 }}>Create Coupon</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <input
                required
                className="dark-input"
                placeholder="Code (e.g. SAVE20)"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
              />
              <input
                required
                type="number"
                className="dark-input"
                placeholder="Discount %"
                value={couponPct}
                onChange={(e) => setCouponPct(e.target.value)}
              />
              <input
                type="number"
                className="dark-input"
                placeholder="Min Cart (₹)"
                value={couponMin}
                onChange={(e) => setCouponMin(e.target.value)}
              />
              <button type="submit" className="ref-cta-btn">
                <Tag size={14} />
                <span>Add Coupon</span>
              </button>
            </div>
          </form>

          <div className="admin-panel-box">
            <h3>Active Coupons</h3>
            <div style={{ display: 'grid', gap: 8 }}>
              {coupons.map((c) => (
                <div key={c.code} className="order-card" style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <div>
                    <strong>{c.code}</strong> — {c.discountPct}% off
                    <span style={{ display: 'block', fontSize: 12, color: 'var(--ink-muted)' }}>
                      Min subtotal: {formatINR(c.minSubtotal)}
                    </span>
                  </div>
                  <span style={{ fontSize: 12, color: '#22C55E' }}>
                    {c.redemptions} redemptions
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'support' && (
        <div style={{ display: 'grid', gap: 20 }}>
          <div className="admin-panel-box">
            <h3>Support Tickets ({tickets.length})</h3>
            {tickets.length === 0 ? (
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>
                No support tickets submitted yet.
              </p>
            ) : (
              <div style={{ display: 'grid', gap: 8 }}>
                {tickets.map((t) => (
                  <div key={t.id} className="order-card">
                    <strong>{t.id} · {t.topic}</strong>
                    <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                      {t.name} ({t.email}) · {t.createdAt}
                    </span>
                    <p style={{ margin: 0, fontSize: 13 }}>{t.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="admin-panel-box">
            <h3>Review Moderation ({reviews.length})</h3>
            {reviews.length === 0 ? (
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>No custom reviews yet.</p>
            ) : (
              <div style={{ display: 'grid', gap: 8 }}>
                {reviews.map((r) => (
                  <div key={r.id} className="order-card" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong>{r.author}</strong> ({r.rating}/5)
                      <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--ink-muted)' }}>{r.comment}</p>
                    </div>
                    <button
                      type="button"
                      className="btn-glass"
                      onClick={() => onDeleteReview(r.id)}
                      aria-label="Delete review"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'audit' && (
        <div className="admin-panel-box">
          <h3>Admin Audit Log</h3>
          {auditLogs.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>
              Actions performed in Admin Console are logged here.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: 8 }}>
              {auditLogs.map((log) => (
                <div key={log.id} className="order-item-row">
                  <span>
                    <strong>{log.actor}</strong>: {log.action}
                  </span>
                  <span>{log.timestamp}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
