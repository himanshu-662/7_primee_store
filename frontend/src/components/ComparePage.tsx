import React, { useEffect } from 'react';
import { ArrowLeft, ShoppingCart, Star, X } from 'lucide-react';
import type { Product, Swatch } from '../data/products';
import { formatINR } from '../utils/currency';
import { ProductIllustration } from './ProductIllustration';

interface Props {
  products: Product[];
  onBack: () => void;
  onRemoveProduct: (id: string) => void;
  onAddToCart: (product: Product, swatch: Swatch) => void;
}

export const ComparePage: React.FC<Props> = ({
  products,
  onBack,
  onRemoveProduct,
  onAddToCart,
}) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="container pdp-page">
      <button type="button" className="pdp-back-btn" onClick={onBack}>
        <ArrowLeft size={16} />
        <span>Back to Storefront</span>
      </button>

      <div style={{ marginBottom: 20 }}>
        <h1 style={{ margin: '0 0 4px', fontSize: 26 }}>Spec Comparison</h1>
        <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
          Comparing {products.length} of 4 max items
        </span>
      </div>

      {products.length === 0 ? (
        <div className="ref-empty">
          <h3>No products selected to compare</h3>
          <p>Tap the compare icon on any product card to compare up to 4 items side by side.</p>
          <button type="button" className="ref-cta-btn" onClick={onBack}>
            Browse Accessories
          </button>
        </div>
      ) : (
        <div className="page-shell-card" style={{ padding: 20 }}>
          <div className="compare-scroll" style={{ padding: 0 }}>
            <div
              className="compare-grid"
              style={{
                gridTemplateColumns: `150px repeat(${products.length}, minmax(190px, 1fr))`,
              }}
            >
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

              <div className="compare-cell compare-label">Rating</div>
              {products.map((p) => (
                <div key={p.id} className="compare-cell">
                  <span className="card-rating">
                    <Star size={12} fill="#FACC15" color="#FACC15" />
                    {p.rating.toFixed(1)} ({p.reviewCount})
                  </span>
                </div>
              ))}

              <div className="compare-cell compare-label">Category</div>
              {products.map((p) => (
                <div key={p.id} className="compare-cell">
                  {p.category}
                </div>
              ))}

              <div className="compare-cell compare-label">Devices</div>
              {products.map((p) => (
                <div key={p.id} className="compare-cell" style={{ fontSize: 12 }}>
                  {p.devices.join(', ')}
                </div>
              ))}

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
        </div>
      )}
    </div>
  );
};
