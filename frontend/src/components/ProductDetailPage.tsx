import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  MapPin,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Star,
  ThumbsUp,
  Truck,
  Zap,
} from 'lucide-react';
import { PRODUCTS, type Product, type Swatch } from '../data/products';
import type { ProductReview } from '../types/store';
import { formatINR, FREE_SHIPPING_INR } from '../utils/currency';
import { ProductIllustration } from './ProductIllustration';
import { ProductCard } from './ProductCard';

interface Props {
  product: Product;
  reviews: ProductReview[];
  wishlist: string[];
  compareIds: string[];
  onBack: () => void;
  onAddToCart: (product: Product, swatch: Swatch, device: string, qty: number) => void;
  onBuyNow: (product: Product, swatch: Swatch, device: string, qty: number) => void;
  onAddReview: (review: Omit<ProductReview, 'id' | 'createdAt'>) => void;
  onHelpfulReview: (reviewId: string) => void;
  onShareProduct: (product: Product) => void;
  onToggleWishlist: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onOpenProduct: (product: Product, swatch: Swatch) => void;
}

const FAQS = [
  {
    q: 'Does this come with a warranty?',
    a: 'Yes. Every 7 primee accessory carries a 24-month replacement warranty against manufacturing defects.',
  },
  {
    q: 'Is Cash on Delivery and UPI supported?',
    a: 'Yes. Checkout supports UPI, cards, net banking, and Cash on Delivery across serviceable Indian pincodes.',
  },
  {
    q: 'How fast is dispatch?',
    a: 'Orders placed before 4:00 PM ship the same business day with tracked express delivery.',
  },
];

export const ProductDetailPage: React.FC<Props> = ({
  product,
  reviews,
  wishlist,
  compareIds,
  onBack,
  onAddToCart,
  onBuyNow,
  onAddReview,
  onHelpfulReview,
  onShareProduct,
  onToggleWishlist,
  onToggleCompare,
  onOpenProduct,
}) => {
  const [swatch, setSwatch] = useState<Swatch>(product.swatches[0]);
  const [device, setDevice] = useState<string>(product.devices[0]);
  const [qty, setQty] = useState<number>(1);
  const [zoomed, setZoomed] = useState(false);
  const [pincode, setPincode] = useState('');
  const [deliveryMsg, setDeliveryMsg] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [revAuthor, setRevAuthor] = useState('');
  const [revComment, setRevComment] = useState('');
  const [revRating, setRevRating] = useState(5);

  useEffect(() => {
    setSwatch(product.swatches[0]);
    setDevice(product.devices[0]);
    setQty(1);
    setZoomed(false);
    setDeliveryMsg(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product.id]);

  const currentIdx = PRODUCTS.findIndex((p) => p.id === product.id);
  const prevProduct = PRODUCTS[(currentIdx - 1 + PRODUCTS.length) % PRODUCTS.length];
  const nextProduct = PRODUCTS[(currentIdx + 1) % PRODUCTS.length];

  const productReviews = reviews.filter((r) => r.productId === product.id);
  const related = PRODUCTS.filter(
    (p) =>
      p.id !== product.id &&
      (p.category === product.category || p.devices.some((d) => product.devices.includes(d)))
  ).slice(0, 4);

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pincode.trim();
    if (!/^[1-9][0-9]{5}$/.test(clean)) {
      setDeliveryMsg('Enter a valid 6-digit Indian pincode (e.g. 400001).');
      return;
    }
    const metro = ['1', '4', '5', '6'].includes(clean[0]);
    setDeliveryMsg(
      metro
        ? `Express delivery to ${clean} in 2–3 business days.`
        : `Standard tracked delivery to ${clean} in 4–5 business days.`
    );
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revAuthor.trim() || !revComment.trim()) return;
    onAddReview({
      productId: product.id,
      author: revAuthor.trim(),
      device,
      rating: revRating,
      comment: revComment.trim(),
    });
    setRevAuthor('');
    setRevComment('');
    setRevRating(5);
  };

  const discountPct = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : null;

  return (
    <div className="container pdp-page">
      <div className="pdp-topbar">
        <button type="button" className="pdp-back-btn" style={{ marginBottom: 0 }} onClick={onBack}>
          <ArrowLeft size={16} />
          <span>Back to Storefront</span>
        </button>

        <div className="pdp-pager">
          <button
            type="button"
            className="btn-glass"
            style={{ height: 34, fontSize: 12 }}
            onClick={() => onOpenProduct(prevProduct, prevProduct.swatches[0])}
          >
            <ArrowLeft size={13} />
            <span>{prevProduct.name}</span>
          </button>
          <button
            type="button"
            className="btn-glass"
            style={{ height: 34, fontSize: 12 }}
            onClick={() => onOpenProduct(nextProduct, nextProduct.swatches[0])}
          >
            <span>{nextProduct.name}</span>
            <ArrowRight size={13} />
          </button>
        </div>
      </div>

      <div className="pdp-grid">
        <div className="pdp-gallery">
          <div
            className={`pdp-main-visual ${zoomed ? 'zoomed' : ''}`}
            onClick={() => setZoomed((z) => !z)}
            title={zoomed ? 'Click to reset zoom' : 'Click to zoom'}
          >
            <ProductIllustration type={product.visualType} accentHex={swatch.hex} size="lg" />
            <span className="pdp-zoom-hint">{zoomed ? 'Zoomed (Click to reset)' : 'Click to zoom'}</span>
          </div>

          <div className="pdp-thumbs">
            {product.swatches.map((s) => (
              <button
                key={s.name}
                type="button"
                className={`pdp-thumb-btn ${swatch.name === s.name ? 'active' : ''}`}
                onClick={() => setSwatch(s)}
              >
                <ProductIllustration type={product.visualType} accentHex={s.hex} size="sm" />
                <span>{s.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="pdp-info">
          <div className="card-meta">
            <span>{product.brand} · {product.category} · SKU {product.sku}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="card-rating">
                <Star size={13} fill="#FACC15" color="#FACC15" />
                {product.rating.toFixed(1)} ({product.reviewCount + productReviews.length} reviews)
              </span>
              <button
                type="button"
                className="btn-glass"
                style={{ height: 28, padding: '0 10px', fontSize: 11 }}
                onClick={() => onShareProduct(product)}
              >
                <Share2 size={12} />
                <span>Share</span>
              </button>
            </div>
          </div>

          <h1 className="pdp-title">{product.name}</h1>
          <p className="pdp-desc">{product.description}</p>

          <div className="price-wrap" style={{ alignItems: 'center' }}>
            <span className="ref-price" style={{ fontSize: 28 }}>{formatINR(product.price)}</span>
            {product.compareAtPrice && (
              <span className="compare-price" style={{ fontSize: 16 }}>
                {formatINR(product.compareAtPrice)}
              </span>
            )}
            {discountPct && (
              <span className="ref-discount-badge" style={{ position: 'static' }}>
                {discountPct}% OFF
              </span>
            )}
          </div>

          <div>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>Compatible Devices</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {product.devices.map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`mini-tab ${device === d ? 'active' : ''}`}
                  onClick={() => setDevice(d)}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <form className="pdp-pincode-box" onSubmit={handleCheckPincode}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700 }}>
              <MapPin size={14} color="#A78BFA" />
              <span>Check Delivery Availability</span>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <input
                className="dark-input"
                maxLength={6}
                placeholder="Enter 6-digit pincode (e.g. 400001)"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
              />
              <button type="submit" className="btn-glass">Check</button>
            </div>
            {deliveryMsg && (
              <div style={{ fontSize: 12, color: '#22C55E', marginTop: 6 }}>{deliveryMsg}</div>
            )}
          </form>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <div className="qty-controls" style={{ height: 44 }}>
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))}>-</button>
              <span>{qty}</span>
              <button type="button" onClick={() => setQty((q) => q + 1)}>+</button>
            </div>

            <button
              type="button"
              className="ref-cta-btn"
              style={{ flex: 1, height: 44 }}
              onClick={() => onAddToCart(product, swatch, device, qty)}
            >
              <ShoppingCart size={15} />
              <span>Add to Cart · {formatINR(product.price * qty)}</span>
            </button>

            <button
              type="button"
              className="btn-glass"
              style={{ height: 44, padding: '0 18px' }}
              onClick={() => onBuyNow(product, swatch, device, qty)}
            >
              <Zap size={15} color="#FACC15" />
              <span>Buy Now</span>
            </button>
          </div>

          <div className="pdp-guarantees">
            <span><Truck size={14} /> Free delivery above {formatINR(FREE_SHIPPING_INR)}</span>
            <span><ShieldCheck size={14} /> 2-Year Swap Warranty</span>
            <span><Check size={14} /> 7-Day Easy Returns</span>
            <span><MapPin size={14} /> Store Pickup ready in 2 hrs</span>
          </div>

          <div className="specs-table">
            {product.specs.map((spec) => (
              <div key={spec.label} className="spec-row">
                <span>{spec.label}</span>
                <span>{spec.value}</span>
              </div>
            ))}
          </div>

          <div className="pdp-faqs">
            <h3 style={{ margin: '0 0 8px', fontSize: 15 }}>Frequently Asked Questions</h3>
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="faq-item">
                  <button
                    type="button"
                    className="faq-trigger"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={14}
                      style={{
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.15s',
                      }}
                    />
                  </button>
                  {isOpen && <p className="faq-answer">{item.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Product Reviews Section */}
      <section className="pdp-reviews-section">
        <h2 style={{ margin: '0 0 14px', fontSize: 22 }}>
          Customer Reviews ({productReviews.length})
        </h2>
        <div className="pdp-reviews-grid">
          <div style={{ display: 'grid', gap: 10 }}>
            {productReviews.length === 0 ? (
              <div className="modal-review-item">
                <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>
                  No custom reviews yet for {product.name}. Be the first to share your experience.
                </p>
              </div>
            ) : (
              productReviews.map((rev) => (
                <div key={rev.id} className="modal-review-item">
                  <div className="modal-review-top">
                    <strong>{rev.author}</strong>
                    <span className="card-rating">
                      <Star size={11} fill="#FACC15" color="#FACC15" />
                      {rev.rating}.0
                    </span>
                  </div>
                  <span style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                    {rev.device} · {rev.createdAt} · Verified Buyer
                  </span>
                  <p style={{ margin: '4px 0 8px', fontSize: 13 }}>{rev.comment}</p>
                  <button
                    type="button"
                    className="cmd-chip"
                    onClick={() => onHelpfulReview(rev.id)}
                  >
                    <ThumbsUp size={11} style={{ marginRight: 4 }} />
                    Helpful ({rev.helpful ?? 0})
                  </button>
                </div>
              ))
            )}
          </div>

          <form className="pdp-pincode-box" onSubmit={handleSubmitReview}>
            <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Write a Review</h3>
            <div style={{ display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  required
                  className="dark-input"
                  placeholder="Your name"
                  value={revAuthor}
                  onChange={(e) => setRevAuthor(e.target.value)}
                />
                <select
                  className="dark-input"
                  style={{ maxWidth: 110 }}
                  value={revRating}
                  onChange={(e) => setRevRating(Number(e.target.value))}
                  aria-label="Rating"
                >
                  <option value={5}>5 Stars</option>
                  <option value={4}>4 Stars</option>
                  <option value={3}>3 Stars</option>
                </select>
              </div>
              <input
                required
                className="dark-input"
                placeholder="How does it fit or perform?"
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
              />
              <button type="submit" className="ref-cta-btn" style={{ width: '100%' }}>
                Submit Review
              </button>
            </div>
          </form>
        </div>
      </section>

      {related.length > 0 && (
        <section style={{ marginTop: 48 }}>
          <h2 style={{ margin: '0 0 16px', fontSize: 22 }}>Related Accessories</h2>
          <div className="ref-deals-grid">
            {related.map((item, idx) => (
              <ProductCard
                key={item.id}
                product={item}
                index={idx}
                isWishlisted={wishlist.includes(item.id)}
                isCompared={compareIds.includes(item.id)}
                onToggleWishlist={onToggleWishlist}
                onToggleCompare={onToggleCompare}
                onQuickView={onOpenProduct}
                onAddToCart={(p, sw) => onAddToCart(p, sw, p.devices[0], 1)}
              />
            ))}
          </div>
        </section>
      )}
      {/* Sticky Mobile Dual-Action Bar (Flipkart / Amazon Pattern) */}
      <div className="pdp-mobile-sticky-bar">
        <button
          type="button"
          className="btn-glass"
          onClick={() => onAddToCart(product, swatch, device, qty)}
        >
          <ShoppingCart size={15} />
          <span>Add to Bag</span>
        </button>
        <button
          type="button"
          className="ref-cta-btn"
          onClick={() => onBuyNow(product, swatch, device, qty)}
        >
          <Zap size={15} />
          <span>Buy Now · {formatINR(product.price * qty)}</span>
        </button>
      </div>
    </div>
  );
};
