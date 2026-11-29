import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, CheckCircle2, LogOut, MapPin, Package, Plus, User, X } from 'lucide-react';
import type { OrderRecord } from '../types/store';
import { formatINR } from '../utils/currency';

export interface UserProfile {
  name: string;
  email: string;
  points: number;
  addresses: string[];
}

interface Props {
  isOpen: boolean;
  user: UserProfile | null;
  orders: OrderRecord[];
  onLogin: (profile: UserProfile) => void;
  onLogout: () => void;
  onAddAddress: (addr: string) => void;
  onClose: () => void;
}

const STAGES = ['Confirmed', 'Packed', 'Dispatched'];

export const AccountModal: React.FC<Props> = ({
  isOpen,
  user,
  orders,
  onLogin,
  onLogout,
  onAddAddress,
  onClose,
}) => {
  const [tab, setTab] = useState<'orders' | 'addresses' | 'rewards'>('orders');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [newAddress, setNewAddress] = useState('');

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
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="overlay"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Customer account"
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
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <User size={20} color="#f87171" />
                <div>
                  <h2 style={{ margin: 0, fontSize: 20 }}>
                    {user ? user.name : 'Sign In to 7 primee'}
                  </h2>
                  <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                    {user ? user.email : 'Access saved addresses, rewards, and order tracking'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="modal-close"
                style={{ position: 'static' }}
                onClick={onClose}
                aria-label="Close account"
              >
                <X size={16} />
              </button>
            </div>

            {!user ? (
              <form className="legal-body" onSubmit={handleAuth}>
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
                <button type="submit" className="ref-cta-btn" style={{ width: '100%' }}>
                  Continue to Dashboard
                </button>
              </form>
            ) : (
              <>
                <div className="legal-tabs">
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
                  <button
                    type="button"
                    className="mini-tab"
                    style={{ marginLeft: 'auto' }}
                    onClick={onLogout}
                  >
                    <LogOut size={12} style={{ marginRight: 4, verticalAlign: '-2px' }} />
                    Sign Out
                  </button>
                </div>

                <div className="legal-body">
                  {tab === 'orders' && (
                    orders.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '24px 12px', color: 'var(--ink-muted)' }}>
                        <Package size={32} style={{ opacity: 0.4, marginBottom: 8 }} />
                        <p style={{ margin: 0 }}>No orders placed yet.</p>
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
                                  {order.createdAt}
                                </span>
                              </div>
                              <span className="ref-price">{formatINR(order.total)}</span>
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
                          <MapPin size={16} color="#f87171" />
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
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Award size={26} color="#FACC15" />
                        <div>
                          <strong style={{ fontSize: 18 }}>{user.points} Points</strong>
                          <span style={{ display: 'block', fontSize: 12, color: 'var(--ink-muted)' }}>
                            Silver Member · Earn 100 pts per order
                          </span>
                        </div>
                      </div>
                      <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>
                        Use code <strong>PRIME10</strong> at checkout for 10% off your order.
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
