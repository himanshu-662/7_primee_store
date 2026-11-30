import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Star,
  ThumbsUp,
  Truck,
  Zap,
} from 'lucide-react';
import { PRODUCTS, type Product, type ProductImageSlide, type Swatch } from '../data/products';
import type { NlpRecommendation, ProductReview } from '../types/store';
import { api, resolveMediaUrl } from '../api/client';
import { formatINR, FREE_SHIPPING_INR } from '../utils/currency';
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
    q: 'What is the return policy?',
    a: 'Unused items in original packaging can be returned or exchanged within 7 days of delivery.',
  },
];

const VISUAL_FALLBACK_IMG: Record<Product['visualType'], string> = {
  'case-aramid': '/images/case-aramid.jpg',
  'case-clear': '/images/case-aramid.jpg',
  'charger-65w': '/images/charger-65w.jpg',
  'charger-30w': '/images/charger-65w.jpg',
  'powerbank-qi2': '/images/powerbank-qi2.jpg',
  'powerbank-20k': '/images/powerbank-qi2.jpg',
  'cable-240w': '/images/cable-240w.jpg',
  'cable-90deg': '/images/cable-240w.jpg',
  'mount-desk': '/images/mount-desk.jpg',
  'mount-car': '/images/mount-desk.jpg',
  'screen-armor': '/images/case-aramid.jpg',
  'audio-dac': '/images/audio-dac.jpg',
};

export const ProductDetailPage: React.FC<Props> = ({
  product: initialProduct,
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
  const [product, setProduct] = useState<Product>(initialProduct);
  const [dbReviews, setDbReviews] = useState<ProductReview[] | null>(null);
  const [nlpRecs, setNlpRecs] = useState<NlpRecommendation[]>([]);

  const [swatch, setSwatch] = useState<Swatch>(initialProduct.swatches[0]);
  const [device, setDevice] = useState<string>(initialProduct.devices[0]);
  const [slideIdx, setSlideIdx] = useState<number>(0);
  const [qty, setQty] = useState<number>(1);
  const [zoomed, setZoomed] = useState(false);
  const [pincode, setPincode] = useState('');
  const [deliveryMsg, setDeliveryMsg] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [reviewFilter, setReviewFilter] = useState<'all' | '5' | '4' | '3'>('all');

  const [revAuthor, setRevAuthor] = useState('');
  const [revComment, setRevComment] = useState('');
  const [revRating, setRevRating] = useState(5);

  useEffect(() => {
    setProduct(initialProduct);
    setSwatch(initialProduct.swatches[0]);
    setDevice(initialProduct.devices[0]);
    setSlideIdx(0);
    setQty(1);
    setZoomed(false);
    setDeliveryMsg(null);
    setReviewFilter('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    let cancelled = false;
    void api.getProductDetail(initialProduct.id).then((detail) => {
      if (cancelled || !detail) return;
      setProduct(detail.product);
      setDbReviews(detail.reviews);
      setNlpRecs(detail.recommendations ?? []);
    });
    return () => {
      cancelled = true;
    };
  }, [initialProduct.id]);

  const slides: ProductImageSlide[] = useMemo(() => {
    if (product.images && product.images.length > 0) return product.images;
    const baseImg = VISUAL_FALLBACK_IMG[product.visualType] || '/images/case-aramid.jpg';
    return [
      { url: baseImg, label: 'Studio Front View', viewMode: 'hero' },
      { url: baseImg, label: 'Close-Up Material & Finish', viewMode: 'detail' },
      { url: '/images/mount-desk.jpg', label: 'Desk & Daily Setup', viewMode: 'lifestyle' },
      { url: baseImg, label: 'Angled Profile & Ports', viewMode: 'angle' },
    ];
  }, [product]);

  const activeSlide = slides[slideIdx % slides.length] ?? slides[0];

  const currentIdx = PRODUCTS.findIndex((p) => p.id === product.id);
  const prevProduct = PRODUCTS[(currentIdx - 1 + PRODUCTS.length) % PRODUCTS.length];
  const nextProduct = PRODUCTS[(currentIdx + 1) % PRODUCTS.length];

  const productReviews = useMemo(() => {
    const merged = [...(dbReviews ?? []), ...reviews.filter((r) => r.productId === product.id)];
    const seen = new Set<string>();
    return merged.filter((r) => {
      if (seen.has(r.id)) return false;
      seen.add(r.id);
      return true;
    });
  }, [dbReviews, reviews, product.id]);

  const filteredReviews = useMemo(() => {
    if (reviewFilter === '5') return productReviews.filter((r) => r.rating === 5);
    if (reviewFilter === '4') return productReviews.filter((r) => r.rating === 4);
    if (reviewFilter === '3') return productReviews.filter((r) => r.rating <= 3);
    return productReviews;
  }, [productReviews, reviewFilter]);

  const highlights = useMemo(() => {
    if (product.highlights && product.highlights.length > 0) return product.highlights;
    return [
      product.tagline,
      ...product.specs.slice(0, 3).map((s) => `${s.label}: ${s.value}`),
      `Compatible with ${product.devices.join(', ')}`,
    ];
  }, [product]);

  const inTheBox = useMemo(() => {
    if (product.inTheBox && product.inTheBox.length > 0) return product.inTheBox;
    return [
      `1 × ${product.name}`,
      '1 × Quick-Start & Compatibility Guide',
      '1 × 24-Month Replacement Warranty Card',
    ];
  }, [product]);

  const recommendations: NlpRecommendation[] = useMemo(() => {
    if (nlpRecs.length > 0) return nlpRecs;
    return PRODUCTS.filter(
      (p) =>
        p.id !== product.id &&
        (p.category === product.category || p.devices.some((d) => product.devices.includes(d)))
    )
      .slice(0, 4)
      .map((p, idx) => ({
        product: p,
        score: 0.78 - idx * 0.06,
        matchPct: 78 - idx * 6,
        matchedTerms: [product.category.toLowerCase(), 'usb-c'],
      }));
  }, [nlpRecs, product]);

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
      helpful: 0,
      verified: true,
    });
    setRevAuthor('');
    setRevComment('');
    setRevRating(5);
  };

  const isWishlisted = wishlist.includes(product.id);
  const discountPct = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : null;

  const avgRating = productReviews.length
    ? (
        (productReviews.reduce((sum, r) => sum + r.rating, 0) + product.rating * 3) /
        (productReviews.length + 3)
      ).toFixed(1)
    : product.rating.toFixed(1);

  const viewTransform =
    zoomed
      ? 'scale(1.38)'
      : activeSlide.viewMode === 'detail'
      ? 'scale(1.18)'
      : activeSlide.viewMode === 'angle'
      ? 'scale(1.06) rotate(-2deg)'
      : 'scale(1)';

  return (
    <div className="container pdp-page">
      <div className="pdp-topbar">
        <button type="button" className="pdp-back-btn" style={{ marginBottom: 0 }} onClick={onBack}>
          <ArrowLeft size={16} />
          <span>Back to Catalog</span>
        </button>

        <div className="pdp-pager">
          <button
            type="button"
            className="btn-glass"
            onClick={() => onOpenProduct(prevProduct, prevProduct.swatches[0])}
          >
            <ArrowLeft size={14} />
            <span>Prev: {prevProduct.name.split(' ').slice(0, 2).join(' ')}</span>
          </button>
          <button
            type="button"
            className="btn-glass"
            onClick={() => onOpenProduct(nextProduct, nextProduct.swatches[0])}
          >
            <span>Next: {nextProduct.name.split(' ').slice(0, 2).join(' ')}</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      <div className="pdp-grid">
        {/* 1. Multi-Image Carousel + Respective Colour Preview */}
        <div className="pdp-gallery">
          <div
            className={`pdp-main-visual pdp-carousel-stage ${zoomed ? 'zoomed' : ''}`}
            style={{ borderColor: swatch.hex }}
            onClick={() => setZoomed((z) => !z)}
            title={zoomed ? 'Click to reset zoom' : 'Click to zoom'}
          >
            <img
              src={resolveMediaUrl(activeSlide.url)}
              alt={`${product.name} — ${activeSlide.label} (${swatch.name})`}
              className="pdp-carousel-img"
              style={{ transform: viewTransform }}
            />
            <div
              className="product-photo-tint"
              style={{ backgroundColor: swatch.hex, opacity: 0.18 }}
            />

            <button
              type="button"
              className="pdp-carousel-arrow prev"
              aria-label="Previous image"
              onClick={(e) => {
                e.stopPropagation();
                setSlideIdx((i) => (i - 1 + slides.length) % slides.length);
              }}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="pdp-carousel-arrow next"
              aria-label="Next image"
              onClick={(e) => {
                e.stopPropagation();
                setSlideIdx((i) => (i + 1) % slides.length);
              }}
            >
              <ChevronRight size={18} />
            </button>

            <button
              type="button"
              className={`ref-wishlist-btn ${isWishlisted ? 'saved' : ''}`}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              aria-pressed={isWishlisted}
              onClick={(e) => {
                e.stopPropagation();
                onToggleWishlist(product.id);
              }}
            >
              <Heart
                size={16}
                fill={isWishlisted ? '#dc2626' : 'none'}
                color={isWishlisted ? '#dc2626' : 'currentColor'}
              />
            </button>

            <span className="pdp-carousel-caption">
              <span
                className="pdp-swatch-dot"
                style={{ backgroundColor: swatch.hex }}
              />
              {activeSlide.label} · {swatch.name} ({slideIdx + 1}/{slides.length})
            </span>

            <span className="pdp-zoom-hint">
              {zoomed ? 'Zoomed (Tap to reset)' : 'Tap to zoom'}
            </span>
          </div>

          <div className="pdp-carousel-dots" aria-label="Carousel slide indicators">
            {slides.map((s, idx) => (
              <button
                key={s.label + idx}
                type="button"
                className={`ref-promo-dot ${slideIdx === idx ? 'active' : ''}`}
                aria-label={`View slide ${idx + 1}: ${s.label}`}
                onClick={() => setSlideIdx(idx)}
              />
            ))}
          </div>

          {/* Multi-Image Thumbnails */}
          <div className="pdp-thumbs">
            {slides.map((s, idx) => (
              <button
                key={s.label + idx}
                type="button"
                className={`pdp-thumb-btn ${slideIdx === idx ? 'active' : ''}`}
                onClick={() => setSlideIdx(idx)}
              >
                <div className="pdp-thumb-img-wrap">
                  <img src={resolveMediaUrl(s.url)} alt={s.label} />
                </div>
                <span>{s.label.split(' ')[0]}</span>
              </button>
            ))}
          </div>

          {/* Respective Colour Swatch Strip */}
          <div className="pdp-color-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, fontWeight: 700 }}>
                Colour: <span style={{ color: '#dc2626' }}>{swatch.name}</span>
              </span>
              <span style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                {product.swatches.length} finishes
              </span>
            </div>
            <div className="pdp-color-list">
              {product.swatches.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  className={`pdp-color-chip ${swatch.name === s.name ? 'active' : ''}`}
                  onClick={() => setSwatch(s)}
                >
                  <span className="pdp-swatch-dot" style={{ backgroundColor: s.hex }} />
                  <span>{s.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 2. Complete Product Details */}
        <div className="pdp-info">
          <div className="card-meta">
            <span>{product.brand} · {product.category} · SKU {product.sku}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="card-rating">
                <Star size={13} fill="#FACC15" color="#FACC15" />
                {avgRating} ({product.reviewCount + productReviews.length} reviews)
              </span>
              <button
                type="button"
                className="btn-glass"
                style={{
                  height: 28,
                  padding: '0 10px',
                  fontSize: 11,
                  borderColor: isWishlisted ? '#dc2626' : undefined,
                  color: isWishlisted ? '#dc2626' : undefined,
                }}
                onClick={() => onToggleWishlist(product.id)}
              >
                <Heart size={12} fill={isWishlisted ? '#dc2626' : 'none'} />
                <span>{isWishlisted ? 'Saved' : 'Save'}</span>
              </button>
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
          <span style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: -8 }}>
            Inclusive of all taxes · {product.inStock ? 'In Stock — Ready to Ship' : 'Currently Out of Stock'}
          </span>

          {/* About This Item (Amazon-style Highlights) */}
          <div className="pdp-highlights-box">
            <strong style={{ fontSize: 13 }}>About this item</strong>
            <ul className="pdp-highlights-list">
              {highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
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
              <MapPin size={14} color="#dc2626" />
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
            <span><ShieldCheck size={14} /> {product.warranty || '2-Year Swap Warranty'}</span>
            <span><Check size={14} /> 7-Day Easy Returns</span>
            <span><MapPin size={14} /> Store Pickup ready in 2 hrs</span>
          </div>

          {/* Technical Specifications + In The Box */}
          <div className="specs-table">
            {product.specs.map((spec) => (
              <div key={spec.label} className="spec-row">
                <span>{spec.label}</span>
                <span>{spec.value}</span>
              </div>
            ))}
            <div className="spec-row">
              <span>Manufacturer</span>
              <span>{product.manufacturer || '7 primee Hardware Labs, Bengaluru'}</span>
            </div>
            <div className="spec-row">
              <span>Warranty</span>
              <span>{product.warranty || '24 Months 7 primee Replacement Warranty'}</span>
            </div>
          </div>

          <div className="pdp-highlights-box">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700 }}>
              <Box size={14} color="#dc2626" />
              <span>What&apos;s in the Box</span>
            </div>
            <ul className="pdp-highlights-list">
              {inTheBox.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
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

      {/* 4. Product Customer Reviews Section */}
      <section className="pdp-reviews-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 22 }}>
              Customer Reviews ({productReviews.length})
            </h2>
            <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
              {avgRating} out of 5 · Verified buyer feedback
            </span>
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {(
              [
                { id: 'all', label: 'All Ratings' },
                { id: '5', label: '5 ★' },
                { id: '4', label: '4 ★' },
                { id: '3', label: '3 ★ & Below' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                className={`mini-tab ${reviewFilter === f.id ? 'active' : ''}`}
                onClick={() => setReviewFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="pdp-reviews-grid">
          <div style={{ display: 'grid', gap: 10 }}>
            {filteredReviews.length === 0 ? (
              <div className="modal-review-item">
                <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>
                  No matching reviews yet for {product.name}. Be the first to share your experience.
                </p>
              </div>
            ) : (
              filteredReviews.map((rev) => (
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
                  <option value={2}>2 Stars</option>
                  <option value={1}>1 Star</option>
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

      {/* Recommended Products */}
      {recommendations.length > 0 && (
        <section style={{ marginTop: 48 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 22 }}>Recommended for You</h2>
              <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                Pairs well with {product.name}
              </span>
            </div>
          </div>

          <div className="ref-deals-grid">
            {recommendations.map((rec, idx) => (
              <ProductCard
                key={rec.product.id}
                product={rec.product}
                index={idx}
                isWishlisted={wishlist.includes(rec.product.id)}
                isCompared={compareIds.includes(rec.product.id)}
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
