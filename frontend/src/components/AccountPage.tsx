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
  RotateCcw,
  ShieldCheck,
  Store,
  Truck,
  User,
  XCircle,
} from 'lucide-react';
import type { AuthUser, OrderRecord, OrderStatus, RoleName } from '../types/store';
import { api } from '../api/client';
import { formatINR } from '../utils/currency';

interface Props {
  user: AuthUser | null;
  orders: OrderRecord[];
  onBack: () => void;
  onAuthSuccess: (user: AuthUser) => void;
  onLogout: () => void;
  onAddAddress: (addr: string) => void;
  onOrderUpdated: (order: OrderRecord) => void;
  onOpenRoleDashboard: (role: RoleName) => void;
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

const DEMO_ACCOUNTS: {
  label: string;
  role: RoleName;
  email: string;
  password: string;
  scope: string;
}[] = [
  {
    label: 'Customer',
    role: 'CUSTOMER',
    email: 'customer@7primee.store',
    password: 'Customer@123',
    scope: 'Orders, local delivery/pickup, returns & invoices',
  },
  {
    label: 'Store Manager',
    role: 'STORE_MANAGER',
    email: 'manager@7primee.store',
    password: 'Manager@123',
    scope: 'POS billing, inventory, dispatch & delivery assignment',
  },
  {
    label: 'Delivery Partner',
    role: 'DELIVERY_PARTNER',
    email: 'delivery@7primee.store',
    password: 'Delivery@123',
    scope: 'Assigned deliveries, navigation, proof & COD tracking',
  },
  {
    label: 'Super Admin',
    role: 'SUPER_ADMIN',
    email: 'admin@7primee.store',
    password: 'Admin@123',
    scope: 'Full RBAC, staff accounts, global settings & audit logs',
  },
];

function downloadInvoice(order: OrderRecord) {
  const lines = [
    '7 PRIMEE — TAX INVOICE',
    `Order ID: ${order.id}`,
    `Date: ${order.createdAt}`,
    `Customer: ${order.customerName} (${order.customerEmail})`,
    `Fulfillment: ${order.fulfillmentType === 'pickup' ? 'Store Pickup' : 'Local Delivery'}`,
    `Channel: ${order.orderChannel === 'pos' ? 'In-Store POS' : 'Online'}`,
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
  onAuthSuccess,
  onLogout,
  onAddAddress,
  onOrderUpdated,
  onOpenRoleDashboard,
}) => {
  const [tab, setTab] = useState<'orders' | 'addresses' | 'rewards'>('orders');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [newAddress, setNewAddress] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    const res =
      authMode === 'login'
        ? await api.loginWithPassword(email.trim(), password)
        : await api.registerCustomer(name.trim(), email.trim(), password);
    setAuthLoading(false);

    if (res.error || !res.data?.user) {
      setAuthError(res.error || 'Authentication failed');
      return;
    }
    onAuthSuccess(res.data.user);
  };

  const handleQuickLogin = async (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setAuthError('');
    setAuthLoading(true);
    const res = await api.loginWithPassword(demoEmail, demoPass);
    setAuthLoading(false);
    if (res.error || !res.data?.user) {
      setAuthError(res.error || 'Demo login failed');
      return;
    }
    onAuthSuccess(res.data.user);
  };

  const handleCancelOrder = async (orderId: string) => {
    const res = await api.cancelOrder(orderId);
    if (res.data?.order) {
      onOrderUpdated(res.data.order);
      setActionMsg(`Order ${orderId} cancelled.`);
    } else if (res.error) {
      setActionMsg(res.error);
    }
  };

  const handleReturnOrder = async (orderId: string) => {
    const res = await api.requestReturn(orderId);
    if (res.data?.order) {
      onOrderUpdated(res.data.order);
      setActionMsg(`Return requested for ${orderId}.`);
    } else if (res.error) {
      setActionMsg(res.error);
    }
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
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <h1 style={{ margin: 0, fontSize: 24 }}>
                  {user ? user.name : authMode === 'login' ? 'Sign In to 7 primee' : 'Create Customer Account'}
                </h1>
                {user && (
                  <span className="status-pill ok">{user.role.replace('_', ' ')}</span>
                )}
              </div>
              <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                {user
                  ? user.email
                  : 'Sign in with your account credentials or use a demo role below'}
              </span>
            </div>
          </div>

          {user && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {user.role === 'SUPER_ADMIN' && (
                <button
                  type="button"
                  className="ref-cta-btn"
                  onClick={() => onOpenRoleDashboard('SUPER_ADMIN')}
                >
                  <ShieldCheck size={14} />
                  <span>Super Admin Console</span>
                </button>
              )}
              {user.role === 'STORE_MANAGER' && (
                <button
                  type="button"
                  className="ref-cta-btn"
                  onClick={() => onOpenRoleDashboard('STORE_MANAGER')}
                >
                  <Store size={14} />
                  <span>Store Manager & POS</span>
                </button>
              )}
              {user.role === 'DELIVERY_PARTNER' && (
                <button
                  type="button"
                  className="ref-cta-btn"
                  onClick={() => onOpenRoleDashboard('DELIVERY_PARTNER')}
                >
                  <Truck size={14} />
                  <span>Delivery Portal</span>
                </button>
              )}
              <button type="button" className="btn-glass" onClick={onLogout}>
                <LogOut size={14} style={{ marginRight: 6, verticalAlign: '-2px' }} />
                Sign Out
              </button>
            </div>
          )}
        </div>

        {!user ? (
          <div style={{ display: 'grid', gap: 20 }}>
            <div className="page-tabs">
              <button
                type="button"
                className={`mini-tab ${authMode === 'login' ? 'active' : ''}`}
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`mini-tab ${authMode === 'register' ? 'active' : ''}`}
                onClick={() => {
                  setAuthMode('register');
                  setAuthError('');
                }}
              >
                Create Customer Account
              </button>
            </div>

            <form className="page-auth-form" onSubmit={handleAuthSubmit}>
              {authMode === 'register' && (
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
              )}
              <label className="field-label">
                Email Address
                <input
                  required
                  type="email"
                  className="dark-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="customer@7primee.store"
                />
              </label>
              <label className="field-label">
                Password
                <input
                  required
                  type="password"
                  className="dark-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={authMode === 'register' ? 'Minimum 6 characters' : 'Enter password'}
                />
              </label>
              {authError && (
                <div style={{ fontSize: 13, color: '#EF4444', fontWeight: 600 }}>{authError}</div>
              )}
              <button type="submit" className="ref-cta-btn" disabled={authLoading}>
                {authLoading
                  ? 'Signing in...'
                  : authMode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
              </button>
            </form>

            <div className="order-card" style={{ gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <strong style={{ fontSize: 14 }}>Quick Demo Sign-In (4 Primary Roles)</strong>
                <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                  Server-enforced RBAC · One click to sign in
                </span>
              </div>
              <div className="role-demo-grid">
                {DEMO_ACCOUNTS.map((demo) => (
                  <button
                    key={demo.role}
                    type="button"
                    className="role-demo-card"
                    onClick={() => handleQuickLogin(demo.email, demo.password)}
                  >
                    <div className="role-demo-head">
                      {demo.role === 'SUPER_ADMIN' && <ShieldCheck size={15} color="#A78BFA" />}
                      {demo.role === 'STORE_MANAGER' && <Store size={15} color="#60A5FA" />}
                      {demo.role === 'DELIVERY_PARTNER' && <Truck size={15} color="#4ADE80" />}
                      {demo.role === 'CUSTOMER' && <User size={15} color="#FACC15" />}
                      <span>{demo.label}</span>
                    </div>
                    <span className="role-demo-meta">{demo.email}</span>
                    <span className="role-demo-meta">{demo.scope}</span>
                  </button>
                ))}
              </div>
              <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                Staff roles (Super Admin, Store Manager, Delivery Partner) are provisioned internally with strict route and API permissions.
              </span>
            </div>
          </div>
        ) : (
          <>
            {user.role !== 'CUSTOMER' && (
              <div className="workspace-banner">
                <div>
                  <strong style={{ fontSize: 14, display: 'block' }}>
                    Active Role Workspace: {user.role.replace('_', ' ')}
                  </strong>
                  <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                    {user.role === 'SUPER_ADMIN' &&
                      'Full access to staff accounts, store settings, audit logs, inventory, and all orders.'}
                    {user.role === 'STORE_MANAGER' &&
                      'Access to POS billing, online & pickup order processing, delivery dispatch, and inventory.'}
                    {user.role === 'DELIVERY_PARTNER' &&
                      'Access to your assigned deliveries, navigation links, proof notes, and COD collection.'}
                  </span>
                </div>
                <button
                  type="button"
                  className="ref-cta-btn"
                  onClick={() => onOpenRoleDashboard(user.role)}
                >
                  Open Workspace
                </button>
              </div>
            )}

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

            {actionMsg && (
              <div style={{ padding: '10px 24px 0', fontSize: 13, color: '#A78BFA' }}>
                {actionMsg}
              </div>
            )}

            <div className="page-shell-body">
              {tab === 'orders' && (
                orders.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--ink-muted)' }}>
                    <Package size={34} style={{ opacity: 0.4, marginBottom: 8 }} />
                    <p style={{ margin: 0 }}>No orders placed yet.</p>
                  </div>
                ) : (
                  orders.map((order) => {
                    const isTerminal =
                      order.status === 'Cancelled' || order.status === 'Return Requested';
                    const stageIdx = Math.max(0, STAGES.indexOf(order.status));
                    const canCancel = ['Order Placed', 'Payment Confirmed', 'Processing'].includes(
                      order.status
                    );
                    const canReturn = order.status === 'Delivered';

                    return (
                      <div key={order.id} className="order-card">
                        <div className="order-card-head">
                          <div>
                            <strong>{order.id}</strong>
                            <span style={{ fontSize: 12, color: 'var(--ink-muted)', display: 'block' }}>
                              {order.createdAt} · {order.paymentMethod ?? 'UPI'} ·{' '}
                              {order.fulfillmentType === 'pickup' ? 'Store Pickup' : 'Local Delivery'}
                            </span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <span className="ref-price">{formatINR(order.total)}</span>
                            {canCancel && (
                              <button
                                type="button"
                                className="btn-glass"
                                style={{ height: 30, fontSize: 12 }}
                                onClick={() => handleCancelOrder(order.id)}
                              >
                                <XCircle size={12} style={{ marginRight: 5 }} />
                                Cancel
                              </button>
                            )}
                            {canReturn && (
                              <button
                                type="button"
                                className="btn-glass"
                                style={{ height: 30, fontSize: 12 }}
                                onClick={() => handleReturnOrder(order.id)}
                              >
                                <RotateCcw size={12} style={{ marginRight: 5 }} />
                                Request Return
                              </button>
                            )}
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
                        {isTerminal ? (
                          <div className="status-pill warn" style={{ width: 'fit-content' }}>
                            {order.status}
                          </div>
                        ) : (
                          <div className="order-stages">
                            {STAGES.map((stage, i) => (
                              <div key={stage} className={`order-stage ${i <= stageIdx ? 'done' : ''}`}>
                                <CheckCircle2 size={13} />
                                <span>{stage}</span>
                              </div>
                            ))}
                          </div>
                        )}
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
