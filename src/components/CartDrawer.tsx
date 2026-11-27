import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, CreditCard, MapPin, ShoppingBag, Trash2, X } from 'lucide-react';
import type { Product, Swatch } from '../data/products';
import type { OrderRecord } from '../types/store';
import { ProductIllustration } from './ProductIllustration';
import { ShimmerButton } from './ShimmerButton';

export interface CartItem {
  key: string;
  product: Product;
  swatch: Swatch;
  device: string;
  qty: number;
}

interface Props {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onClearCart: () => void;
  onOrderPlaced: (order: OrderRecord) => void;
}

const FREE_SHIPPING_THRESHOLD = 50;
const PAYMENT_METHODS = ['Card (Demo)', 'Digital Wallet / Express Pay', 'Cash on Delivery'];

export const CartDrawer: React.FC<Props> = ({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClearCart,
  onOrderPlaced,
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');
  const [step, setStep] = useState<'cart' | 'address' | 'summary' | 'payment' | 'confirmed'>('cart');

  const [orderId, setOrderId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [street, setStreet] = useState('');
  const [cityZip, setCityZip] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const discount = promoApplied ? Math.round(subtotal * 0.1 * 100) / 100 : 0;
  const discountedSubtotal = subtotal - discount;
  const shipping = discountedSubtotal >= FREE_SHIPPING_THRESHOLD || items.length === 0 ? 0 : 6;
  const tax = Math.round(discountedSubtotal * 0.08 * 100) / 100;
  const total = discountedSubtotal + shipping + tax;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal);
  const progressPct = Math.min(100, (discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoInput.trim().toUpperCase() === 'PRIME10') {
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoError('Try code PRIME10 for 10% off.');
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    const id = `7P-${randomNum}`;
    setOrderId(id);
    onOrderPlaced({
      id,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      customerName: customerName || 'Guest',
      customerEmail: customerEmail || 'you@example.com',
      total,
      status: 'Confirmed',
      items: items.map((i) => ({
        productId: i.product.id,
        name: i.product.name,
        swatchName: i.swatch.name,
        device: i.device,
        qty: i.qty,
        price: i.product.price,
      })),
    });
    setStep('confirmed');
    onClearCart();
  };

  const handleResetAndClose = () => {
    setStep('cart');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="drawer-overlay"
          onClick={handleResetAndClose}
          role="dialog"
          aria-modal="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.aside
            className="drawer"
            onClick={(e) => e.stopPropagation()}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          >
            <div className="drawer-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                <ShoppingBag size={18} color="#A78BFA" />
                <span>Your Bag ({items.reduce((s, i) => s + i.qty, 0)})</span>
              </div>
              <button
                type="button"
                className="modal-close"
                style={{ position: 'static' }}
                onClick={handleResetAndClose}
                aria-label="Close bag"
              >
                <X size={16} />
              </button>
            </div>

            {step === 'confirmed' ? (
              <div
                className="drawer-body"
                style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}
              >
                <CheckCircle2 size={48} color="#22C55E" />
                <h3 style={{ margin: '8px 0 4px' }}>Order Confirmed</h3>
                <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-muted)' }}>
                  Thanks, {customerName || 'friend'}. Order{' '}
                  <strong style={{ color: 'var(--ink)' }}>{orderId}</strong> is queued for same-day dispatch via {paymentMethod}.
                </p>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>
                  Delivering to {street || 'your address'} {cityZip}. Receipt sent to {customerEmail || 'your inbox'}.
                </p>
                <ShimmerButton type="button" style={{ marginTop: 12 }} onClick={handleResetAndClose}>
                  Back to 7 primee
                </ShimmerButton>
              </div>
            ) : (
              <>
                {step === 'cart' && (
                  <div className="shipping-bar">
                    {remainingForFreeShipping > 0 ? (
                      <span>
                        Add <strong>${remainingForFreeShipping.toFixed(2)}</strong> more for free express shipping
                      </span>
                    ) : (
                      <span style={{ color: 'var(--success)', fontWeight: 600 }}>
                        Free express shipping unlocked
                      </span>
                    )}
                    <div className="progress-track">
                      <motion.div
                        className="progress-fill"
                        initial={false}
                        animate={{ width: `${progressPct}%` }}
                        transition={{ type: 'spring', stiffness: 200, damping: 24 }}
                      />
                    </div>
                  </div>
                )}

                {step !== 'cart' && (
                  <div className="checkout-stepper">
                    <span className={step === 'address' ? 'active' : 'done'}>1. Address</span>
                    <span className={step === 'summary' ? 'active' : step === 'payment' ? 'done' : ''}>
                      2. Summary
                    </span>
                    <span className={step === 'payment' ? 'active' : ''}>3. Payment</span>
                  </div>
                )}

                {step === 'address' && (
                  <form
                    className="drawer-body"
                    onSubmit={(e) => {
                      e.preventDefault();
                      setStep('summary');
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <MapPin size={16} color="#A78BFA" />
                      <h3 style={{ margin: 0 }}>Shipping Address</h3>
                    </div>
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
                    <label className="field-label">
                      Street Address
                      <input
                        required
                        className="dark-input"
                        value={street}
                        onChange={(e) => setStreet(e.target.value)}
                        placeholder="420 Market St, Suite 4B"
                      />
                    </label>
                    <label className="field-label">
                      City &amp; Postal Code
                      <input
                        required
                        className="dark-input"
                        value={cityZip}
                        onChange={(e) => setCityZip(e.target.value)}
                        placeholder="San Francisco, CA 94105"
                      />
                    </label>
                    <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                      <button
                        type="button"
                        className="btn-glass"
                        style={{ flex: 1 }}
                        onClick={() => setStep('cart')}
                      >
                        Back
                      </button>
                      <ShimmerButton type="submit" style={{ flex: 1.5 }}>
                        Continue to Summary
                      </ShimmerButton>
                    </div>
                  </form>
                )}

                {step === 'summary' && (
                  <div className="drawer-body">
                    <h3 style={{ margin: 0 }}>Order Summary</h3>
                    <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                      Ship to: {customerName} · {street}, {cityZip}
                    </div>
                    <div className="summary-items-box">
                      {items.map((item) => (
                        <div key={item.key} className="order-item-row">
                          <span>
                            {item.qty}x {item.product.name} ({item.swatch.name})
                          </span>
                          <span>${(item.product.price * item.qty).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="summary-row">
                      <span>Subtotal</span>
                      <span>${subtotal.toFixed(2)}</span>
                    </div>
                    {discount > 0 && (
                      <div className="summary-row" style={{ color: '#22C55E' }}>
                        <span>Promo (PRIME10)</span>
                        <span>-${discount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="summary-row">
                      <span>Shipping</span>
                      <span>{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
                    </div>
                    <div className="summary-row">
                      <span>Estimated Tax (8%)</span>
                      <span>${tax.toFixed(2)}</span>
                    </div>
                    <div className="summary-row total">
                      <span>Total</span>
                      <span className="ref-price">${total.toFixed(2)}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                      <button
                        type="button"
                        className="btn-glass"
                        style={{ flex: 1 }}
                        onClick={() => setStep('address')}
                      >
                        Back
                      </button>
                      <ShimmerButton
                        type="button"
                        style={{ flex: 1.5 }}
                        onClick={() => setStep('payment')}
                      >
                        Continue to Payment
                      </ShimmerButton>
                    </div>
                  </div>
                )}

                {step === 'payment' && (
                  <form className="drawer-body" onSubmit={handlePlaceOrder}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <CreditCard size={16} color="#A78BFA" />
                      <h3 style={{ margin: 0 }}>Payment Method</h3>
                    </div>
                    <p style={{ margin: 0, fontSize: 12, color: 'var(--ink-muted)' }}>
                      Demo checkout — no real card is charged or stored.
                    </p>
                    <div style={{ display: 'grid', gap: 8, marginTop: 6 }}>
                      {PAYMENT_METHODS.map((method) => (
                        <button
                          key={method}
                          type="button"
                          className={`kit-option-btn ${paymentMethod === method ? 'selected' : ''}`}
                          onClick={() => setPaymentMethod(method)}
                        >
                          <span style={{ fontSize: 13, fontWeight: 600 }}>{method}</span>
                        </button>
                      ))}
                    </div>
                    <div className="summary-row total" style={{ marginTop: 10 }}>
                      <span>Payable</span>
                      <span className="ref-price">${total.toFixed(2)}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                      <button
                        type="button"
                        className="btn-glass"
                        style={{ flex: 1 }}
                        onClick={() => setStep('summary')}
                      >
                        Back
                      </button>
                      <ShimmerButton type="submit" style={{ flex: 1.5 }}>
                        Place Order · ${total.toFixed(2)}
                      </ShimmerButton>
                    </div>
                  </form>
                )}

                {step === 'cart' && (
                  <div className="drawer-body">
                    {items.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '56px 16px', color: 'var(--ink-muted)' }}>
                        <ShoppingBag size={36} style={{ opacity: 0.35, marginBottom: 12 }} />
                        <p style={{ margin: 0, fontWeight: 600, color: 'var(--ink)' }}>Your bag is empty</p>
                        <p style={{ margin: '6px 0 0', fontSize: 13 }}>
                          Pick a case, GaN charger, or Qi2 bank to get started.
                        </p>
                      </div>
                    ) : (
                      items.map((item) => (
                        <motion.div
                          key={item.key}
                          layout
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          className="cart-item"
                        >
                          <div className="cart-thumb">
                            <ProductIllustration
                              type={item.product.visualType}
                              accentHex={item.swatch.hex}
                              size="sm"
                            />
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 14 }}>{item.product.name}</div>
                            <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                              {item.swatch.name} · {item.device}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
                              <div className="qty-controls">
                                <button type="button" onClick={() => onUpdateQty(item.key, -1)}>
                                  -
                                </button>
                                <span>{item.qty}</span>
                                <button type="button" onClick={() => onUpdateQty(item.key, 1)}>
                                  +
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() => onRemove(item.key)}
                                aria-label={`Remove ${item.product.name}`}
                                style={{
                                  border: 'none',
                                  background: 'transparent',
                                  color: 'var(--ink-muted)',
                                  cursor: 'pointer',
                                }}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                          <div className="ref-price" style={{ fontSize: 14 }}>
                            ${(item.product.price * item.qty).toFixed(2)}
                          </div>
                        </motion.div>
                      ))
                    )}
                  </div>
                )}

                {items.length > 0 && step === 'cart' && (
                  <div className="drawer-footer">
                    <form className="promo-row" onSubmit={handleApplyPromo}>
                      <input
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Promo code (PRIME10)"
                        aria-label="Promo code"
                      />
                      <button type="submit" className="btn-glass" style={{ height: 38, padding: '0 14px' }}>
                        Apply
                      </button>
                    </form>
                    {promoError && <div style={{ fontSize: 12, color: '#EF4444' }}>{promoError}</div>}
                    {promoApplied && (
                      <div style={{ fontSize: 12, color: '#22C55E', fontWeight: 600 }}>
                        PRIME10 applied: 10% off
                      </div>
                    )}

                    <div className="summary-row">
                      <span>Subtotal</span>
                      <span>${subtotal.toFixed(2)}</span>
                    </div>
                    {discount > 0 && (
                      <div className="summary-row" style={{ color: '#22C55E' }}>
                        <span>Discount (10%)</span>
                        <span>-${discount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="summary-row">
                      <span>Shipping</span>
                      <span>{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
                    </div>
                    <div className="summary-row total">
                      <span>Estimated Total</span>
                      <span className="ref-price">${(discountedSubtotal + shipping).toFixed(2)}</span>
                    </div>

                    <ShimmerButton
                      type="button"
                      style={{ width: '100%' }}
                      onClick={() => setStep('address')}
                    >
                      Proceed to Checkout
                    </ShimmerButton>
                  </div>
                )}
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
