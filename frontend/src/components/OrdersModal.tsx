import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Package, X } from 'lucide-react';
import type { OrderRecord } from '../types/store';
import { formatINR } from '../utils/currency';

interface Props {
  isOpen: boolean;
  orders: OrderRecord[];
  onClose: () => void;
}

const STAGES: OrderRecord['status'][] = [
  'Order Placed',
  'Payment Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

export const OrdersModal: React.FC<Props> = ({ isOpen, orders, onClose }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="overlay"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Your Orders"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <motion.div
            className="legal-modal"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2 }}
          >
            <div className="legal-modal-header">
              <div>
                <h2 style={{ margin: 0, fontSize: 20 }}>Your Orders</h2>
                <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                  Saved locally in your browser
                </span>
              </div>
              <button
                type="button"
                className="modal-close"
                style={{ position: 'static' }}
                onClick={onClose}
                aria-label="Close orders"
              >
                <X size={16} />
              </button>
            </div>

            <div className="legal-body">
              {orders.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '36px 16px', color: 'var(--ink-muted)' }}>
                  <Package size={36} style={{ opacity: 0.35, marginBottom: 10 }} />
                  <p style={{ margin: 0, fontWeight: 600, color: 'var(--ink)' }}>
                    No orders placed yet
                  </p>
                  <p style={{ margin: '6px 0 0', fontSize: 13 }}>
                    Complete the demo checkout in your cart to track an order here.
                  </p>
                </div>
              ) : (
                orders.map((order) => {
                  const stageIdx = STAGES.indexOf(order.status);
                  return (
                    <div key={order.id} className="order-card">
                      <div className="order-card-head">
                        <div>
                          <strong>{order.id}</strong>
                          <span style={{ fontSize: 12, color: 'var(--ink-muted)', display: 'block' }}>
                            {order.createdAt} · {order.customerName}
                          </span>
                        </div>
                        <span className="ref-price">{formatINR(order.total)}</span>
                      </div>

                      <div className="order-stages">
                        {STAGES.map((stage, i) => (
                          <div
                            key={stage}
                            className={`order-stage ${i <= stageIdx ? 'done' : ''}`}
                          >
                            <CheckCircle2 size={13} />
                            <span>{stage}</span>
                          </div>
                        ))}
                      </div>

                      <div className="order-items-list">
                        {order.items.map((item, idx) => (
                          <div key={`${item.productId}-${idx}`} className="order-item-row">
                            <span>
                              {item.qty}x {item.name} ({item.swatchName} · {item.device})
                            </span>
                            <span>{formatINR(item.price * item.qty)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
