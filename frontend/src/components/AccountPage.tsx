import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Download,
  LogOut,
  MapPin,
  Package,
  Plus,
  User,
} from 'lucide-react';
import type { OrderRecord, OrderStatus } from '../types/store';
import type { UserProfile } from './AccountModal';
import { formatINR } from '../utils/currency';

interface Props {
  user: UserProfile | null;
  orders: OrderRecord[];
  onBack: () => void;
  onLogin: (profile: UserProfile) => void;
  onLogout: () => void;
  onAddAddress: (addr: string) => void;
}

const STAGES: OrderStatus[] = [
  'Order Placed',
  'Payment Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

function downloadInvoice(order: OrderRecord) {
  const lines = [
    '7 PRIMEE — TAX INVOICE',
    `Order ID: ${order.id}`,
    `Date: ${order.createdAt}`,
    `Customer: ${order.customerName} (${order.customerEmail})`,
    `Payment: ${order.paymentMethod ?? 'UPI'}`,
    `Status: ${order.status}`,
    '----------------------------------------',
    ...order.items.map(
      (i) => `${i.qty}x ${i.name} [${i.swatchName} / ${i.device}] - ${formatINR(i.price * i.qty)}`
    ),
    '----------------------------------------',
    `Total Paid: ${formatINR(order.total)}`,
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${order.id}-invoice.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

export const AccountPage: React.FC<Props> = ({
  user,
  orders,
  onBack,
  onLogin,
  onLogout,
  onAddAddress,
}) => {
  const [tab, setTab] = useState<'orders' | 'addresses' | 'rewards'>('orders');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [newAddress, setNewAddress] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    onLogin({
      name: name.trim(),
      email: email.trim(),
      points: 250 + orders.length * 100,
      addresses: ['420 Indiranagar 100ft Rd, Bengaluru 560038'],
    });
  };

  return (
    <div className="container pdp-page">
      <button type="button" className="pdp-back-btn" onClick={onBack}>
        <ArrowLeft size={16} />
        <span>Back to Storefront</span>
      </button>

      <div className="page-shell-card">
        <div className="page-shell-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <User size={22} color="#A78BFA" />
            <div>
              <h1 style={{ margin: 0, fontSize: 24 }}>
                {user ? user.name : 'Sign In to 7 primee'}
              </h1>
              <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                {user ? user.email : 'Access saved addresses, rewards, and 7-stage order tracking'}
              </span>
            </div>
          </div>

          {user && (
            <button type="button" className="btn-glass" onClick={onLogout}>
              <LogOut size={14} style={{ marginRight: 6, verticalAlign: '-2px' }} />
              Sign Out
            </button>
          )}
        </div>

        {!user ? (
          <form className="page-auth-form" onSubmit={handleAuth}>
            <label className="field-label">
              Full Name
              <input
                required
                className="dark-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Mehta"
              />
            </label>
            <label className="field-label">
              Email Address
              <input
                required
                type="email"
                className="dark-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aarav@example.com"
              />
            </label>
            <button type="submit" className="ref-cta-btn">
              Continue to Account
            </button>
          </form>
        ) : (
          <>
            <div className="page-tabs">
              <button
                type="button"
                className={`mini-tab ${tab === 'orders' ? 'active' : ''}`}
                onClick={() => setTab('orders')}
              >
                Orders ({orders.length})
              </button>
              <button
                type="button"
                className={`mini-tab ${tab === 'addresses' ? 'active' : ''}`}
                onClick={() => setTab('addresses')}
              >
                Addresses ({user.addresses.length})
              </button>
              <button
                type="button"
                className={`mini-tab ${tab === 'rewards' ? 'active' : ''}`}
                onClick={() => setTab('rewards')}
              >
                Rewards ({user.points} pts)
              </button>
            </div>

            <div className="page-shell-body">
              {tab === 'orders' && (
                orders.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--ink-muted)' }}>
                    <Package size={34} style={{ opacity: 0.4, marginBottom: 8 }} />
                    <p style={{ margin: 0 }}>No orders placed yet.</p>
                  </div>
                ) : (
                  orders.map((order) => {
                    const stageIdx = Math.max(0, STAGES.indexOf(order.status));
                    return (
                      <div key={order.id} className="order-card">
                        <div className="order-card-head">
                          <div>
                            <strong>{order.id}</strong>
                            <span style={{ fontSize: 12, color: 'var(--ink-muted)', display: 'block' }}>
                              {order.createdAt} · {order.paymentMethod ?? 'UPI'}
                            </span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span className="ref-price">{formatINR(order.total)}</span>
                            <button
                              type="button"
                              className="btn-glass"
                              style={{ height: 30, fontSize: 12 }}
                              onClick={() => downloadInvoice(order)}
                            >
                              <Download size={12} style={{ marginRight: 5 }} />
                              Invoice
                            </button>
                          </div>
                        </div>
                        <div className="order-stages">
                          {STAGES.map((stage, i) => (
                            <div key={stage} className={`order-stage ${i <= stageIdx ? 'done' : ''}`}>
                              <CheckCircle2 size={13} />
                              <span>{stage}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })
                )
              )}

              {tab === 'addresses' && (
                <div style={{ display: 'grid', gap: 10 }}>
                  {user.addresses.map((addr, idx) => (
                    <div key={idx} className="order-card" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <MapPin size={16} color="#A78BFA" />
                      <span style={{ fontSize: 13 }}>{addr}</span>
                    </div>
                  ))}
                  <form
                    style={{ display: 'flex', gap: 8, marginTop: 6 }}
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newAddress.trim()) return;
                      onAddAddress(newAddress.trim());
                      setNewAddress('');
                    }}
                  >
                    <input
                      className="dark-input"
                      placeholder="Add new delivery address..."
                      value={newAddress}
                      onChange={(e) => setNewAddress(e.target.value)}
                    />
                    <button type="submit" className="ref-cta-btn">
                      <Plus size={14} />
                      <span>Save</span>
                    </button>
                  </form>
                </div>
              )}

              {tab === 'rewards' && (
                <div className="order-card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Award size={28} color="#FACC15" />
                    <div>
                      <strong style={{ fontSize: 20 }}>{user.points} Points</strong>
                      <span style={{ display: 'block', fontSize: 12, color: 'var(--ink-muted)' }}>
                        Silver Member · Earn 100 pts per order
                      </span>
                    </div>
                  </div>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>
                    Use code <strong>PRIME10</strong> or <strong>FESTIVE15</strong> (orders ₹1,999+) at checkout.
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
