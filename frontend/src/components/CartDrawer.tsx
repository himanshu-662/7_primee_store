import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ShoppingBag, Trash2, X } from 'lucide-react';
import type { Product, Swatch } from '../data/products';
import type { OrderRecord } from '../types/store';
import { formatINR, FREE_SHIPPING_INR, SHIPPING_FEE_INR } from '../utils/currency';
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

const FREE_SHIPPING_THRESHOLD = FREE_SHIPPING_INR;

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
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'form' | 'confirmed'>('cart');
  const [orderId, setOrderId] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'COD'>('UPI');

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const discountedSubtotal = subtotal - discount;
  const shipping = discountedSubtotal >= FREE_SHIPPING_THRESHOLD || items.length === 0 ? 0 : SHIPPING_FEE_INR;
  const total = discountedSubtotal + shipping;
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
      status: paymentMethod === 'COD' ? 'Order Placed' : 'Payment Confirmed',
      items: items.map((i) => ({
        productId: i.product.id,
        name: i.product.name,
        swatchName: i.swatch.name,
        device: i.device,
        qty: i.qty,
        price: i.product.price,
      })),
    });
    setCheckoutStep('confirmed');
    onClearCart();
  };

  const handleResetAndClose = () => {
    setCheckoutStep('cart');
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
                <ShoppingBag size={18} color="#FF5A2C" />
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

            {checkoutStep === 'confirmed' ? (
              <div
                className="drawer-body"
                style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}
              >
                <CheckCircle2 size={48} color="#22C55E" />
                <h3 style={{ margin: '8px 0 4px' }}>Order Confirmed</h3>
                <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-muted)' }}>
                  Thanks, {customerName || 'friend'}. Order{' '}
                  <strong style={{ color: 'var(--ink)' }}>
                    {orderId}
                  </strong>{' '}
                  is queued for same-day dispatch.
                </p>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>
                  Receipt sent to {customerEmail || 'your inbox'}.
                </p>
                <ShimmerButton type="button" style={{ marginTop: 12 }} onClick={handleResetAndClose}>
                  Back to 7 primee
                </ShimmerButton>
              </div>
            ) : (
              <>
                <div className="shipping-bar">
                  {remainingForFreeShipping > 0 ? (
                    <span>
                      Add <strong>{formatINR(remainingForFreeShipping)}</strong> more for free express shipping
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

                {checkoutStep === 'form' ? (
                  <form className="drawer-body" onSubmit={handlePlaceOrder}>
                    <h3 style={{ margin: '0 0 4px' }}>Express Checkout</h3>
                    <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--ink-muted)' }}>
                      Demo checkout — no real card is charged.
                    </p>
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
                      Shipping Address
                      <input
                        required
                        className="dark-input"
                        placeholder="420 Market St, Suite 4B"
                      />
                    </label>
                    <div className="field-label">
                  Payment Method
                  <div style={{ display: 'flex', gap: 6 }}>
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
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                      <button
                        type="button"
                        className="btn-glass"
                        style={{ flex: 1 }}
                        onClick={() => setCheckoutStep('cart')}
                      >
                        Back
                      </button>
                      <ShimmerButton type="submit" style={{ flex: 1.5 }}>
                        Pay {formatINR(total)}
                      </ShimmerButton>
                    </div>
                  </form>
                ) : (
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
                          <div style={{ fontWeight: 700, fontSize: 14 }}>
                            {formatINR(item.product.price * item.qty)}
                          </div>
                        </motion.div>
                      ))
                    )}
                  </div>
                )}

                {items.length > 0 && checkoutStep === 'cart' && (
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
                    {promoError && <div style={{ fontSize: 12, color: 'var(--accent)' }}>{promoError}</div>}
                    {promoApplied && (
                      <div style={{ fontSize: 12, color: 'var(--success)', fontWeight: 600 }}>
                        PRIME10 applied: 10% off
                      </div>
                    )}

                    <div className="summary-row">
                      <span>Subtotal</span>
                      <span>{formatINR(subtotal)}</span>
                    </div>
                    {discount > 0 && (
                      <div className="summary-row" style={{ color: 'var(--success)' }}>
                        <span>Discount (10%)</span>
                        <span>-{formatINR(discount)}</span>
                      </div>
                    )}
                    <div className="summary-row">
                      <span>Shipping</span>
                      <span>
                        {shipping === 0 ? 'FREE' : formatINR(shipping)}
                      </span>
                    </div>
                    <div className="summary-row total">
                      <span>Total</span>
                      <span>{formatINR(total)}</span>
                    </div>

                    <ShimmerButton
                      type="button"
                      style={{ width: '100%' }}
                      onClick={() => setCheckoutStep('form')}
                    >
                      Checkout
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
