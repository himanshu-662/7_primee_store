import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Star, X } from 'lucide-react';
import type { Product, Swatch } from '../data/products';
import { ProductIllustration } from './ProductIllustration';
import { ShimmerButton } from './ShimmerButton';

interface Props {
  product: Product;
  initialSwatch: Swatch;
  onClose: () => void;
  onAddToCart: (product: Product, swatch: Swatch, device: string, qty: number) => void;
}

export const ProductModal: React.FC<Props> = ({
  product,
  initialSwatch,
  onClose,
  onAddToCart,
}) => {
  const [swatch, setSwatch] = useState<Swatch>(initialSwatch);
  const [device, setDevice] = useState<string>(product.devices[0]);
  const [qty, setQty] = useState<number>(1);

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
              <Star size={13} fill="#FF5A2C" color="#FF5A2C" />
              {product.rating.toFixed(1)} · {product.reviewCount} reviews
            </span>
          </div>

          <h2 style={{ margin: 0, fontSize: 24, letterSpacing: '-0.02em' }}>{product.name}</h2>

          <div className="price-wrap">
            <span className="price" style={{ fontSize: 22 }}>${product.price}</span>
            {product.compareAtPrice && (
              <span className="compare-price">${product.compareAtPrice}</span>
            )}
          </div>

          <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-muted)' }}>
            {product.description}
          </p>

          <div>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>
              Finish:{' '}
              <span style={{ fontWeight: 500, color: 'var(--ink-muted)' }}>{swatch.name}</span>
            </div>
            <div className="swatch-row">
              {product.swatches.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  className={`swatch-btn ${swatch.name === s.name ? 'active' : ''}`}
                  style={{ backgroundColor: s.hex, width: 22, height: 22 }}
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

          <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
            <div className="qty-controls" style={{ height: 46 }}>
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
              <span>Add to Bag — ${(product.price * qty).toFixed(0)}</span>
            </ShimmerButton>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
