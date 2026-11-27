import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BarChart3, Box, PackageCheck, X } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import type { OrderRecord } from '../types/store';

interface Props {
  isOpen: boolean;
  orders: OrderRecord[];
  onUpdateOrderStatus: (orderId: string, status: OrderRecord['status']) => void;
  onClose: () => void;
}

export const AdminDashboardModal: React.FC<Props> = ({
  isOpen,
  orders,
  onUpdateOrderStatus,
  onClose,
}) => {
  const [tab, setTab] = useState<'overview' | 'orders' | 'inventory'>('overview');

  const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
  const avgOrder = orders.length > 0 ? totalRevenue / orders.length : 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="overlay"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Store Admin Dashboard"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <motion.div
            className="compare-modal"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2 }}
          >
            <div className="legal-modal-header">
              <div>
                <h2 style={{ margin: 0, fontSize: 20 }}>7 primee · Store Admin</h2>
                <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                  Demo operations panel synced with live browser orders
                </span>
              </div>
              <button
                type="button"
                className="modal-close"
                style={{ position: 'static' }}
                onClick={onClose}
                aria-label="Close admin panel"
              >
                <X size={16} />
              </button>
            </div>

            <div className="legal-tabs">
              <button
                type="button"
                className={`mini-tab ${tab === 'overview' ? 'active' : ''}`}
                onClick={() => setTab('overview')}
              >
                <BarChart3 size={12} style={{ marginRight: 5 }} />
                Overview
              </button>
              <button
                type="button"
                className={`mini-tab ${tab === 'orders' ? 'active' : ''}`}
                onClick={() => setTab('orders')}
              >
                <PackageCheck size={12} style={{ marginRight: 5 }} />
                Orders ({orders.length})
              </button>
              <button
                type="button"
                className={`mini-tab ${tab === 'inventory' ? 'active' : ''}`}
                onClick={() => setTab('inventory')}
              >
                <Box size={12} style={{ marginRight: 5 }} />
                Catalog ({PRODUCTS.length})
              </button>
            </div>

            <div className="legal-body">
              {tab === 'overview' && (
                <div className="admin-kpi-grid">
                  <div className="admin-kpi-card">
                    <span>Demo Revenue</span>
                    <strong className="ref-price">${totalRevenue.toFixed(2)}</strong>
                  </div>
                  <div className="admin-kpi-card">
                    <span>Total Orders</span>
                    <strong>{orders.length}</strong>
                  </div>
                  <div className="admin-kpi-card">
                    <span>Avg Order Value</span>
                    <strong>${avgOrder.toFixed(2)}</strong>
                  </div>
                  <div className="admin-kpi-card">
                    <span>Active SKUs</span>
                    <strong>{PRODUCTS.length}</strong>
                  </div>
                </div>
              )}

              {tab === 'orders' && (
                <div style={{ display: 'grid', gap: 10 }}>
                  {orders.length === 0 ? (
                    <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>
                      No orders yet. Place a demo checkout order to manage its status here.
                    </p>
                  ) : (
                    orders.map((order) => (
                      <div key={order.id} className="order-card">
                        <div className="order-card-head">
                          <div>
                            <strong>{order.id}</strong>
                            <span style={{ fontSize: 12, color: 'var(--ink-muted)', display: 'block' }}>
                              {order.customerName} · {order.createdAt}
                            </span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span className="ref-price">${order.total.toFixed(2)}</span>
                            <select
                              className="dark-input"
                              value={order.status}
                              onChange={(e) =>
                                onUpdateOrderStatus(
                                  order.id,
                                  e.target.value as OrderRecord['status']
                                )
                              }
                              aria-label={`Status for ${order.id}`}
                            >
                              <option value="Confirmed">Confirmed</option>
                              <option value="Packed">Packed</option>
                              <option value="Dispatched">Dispatched</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === 'inventory' && (
                <div style={{ display: 'grid', gap: 8 }}>
                  {PRODUCTS.map((p) => (
                    <div key={p.id} className="compat-item">
                      <div style={{ flex: 1 }}>
                        <strong style={{ fontSize: 13 }}>{p.name}</strong>
                        <span style={{ fontSize: 12, color: 'var(--ink-muted)', display: 'block' }}>
                          {p.sku} · {p.category}
                        </span>
                      </div>
                      <span className="ref-price">${p.price}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
