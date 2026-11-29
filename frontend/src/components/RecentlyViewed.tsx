import React from 'react';
import { Clock } from 'lucide-react';
import type { Product, Swatch } from '../data/products';
import type { RecentlyViewedEntry } from '../types/store';
import { formatINR } from '../utils/currency';
import { ProductIllustration } from './ProductIllustration';

interface Props {
  items: RecentlyViewedEntry[];
  onQuickView: (product: Product, swatch: Swatch) => void;
}

export const RecentlyViewed: React.FC<Props> = ({ items, onQuickView }) => {
  if (items.length === 0) return null;

  return (
    <section className="container recent-section" aria-label="Recently viewed products">
      <div className="recent-header">
        <Clock size={16} color="#f87171" />
        <h3>Recently Viewed</h3>
      </div>

      <div className="recent-grid">
        {items.map(({ product, swatch }) => (
          <button
            key={product.id}
            type="button"
            className="recent-card"
            onClick={() => onQuickView(product, swatch)}
          >
            <div className="recent-thumb">
              <ProductIllustration
                type={product.visualType}
                accentHex={swatch.hex}
                size="sm"
              />
            </div>
            <div className="recent-info">
              <strong>{product.name}</strong>
              <span className="ref-price" style={{ fontSize: 13 }}>
                {formatINR(product.price)}
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};
