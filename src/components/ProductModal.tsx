import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Star, X } from 'lucide-react';
import type { Product, Swatch } from '../data/products';
import type { ProductReview } from '../types/store';
import { formatINR } from '../utils/currency';
import { ProductIllustration } from './ProductIllustration';
import { ShimmerButton } from './ShimmerButton';

interface Props {
  product: Product;
  initialSwatch: Swatch;
  reviews: ProductReview[];
  onAddReview: (review: Omit<ProductReview, 'id' | 'createdAt'>) => void;
  onClose: () => void;
  onAddToCart: (product: Product, swatch: Swatch, device: string, qty: number) => void;
}

export const ProductModal: React.FC<Props> = ({
  product,
  initialSwatch,
  reviews,
  onAddReview,
  onClose,
  onAddToCart,
}) => {
  const [swatch, setSwatch] = useState<Swatch>(initialSwatch);
  const [device, setDevice] = useState<string>(product.devices[0]);
  const [qty, setQty] = useState<number>(1);
  const [tab, setTab] = useState<'specs' | 'reviews'>('specs');

  const [author, setAuthor] = useState('');
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(5);

  const productReviews = reviews.filter((r) => r.productId === product.id);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !comment.trim()) return;
    onAddReview({
      productId: product.id,
      author: author.trim(),
      device,
      rating,
      comment: comment.trim(),
    });
    setAuthor('');
    setComment('');
    setRating(5);
  };

  return (
    <motion.div
      className="overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <motion.div
        className="modal"
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      >
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close product details"
        >
          <X size={16} />
        </button>

        <div className="modal-visual">
          <div className="stage-glow" style={{ background: swatch.hex }} />
          <ProductIllustration type={product.visualType} accentHex={swatch.hex} size="lg" />
          <div className="swatch-label">SKU: {product.sku}</div>
        </div>

        <div className="modal-content">
          <div className="card-meta">
            <span>{product.category}</span>
            <span className="card-rating">
              <Star size={13} fill="#FACC15" color="#FACC15" />
              {product.rating.toFixed(1)} · {product.reviewCount + productReviews.length} reviews
            </span>
          </div>

          <h2 style={{ margin: 0, fontSize: 22, letterSpacing: '-0.02em' }}>{product.name}</h2>

          <div className="price-wrap">
            <span className="price" style={{ fontSize: 22 }}>{formatINR(product.price)}</span>
            {product.compareAtPrice && (
              <span className="compare-price">{formatINR(product.compareAtPrice)}</span>
            )}
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className={`mini-tab ${tab === 'specs' ? 'active' : ''}`}
              onClick={() => setTab('specs')}
            >
              Details &amp; Specs
            </button>
            <button
              type="button"
              className={`mini-tab ${tab === 'reviews' ? 'active' : ''}`}
              onClick={() => setTab('reviews')}
            >
              Reviews ({productReviews.length})
            </button>
          </div>

          {tab === 'specs' ? (
            <>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>
                {product.description}
              </p>

              <div>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                  Finish:{' '}
                  <span style={{ fontWeight: 500, color: 'var(--ink-muted)' }}>{swatch.name}</span>
                </div>
                <div className="swatch-row">
                  {product.swatches.map((s) => (
                    <button
                      key={s.name}
                      type="button"
                      className={`swatch-btn ${swatch.name === s.name ? 'active' : ''}`}
                      style={{ backgroundColor: s.hex, width: 20, height: 20 }}
                      onClick={() => setSwatch(s)}
                      aria-label={`Select ${s.name}`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>Compatibility</div>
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

              <div className="specs-table">
                {product.specs.map((spec) => (
                  <div key={spec.label} className="spec-row">
                    <span>{spec.label}</span>
                    <span>{spec.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="modal-reviews-panel">
              {productReviews.length === 0 ? (
                <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>
                  No custom reviews yet for this item. Add yours below.
                </p>
              ) : (
                <div className="modal-reviews-list">
                  {productReviews.map((rev) => (
                    <div key={rev.id} className="modal-review-item">
                      <div className="modal-review-top">
                        <strong>{rev.author}</strong>
                        <span className="card-rating">
                          <Star size={11} fill="#FACC15" color="#FACC15" />
                          {rev.rating}.0
                        </span>
                      </div>
                      <span style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                        {rev.device} · {rev.createdAt}
                      </span>
                      <p style={{ margin: '4px 0 0', fontSize: 13 }}>{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}

              <form className="modal-review-form" onSubmit={handleSubmitReview}>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    required
                    className="dark-input"
                    placeholder="Your name"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                  />
                  <select
                    className="dark-input"
                    style={{ maxWidth: 100 }}
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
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
                  placeholder="Share how it fits or performs..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
                <button type="submit" className="btn-glass" style={{ width: '100%' }}>
                  Submit Review
                </button>
              </form>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, marginTop: 'auto', paddingTop: 6 }}>
            <div className="qty-controls" style={{ height: 44 }}>
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                -
              </button>
              <span>{qty}</span>
              <button type="button" onClick={() => setQty((q) => q + 1)}>
                +
              </button>
            </div>
            <ShimmerButton
              type="button"
              style={{ flex: 1 }}
              onClick={() => {
                onAddToCart(product, swatch, device, qty);
                onClose();
              }}
            >
              <Check size={16} />
              <span>Add to Bag — {formatINR(product.price * qty)}</span>
            </ShimmerButton>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
