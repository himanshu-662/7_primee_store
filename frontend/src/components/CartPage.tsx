import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, ShoppingBag, Trash2 } from 'lucide-react';
import type { CartItem } from './CartDrawer';
import type { AuthUser, OrderRecord } from '../types/store';
import { formatINR, FREE_SHIPPING_INR, SHIPPING_FEE_INR } from '../utils/currency';
import { api } from '../api/client';
import { ProductIllustration } from './ProductIllustration';

interface Props {
  items: CartItem[];
  user?: AuthUser | null;
  onBack: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onClearCart: () => void;
  onOrderPlaced: (order: OrderRecord) => void;
  onViewOrders: () => void;
}

export const CartPage: React.FC<Props> = ({
  items,
  user,
  onBack,
  onUpdateQty,
  onRemove,
  onClearCart,
  onOrderPlaced,
  onViewOrders,
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'form' | 'confirmed'>('cart');
  const [orderId, setOrderId] = useState('');
  const [customerName, setCustomerName] = useState(user?.name ?? '');
  const [customerEmail, setCustomerEmail] = useState(user?.email ?? '');
  const [shippingAddress, setShippingAddress] = useState(user?.addresses?.[0] ?? '');
  const [fulfillmentType, setFulfillmentType] = useState<'delivery' | 'pickup'>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'COD'>('UPI');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const discount =
    appliedCode === 'PRIME10'
      ? Math.round(subtotal * 0.1)
      : appliedCode === 'FESTIVE15' && subtotal >= 1999
      ? Math.round(subtotal * 0.15)
      : 0;
  const discountedSubtotal = subtotal - discount;
  const shipping =
    fulfillmentType === 'pickup' || discountedSubtotal >= FREE_SHIPPING_INR || items.length === 0
      ? 0
      : SHIPPING_FEE_INR;
  const total = discountedSubtotal + shipping;
  const remaining = Math.max(0, FREE_SHIPPING_INR - discountedSubtotal);
  const progressPct = Math.min(100, (discountedSubtotal / FREE_SHIPPING_INR) * 100);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === 'PRIME10') {
      setAppliedCode('PRIME10');
      setPromoError('');
    } else if (code === 'FESTIVE15') {
      if (subtotal < 1999) {
        setPromoError('FESTIVE15 requires a minimum subtotal of ₹1,999.');
      } else {
        setAppliedCode('FESTIVE15');
        setPromoError('');
      }
    } else {
      setPromoError('Try PRIME10 (10% off) or FESTIVE15 (15% off ₹1,999+).');
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const remoteOrder = await api.createOrder({
      customerName: customerName || 'Guest',
      customerEmail: customerEmail || 'you@example.com',
      paymentMethod,
      fulfillmentType,
      promoCode: appliedCode ?? undefined,
      items: items.map((i) => ({
        productId: i.product.id,
        swatchName: i.swatch.name,
        device: i.device,
        qty: i.qty,
      })),
    });

    const id = remoteOrder?.id ?? `7P-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderId(id);
    onOrderPlaced(
      remoteOrder ?? {
        id,
        createdAt: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        customerName: customerName || 'Guest',
        customerEmail: customerEmail || 'you@example.com',
        paymentMethod,
        fulfillmentType,
        orderChannel: 'online',
        total,
        status: paymentMethod === 'COD' ? 'Order Placed' : 'Payment Confirmed',
        items: items.map((i) => ({
          productId: i.product.id,
          name: i.product.name,
          swatchName: i.swatch.name,
          device: i.device,
          qty: i.qty,
          price: i.product.price,
        })),
      }
    );
    setCheckoutStep('confirmed');
    onClearCart();
  };

  return (
    <div className="container pdp-page">
      <button type="button" className="pdp-back-btn" onClick={onBack}>
        <ArrowLeft size={16} />
        <span>Back to Storefront</span>
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <ShoppingBag size={22} color="#dc2626" />
        <h1 style={{ margin: 0, fontSize: 26 }}>
          Your Bag ({items.reduce((s, i) => s + i.qty, 0)})
        </h1>
      </div>

      {checkoutStep === 'confirmed' ? (
        <div className="page-shell-card" style={{ padding: 48, textAlign: 'center' }}>
          <CheckCircle2 size={48} color="#22C55E" style={{ margin: '0 auto 12px' }} />
          <h2 style={{ margin: '0 0 6px' }}>Order Confirmed</h2>
          <p style={{ margin: '0 0 8px', color: 'var(--ink-muted)' }}>
            Thanks, {customerName || 'friend'}. Order <strong>{orderId}</strong> ({paymentMethod}) is queued for same-day dispatch.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 18 }}>
            <button type="button" className="btn-glass" onClick={onViewOrders}>
              View Order History
            </button>
            <button type="button" className="ref-cta-btn" onClick={onBack}>
              Continue Shopping
            </button>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="ref-empty">
          <h3>Your bag is empty</h3>
          <p>Pick a case, GaN charger, or Qi2 bank to get started.</p>
          <button type="button" className="ref-cta-btn" onClick={onBack}>
            Browse Accessories
          </button>
        </div>
      ) : (
        <div className="cart-page-grid">
          <div className="page-shell-card" style={{ padding: 22 }}>
            <div style={{ marginBottom: 18 }}>
              {remaining > 0 ? (
                <span style={{ fontSize: 13 }}>
                  Add <strong>{formatINR(remaining)}</strong> more for free express shipping
                </span>
              ) : (
                <span style={{ fontSize: 13, color: '#22C55E', fontWeight: 600 }}>
                  Free express shipping unlocked
                </span>
              )}
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
            </div>

            {checkoutStep === 'form' ? (
              <form style={{ display: 'grid', gap: 14 }} onSubmit={handlePlaceOrder}>
                <h2 style={{ margin: 0, fontSize: 20 }}>Express Checkout</h2>
                <label className="field-label">
                  Full Name
                  <input
                    required
                    className="dark-input"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Aarav Mehta"
                  />
                </label>
                <label className="field-label">
                  Email
                  <input
                    required
                    type="email"
                    className="dark-input"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </label>
                <div className="field-label">
                  Fulfillment Option
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className={`mini-tab ${fulfillmentType === 'delivery' ? 'active' : ''}`}
                      onClick={() => setFulfillmentType('delivery')}
                    >
                      Local Delivery
                    </button>
                    <button
                      type="button"
                      className={`mini-tab ${fulfillmentType === 'pickup' ? 'active' : ''}`}
                      onClick={() => setFulfillmentType('pickup')}
                    >
                      Store Pickup (Free)
                    </button>
                  </div>
                </div>
                {fulfillmentType === 'delivery' ? (
                  <div className="field-label">
                    Shipping Address
                    <input
                      required
                      className="dark-input"
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="420 Indiranagar 100ft Rd, Bengaluru 560038"
                    />
                    {user && user.addresses.length > 0 && (
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                        {user.addresses.map((addr, idx) => (
                          <button
                            key={idx}
                            type="button"
                            className={`mini-tab ${shippingAddress === addr ? 'active' : ''}`}
                            style={{ fontSize: 11, padding: '4px 10px' }}
                            onClick={() => setShippingAddress(addr)}
                          >
                            {addr}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="order-card" style={{ padding: 12, fontSize: 13 }}>
                    <strong>Store Pickup Location</strong>
                    <span style={{ color: 'var(--ink-muted)' }}>
                      7 primee Flagship Store, Indiranagar 100ft Rd, Bengaluru — Ready in 2 hours
                    </span>
                  </div>
                )}
                <div className="field-label">
                  Payment Method
                  <div style={{ display: 'flex', gap: 8 }}>
                    {(['UPI', 'Card', 'COD'] as const).map((method) => (
                      <button
                        key={method}
                        type="button"
                        className={`mini-tab ${paymentMethod === method ? 'active' : ''}`}
                        onClick={() => setPaymentMethod(method)}
                      >
                        {method === 'COD' ? 'Cash on Delivery' : method}
                      </button>
                    ))}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                  <button type="button" className="btn-glass" onClick={() => setCheckoutStep('cart')}>
                    Back to Bag
                  </button>
                  <button type="submit" className="ref-cta-btn" style={{ flex: 1 }}>
                    Pay {formatINR(total)}
                  </button>
                </div>
              </form>
            ) : (
              <div style={{ display: 'grid', gap: 14 }}>
                {items.map((item) => (
                  <div key={item.key} className="cart-item">
                    <div className="cart-thumb">
                      <ProductIllustration
                        type={item.product.visualType}
                        accentHex={item.swatch.hex}
                        size="sm"
                        imageUrl={item.product.images?.[0]?.url}
                      />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{item.product.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                        {item.swatch.name} · {item.device}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
                        <div className="qty-controls">
                          <button type="button" onClick={() => onUpdateQty(item.key, -1)}>-</button>
                          <span>{item.qty}</span>
                          <button type="button" onClick={() => onUpdateQty(item.key, 1)}>+</button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(item.key)}
                          aria-label={`Remove ${item.product.name}`}
                          style={{ border: 'none', background: 'transparent', color: 'var(--ink-muted)', cursor: 'pointer' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>
                      {formatINR(item.product.price * item.qty)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="page-shell-card" style={{ padding: 22, display: 'grid', gap: 12 }}>
            <h3 style={{ margin: 0, fontSize: 18 }}>Order Summary</h3>
            <form className="promo-row" onSubmit={handleApplyPromo}>
              <input
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Promo code (PRIME10)"
                aria-label="Promo code"
              />
              <button type="submit" className="btn-glass">Apply</button>
            </form>
            {promoError && <div style={{ fontSize: 12, color: '#dc2626' }}>{promoError}</div>}
            {appliedCode && (
              <div style={{ fontSize: 12, color: '#22C55E' }}>
                {appliedCode} applied: {appliedCode === 'FESTIVE15' ? '15%' : '10%'} off
              </div>
            )}

            <div className="summary-row">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="summary-row" style={{ color: '#22C55E' }}>
                <span>Discount (10%)</span>
                <span>-{formatINR(discount)}</span>
              </div>
            )}
            <div className="summary-row">
              <span>Shipping</span>
              <span>{shipping === 0 ? 'FREE' : formatINR(shipping)}</span>
            </div>
            <div className="summary-row total">
              <span>Total</span>
              <span className="ref-price">{formatINR(total)}</span>
            </div>

            {checkoutStep === 'cart' && (
              <button
                type="button"
                className="ref-cta-btn"
                style={{ width: '100%' }}
                onClick={() => setCheckoutStep('form')}
              >
                Proceed to Checkout
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
