import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Package,
  Plus,
  Receipt,
  Store,
  Trash2,
  Truck,
} from 'lucide-react';
import type { Product } from '../data/products';
import type {
  AuthUser,
  DeliveryAssignmentRecord,
  OrderRecord,
} from '../types/store';
import { api } from '../api/client';
import { formatINR } from '../utils/currency';

interface Props {
  user: AuthUser;
  products: Product[];
  orders: OrderRecord[];
  onBack: () => void;
  onAddProduct: (product: Product) => void;
  onToggleStock: (productId: string) => void;
  onAdvanceOrderStatus: (orderId: string) => void;
  onOrderCreated: (order: OrderRecord) => void;
}

export const StoreManagerDashboard: React.FC<Props> = ({
  user,
  products,
  orders,
  onBack,
  onAddProduct,
  onToggleStock,
  onAdvanceOrderStatus,
  onOrderCreated,
}) => {
  const [tab, setTab] = useState<'pos' | 'orders' | 'inventory' | 'reports'>('pos');
  const [posItems, setPosItems] = useState<{ product: Product; qty: number }[]>([]);
  const [selectedProdId, setSelectedProdId] = useState(products[0]?.id ?? '');
  const [walkinName, setWalkinName] = useState('Walk-in Customer');
  const [walkinEmail, setWalkinEmail] = useState('');
  const [posPayment, setPosPayment] = useState<'Cash' | 'Card' | 'UPI'>('UPI');
  const [posPromo, setPosPromo] = useState('');
  const [posMessage, setPosMessage] = useState('');
  const [lastPosBill, setLastPosBill] = useState<OrderRecord | null>(null);

  const [partners, setPartners] = useState<AuthUser[]>([]);
  const [deliveries, setDeliveries] = useState<DeliveryAssignmentRecord[]>([]);
  const [assignPartnerByOrder, setAssignPartnerByOrder] = useState<Record<string, string>>({});
  const [assignAddrByOrder, setAssignAddrByOrder] = useState<Record<string, string>>({});
  const [orderMsg, setOrderMsg] = useState('');

  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState('Chargers');
  const [newPrice, setNewPrice] = useState('2499');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    api.getUsers('DELIVERY_PARTNER').then((list) => {
      if (list) setPartners(list.filter((p) => p.active));
    });
    api.getDeliveries().then((list) => {
      if (list) setDeliveries(list);
    });
  }, []);

  const posSubtotal = posItems.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const onlineRevenue = orders
    .filter((o) => o.orderChannel !== 'pos' && o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0);
  const posRevenue = orders
    .filter((o) => o.orderChannel === 'pos')
    .reduce((sum, o) => sum + o.total, 0);
  const outOfStockCount = products.filter((p) => !p.inStock).length;

  const handleAddPosItem = () => {
    const prod = products.find((p) => p.id === selectedProdId) ?? products[0];
    if (!prod) return;
    setPosItems((prev) => {
      const idx = prev.findIndex((i) => i.product.id === prod.id);
      if (idx >= 0) {
        return prev.map((i, k) => (k === idx ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { product: prod, qty: 1 }];
    });
  };

  const handleCheckoutPos = async (e: React.FormEvent) => {
    e.preventDefault();
    if (posItems.length === 0) return;
    setPosMessage('');
    const res = await api.createPosBill({
      customerName: walkinName.trim() || 'Walk-in Customer',
      customerEmail: walkinEmail.trim() || undefined,
      paymentMethod: posPayment,
      promoCode: posPromo.trim() || undefined,
      items: posItems.map((i) => ({
        productId: i.product.id,
        swatchName: i.product.swatches[0]?.name ?? 'Obsidian',
        device: i.product.devices[0] ?? 'USB-C Universal',
        qty: i.qty,
      })),
    });
    if (res.error || !res.data?.order) {
      setPosMessage(res.error || 'Failed to generate POS bill');
      return;
    }
    setLastPosBill(res.data.order);
    onOrderCreated(res.data.order);
    setPosItems([]);
    setPosPromo('');
    setPosMessage(`POS Bill ${res.data.order.id} generated (${formatINR(res.data.order.total)})`);
  };

  const handleAssignDelivery = async (orderId: string) => {
    const partnerEmail = assignPartnerByOrder[orderId] || partners[0]?.email;
    if (!partnerEmail) {
      setOrderMsg('No active delivery partner available.');
      return;
    }
    const res = await api.assignDelivery({
      orderId,
      partnerEmail,
      deliveryAddress: assignAddrByOrder[orderId] || undefined,
    });
    if (res.error || !res.data?.delivery) {
      setOrderMsg(res.error || 'Failed to assign delivery');
      return;
    }
    setDeliveries((prev) => [res.data!.delivery, ...prev]);
    setOrderMsg(`Assigned ${orderId} to ${res.data.delivery.partnerName}`);
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPrice) return;
    const created = await api.createProduct({
      name: newName.trim(),
      category: newCat,
      price: Number(newPrice),
      brand: '7 primee',
      tagline: 'Storefront hardware accessory',
    });
    if (created) {
      onAddProduct(created);
      setNewName('');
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
            <Store size={22} color="#A78BFA" />
            <div>
              <h1 style={{ margin: 0, fontSize: 24 }}>Store Manager & POS Console</h1>
              <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                Signed in as {user.name} ({user.storeLocation || 'Flagship Store'})
              </span>
            </div>
          </div>
          <span className="status-pill ok">STORE MANAGER</span>
        </div>

        <div className="admin-kpi-grid" style={{ padding: '18px 24px 0' }}>
          <div className="admin-kpi-card">
            <span>POS Billing Revenue</span>
            <strong>{formatINR(posRevenue)}</strong>
          </div>
          <div className="admin-kpi-card">
            <span>Online & Pickup Revenue</span>
            <strong>{formatINR(onlineRevenue)}</strong>
          </div>
          <div className="admin-kpi-card">
            <span>Assigned Deliveries</span>
            <strong>{deliveries.length}</strong>
          </div>
          <div className="admin-kpi-card">
            <span>Out of Stock SKUs</span>
            <strong>{outOfStockCount}</strong>
          </div>
        </div>

        <div className="page-tabs">
          <button
            type="button"
            className={`mini-tab ${tab === 'pos' ? 'active' : ''}`}
            onClick={() => setTab('pos')}
          >
            POS Billing
          </button>
          <button
            type="button"
            className={`mini-tab ${tab === 'orders' ? 'active' : ''}`}
            onClick={() => setTab('orders')}
          >
            Orders & Dispatch ({orders.length})
          </button>
          <button
            type="button"
            className={`mini-tab ${tab === 'inventory' ? 'active' : ''}`}
            onClick={() => setTab('inventory')}
          >
            Products & Inventory ({products.length})
          </button>
          <button
            type="button"
            className={`mini-tab ${tab === 'reports' ? 'active' : ''}`}
            onClick={() => setTab('reports')}
          >
            Store Reports
          </button>
        </div>

        <div className="page-shell-body">
          {tab === 'pos' && (
            <div style={{ display: 'grid', gap: 16 }}>
              <div className="order-card" style={{ gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Receipt size={16} color="#A78BFA" />
                  <strong>In-Store Point of Sale (POS) Terminal</strong>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <select
                    className="dark-input"
                    style={{ flex: 1, minWidth: 220 }}
                    value={selectedProdId}
                    onChange={(e) => setSelectedProdId(e.target.value)}
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — {formatINR(p.price)} {p.inStock ? '' : '(Out of Stock)'}
                      </option>
                    ))}
                  </select>
                  <button type="button" className="ref-cta-btn" onClick={handleAddPosItem}>
                    <Plus size={14} />
                    <span>Add to Bill</span>
                  </button>
                </div>

                <div className="pos-quick-grid" aria-label="Quick tap POS products">
                  {products.slice(0, 6).map((p) => {
                    const inBillQty = posItems.find((i) => i.product.id === p.id)?.qty ?? 0;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`pos-quick-tile ${inBillQty > 0 ? 'active' : ''}`}
                        onClick={() => {
                          setPosItems((prev) => {
                            const idx = prev.findIndex((i) => i.product.id === p.id);
                            if (idx >= 0) {
                              return prev.map((i, k) => (k === idx ? { ...i, qty: i.qty + 1 } : i));
                            }
                            return [...prev, { product: p, qty: 1 }];
                          });
                        }}
                      >
                        <strong>{p.name}</strong>
                        <span>
                          {formatINR(p.price)} {inBillQty > 0 ? `· ${inBillQty} in bill` : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {posItems.length > 0 && (
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Item</th>
                          <th>Qty</th>
                          <th>Line Total</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {posItems.map((item) => (
                          <tr key={item.product.id}>
                            <td>{item.product.name}</td>
                            <td>{item.qty}</td>
                            <td>{formatINR(item.product.price * item.qty)}</td>
                            <td>
                              <button
                                type="button"
                                className="btn-glass"
                                style={{ height: 28, fontSize: 12 }}
                                onClick={() =>
                                  setPosItems((prev) =>
                                    prev.filter((x) => x.product.id !== item.product.id)
                                  )
                                }
                              >
                                <Trash2 size={12} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <form
                  onSubmit={handleCheckoutPos}
                  style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}
                >
                  <input
                    className="dark-input"
                    value={walkinName}
                    onChange={(e) => setWalkinName(e.target.value)}
                    placeholder="Customer Name"
                  />
                  <input
                    className="dark-input"
                    value={walkinEmail}
                    onChange={(e) => setWalkinEmail(e.target.value)}
                    placeholder="Customer Email (optional)"
                  />
                  <select
                    className="dark-input"
                    value={posPayment}
                    onChange={(e) => setPosPayment(e.target.value as 'Cash' | 'Card' | 'UPI')}
                  >
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                    <option value="Cash">Cash</option>
                  </select>
                  <input
                    className="dark-input"
                    value={posPromo}
                    onChange={(e) => setPosPromo(e.target.value)}
                    placeholder="Coupon (PRIME10)"
                  />
                  <button
                    type="submit"
                    className="ref-cta-btn"
                    disabled={posItems.length === 0}
                  >
                    <CreditCard size={14} />
                    <span>Complete Bill ({formatINR(posSubtotal)})</span>
                  </button>
                </form>

                {posMessage && (
                  <div style={{ fontSize: 13, color: '#22C55E', fontWeight: 600 }}>
                    {posMessage}
                  </div>
                )}
                {lastPosBill && (
                  <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                    Last Receipt: <strong>{lastPosBill.id}</strong> · {lastPosBill.customerName} ·{' '}
                    {lastPosBill.paymentMethod} · {formatINR(lastPosBill.total)}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div style={{ display: 'grid', gap: 12 }}>
              {orderMsg && (
                <div style={{ fontSize: 13, color: '#A78BFA', fontWeight: 600 }}>{orderMsg}</div>
              )}
              {orders.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 28, color: 'var(--ink-muted)' }}>
                  <Package size={30} style={{ opacity: 0.4, marginBottom: 8 }} />
                  <p style={{ margin: 0 }}>No orders recorded yet.</p>
                </div>
              ) : (
                orders.map((order) => {
                  const existingDelivery = deliveries.find((d) => d.orderId === order.id);
                  return (
                    <div key={order.id} className="order-card">
                      <div className="order-card-head">
                        <div>
                          <strong>{order.id}</strong>
                          <span style={{ fontSize: 12, color: 'var(--ink-muted)', display: 'block' }}>
                            {order.customerName} ({order.customerEmail}) ·{' '}
                            {order.orderChannel === 'pos' ? 'POS Bill' : 'Online'} ·{' '}
                            {order.fulfillmentType === 'pickup' ? 'Store Pickup' : 'Delivery'}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span className="status-pill ok">{order.status}</span>
                          <span className="ref-price">{formatINR(order.total)}</span>
                          {order.status !== 'Delivered' && order.status !== 'Cancelled' && (
                            <button
                              type="button"
                              className="btn-glass"
                              style={{ height: 32, fontSize: 12 }}
                              onClick={() => onAdvanceOrderStatus(order.id)}
                            >
                              Advance Stage
                            </button>
                          )}
                        </div>
                      </div>

                      {order.fulfillmentType !== 'pickup' &&
                        order.orderChannel !== 'pos' &&
                        order.status !== 'Cancelled' && (
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 6 }}>
                            <Truck size={14} color="#A78BFA" />
                            {existingDelivery ? (
                              <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                                Assigned to <strong>{existingDelivery.partnerName}</strong> —{' '}
                                <strong>{existingDelivery.status}</strong>
                              </span>
                            ) : (
                              <>
                                <select
                                  className="dark-input"
                                  style={{ flex: '1 1 180px', minWidth: 0, height: 38 }}
                                  value={assignPartnerByOrder[order.id] ?? partners[0]?.email ?? ''}
                                  onChange={(e) =>
                                    setAssignPartnerByOrder((prev) => ({
                                      ...prev,
                                      [order.id]: e.target.value,
                                    }))
                                  }
                                >
                                  {partners.map((p) => (
                                    <option key={p.email} value={p.email}>
                                      {p.name} ({p.email})
                                    </option>
                                  ))}
                                </select>
                                <input
                                  className="dark-input"
                                  style={{ flex: '1 1 180px', minWidth: 0, height: 38 }}
                                  placeholder="Delivery address override (optional)"
                                  value={assignAddrByOrder[order.id] ?? ''}
                                  onChange={(e) =>
                                    setAssignAddrByOrder((prev) => ({
                                      ...prev,
                                      [order.id]: e.target.value,
                                    }))
                                  }
                                />
                                <button
                                  type="button"
                                  className="btn-glass"
                                  style={{ height: 34, fontSize: 12 }}
                                  onClick={() => handleAssignDelivery(order.id)}
                                >
                                  Assign Delivery Partner
                                </button>
                              </>
                            )}
                          </div>
                        )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === 'inventory' && (
            <div style={{ display: 'grid', gap: 16 }}>
              <form className="admin-inline-form" onSubmit={handleCreateProduct}>
                <input
                  required
                  className="dark-input"
                  placeholder="New product name..."
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
                <select
                  className="dark-input"
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value)}
                >
                  <option value="Chargers">Chargers</option>
                  <option value="Cases">Cases</option>
                  <option value="Power">Power</option>
                  <option value="Cables">Cables</option>
                  <option value="Audio">Audio</option>
                </select>
                <input
                  required
                  type="number"
                  className="dark-input"
                  placeholder="Price (₹)"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                />
                <button type="submit" className="ref-cta-btn">
                  <Plus size={14} />
                  <span>Add Product</span>
                </button>
              </form>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>SKU</th>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td>{p.sku}</td>
                        <td>{p.name}</td>
                        <td>{p.category}</td>
                        <td>{formatINR(p.price)}</td>
                        <td>
                          <button
                            type="button"
                            className={`status-pill ${p.inStock ? 'ok' : 'warn'}`}
                            onClick={() => onToggleStock(p.id)}
                          >
                            {p.inStock ? 'In Stock' : 'Out of Stock'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'reports' && (
            <div className="order-card" style={{ gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={16} color="#22C55E" />
                <strong>Store Operations Summary</strong>
              </div>
              <div style={{ fontSize: 13, color: 'var(--ink-muted)', display: 'grid', gap: 6 }}>
                <div>Total Orders: {orders.length} (POS: {orders.filter((o) => o.orderChannel === 'pos').length}, Online: {orders.filter((o) => o.orderChannel !== 'pos').length})</div>
                <div>Return Requests: {orders.filter((o) => o.status === 'Return Requested').length}</div>
                <div>Store Pickup Orders: {orders.filter((o) => o.fulfillmentType === 'pickup').length}</div>
                <div>Active Catalog SKUs: {products.length} ({outOfStockCount} out of stock)</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
