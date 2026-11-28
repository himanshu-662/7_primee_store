import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingCart, Star, X } from 'lucide-react';
import type { Product, Swatch } from '../data/products';
import { formatINR } from '../utils/currency';
import { ProductIllustration } from './ProductIllustration';

interface Props {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onRemoveProduct: (id: string) => void;
  onAddToCart: (product: Product, swatch: Swatch) => void;
}

export const CompareModal: React.FC<Props> = ({
  isOpen,
  products,
  onClose,
  onRemoveProduct,
  onAddToCart,
}) => {
  return (
    <AnimatePresence>
      {isOpen && products.length > 0 && (
        <motion.div
          className="overlay"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Compare accessories"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <motion.div
            className="compare-modal"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2 }}
          >
            <div className="legal-modal-header">
              <div>
                <h2 style={{ margin: 0, fontSize: 20 }}>Spec Comparison</h2>
                <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                  Comparing {products.length} of 4 max items
                </span>
              </div>
              <button
                type="button"
                className="modal-close"
                style={{ position: 'static' }}
                onClick={onClose}
                aria-label="Close comparison"
              >
                <X size={16} />
              </button>
            </div>

            <div className="compare-scroll">
              <div
                className="compare-grid"
                style={{
                  gridTemplateColumns: `150px repeat(${products.length}, minmax(190px, 1fr))`,
                }}
              >
                {/* Header Row */}
                <div className="compare-cell compare-label">Product</div>
                {products.map((p) => (
                  <div key={p.id} className="compare-cell compare-head-cell">
                    <button
                      type="button"
                      className="compare-remove"
                      onClick={() => onRemoveProduct(p.id)}
                      aria-label={`Remove ${p.name} from comparison`}
                    >
                      <X size={13} />
                    </button>
                    <div className="compare-thumb">
                      <ProductIllustration
                        type={p.visualType}
                        accentHex={p.swatches[0].hex}
                        size="sm"
                      />
                    </div>
                    <strong style={{ fontSize: 13 }}>{p.name}</strong>
                    <span className="ref-price">{formatINR(p.price)}</span>
                    <button
                      type="button"
                      className="ref-add-cart-btn"
                      style={{ height: 32, fontSize: 12 }}
                      onClick={() => onAddToCart(p, p.swatches[0])}
                    >
                      <ShoppingCart size={13} />
                      <span>Add to Cart</span>
                    </button>
                  </div>
                ))}

                {/* Rating */}
                <div className="compare-cell compare-label">Rating</div>
                {products.map((p) => (
                  <div key={p.id} className="compare-cell">
                    <span className="card-rating">
                      <Star size={12} fill="#FACC15" color="#FACC15" />
                      {p.rating.toFixed(1)} ({p.reviewCount})
                    </span>
                  </div>
                ))}

                {/* Category */}
                <div className="compare-cell compare-label">Category</div>
                {products.map((p) => (
                  <div key={p.id} className="compare-cell">
                    {p.category}
                  </div>
                ))}

                {/* Compatibility */}
                <div className="compare-cell compare-label">Devices</div>
                {products.map((p) => (
                  <div key={p.id} className="compare-cell" style={{ fontSize: 12 }}>
                    {p.devices.join(', ')}
                  </div>
                ))}

                {/* Key Specs (first 4 specs per item) */}
                {[0, 1, 2, 3].map((idx) => (
                  <React.Fragment key={idx}>
                    <div className="compare-cell compare-label">Spec {idx + 1}</div>
                    {products.map((p) => {
                      const spec = p.specs[idx];
                      return (
                        <div key={p.id} className="compare-cell" style={{ fontSize: 12 }}>
                          {spec ? (
                            <>
                              <span style={{ color: 'var(--ink-muted)', display: 'block' }}>
                                {spec.label}
                              </span>
                              <strong>{spec.value}</strong>
                            </>
                          ) : (
                            '—'
                          )}
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
