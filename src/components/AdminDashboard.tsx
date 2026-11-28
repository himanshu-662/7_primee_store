import React from 'react';
import { ArrowLeft, BarChart3, Box, IndianRupee, PackageCheck } from 'lucide-react';
import { PRODUCTS, CATEGORIES } from '../data/products';
import type { OrderRecord } from '../types/store';
import { formatINR } from '../utils/currency';

interface Props {
  orders: OrderRecord[];
  onAdvanceOrderStatus: (orderId: string) => void;
  onBack: () => void;
}

export const AdminDashboard: React.FC<Props> = ({
  orders,
  onAdvanceOrderStatus,
  onBack,
}) => {
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const avgOrder = orders.length ? Math.round(totalRevenue / orders.length) : 0;

  return (
    <div className="container pdp-page">
      <button type="button" className="pdp-back-btn" onClick={onBack}>
        <ArrowLeft size={16} />
        <span>Back to Storefront</span>
      </button>

      <div style={{ marginBottom: 24 }}>
        <span className="kit-kicker">ADMIN CONSOLE · SUPER ADMIN</span>
        <h1 style={{ margin: '4px 0 0', fontSize: 28 }}>Store Overview</h1>
      </div>

      {/* KPI Cards */}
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
          <strong>{PRODUCTS.length}</strong>
        </div>
      </div>

      {/* Category Distribution */}
      <div className="admin-panel-box">
        <h3>Catalog by Category</h3>
        <div className="admin-bars">
          {CATEGORIES.slice(1).map((cat) => {
            const count = PRODUCTS.filter((p) => p.category === cat).length;
            const pct = Math.round((count / PRODUCTS.length) * 100);
            return (
              <div key={cat} className="admin-bar-row">
                <span>{cat}</span>
                <div className="progress-track" style={{ marginTop: 0 }}>
                  <div className="progress-fill" style={{ width: `${Math.max(12, pct * 2)}%` }} />
                </div>
                <span>{count} SKUs</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Orders Management */}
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
                      {order.createdAt} · {order.items.length} item(s)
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
                      Status: {order.status} →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
