import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { GitCompareArrows, Heart, ShoppingCart, Star } from 'lucide-react';
import type { Product, Swatch } from '../data/products';
import { formatINR } from '../utils/currency';
import { ProductIllustration } from './ProductIllustration';
import { TiltCard } from './TiltCard';

interface Props {
  product: Product;
  index: number;
  isWishlisted: boolean;
  isCompared?: boolean;
  onToggleWishlist: (id: string) => void;
  onToggleCompare?: (id: string) => void;
  onQuickView: (product: Product, selectedSwatch: Swatch) => void;
  onAddToCart: (product: Product, selectedSwatch: Swatch) => void;
}

export const ProductCard: React.FC<Props> = ({
  product,
  index,
  isWishlisted,
  isCompared = false,
  onToggleWishlist,
  onToggleCompare,
  onQuickView,
  onAddToCart,
}) => {
  const [selectedSwatch, setSelectedSwatch] = useState<Swatch>(product.swatches[0]);

  const discountPct = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : null;

  return (
    <TiltCard maxTilt={5}>
      <motion.article
        layout
        className="ref-card"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97 }}
        transition={{ duration: 0.28, delay: Math.min(index * 0.03, 0.18) }}
      >
      <div className="ref-card-media">
        <div
          className="ref-card-media-trigger"
          onClick={() => onQuickView(product, selectedSwatch)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onQuickView(product, selectedSwatch);
            }
          }}
          aria-label={`Inspect ${product.name}`}
        >
          <ProductIllustration
            type={product.visualType}
            accentHex={selectedSwatch.hex}
            imageUrl={product.images?.[0]?.url}
          />
        </div>

        {discountPct ? (
          <span className="ref-discount-badge">{discountPct}% OFF</span>
        ) : (
          product.badge && <span className="ref-discount-badge ref-discount-badge--purple">{product.badge}</span>
        )}

        <button
          type="button"
          className={`ref-wishlist-btn ${isWishlisted ? 'saved' : ''}`}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          aria-pressed={isWishlisted}
          onPointerDown={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
        >
          <Heart size={15} fill={isWishlisted ? '#EF4444' : 'none'} color={isWishlisted ? '#EF4444' : 'currentColor'} />
        </button>

        {onToggleCompare && (
          <button
            type="button"
            className={`ref-compare-btn ${isCompared ? 'active' : ''}`}
            aria-label={isCompared ? 'Remove from comparison' : 'Add to comparison'}
            title="Compare specs"
            onClick={() => onToggleCompare(product.id)}
          >
            <GitCompareArrows size={13} />
          </button>
        )}
      </div>

      <div className="ref-card-body">
        <div className="ref-card-head">
          <h3
            className="ref-card-title"
            title={product.name}
            onClick={() => onQuickView(product, selectedSwatch)}
          >
            {product.name}
          </h3>

          <div className="ref-card-rating">
            <Star size={13} fill="#FACC15" color="#FACC15" />
            <strong>{product.rating.toFixed(1)}</strong>
            <span>({product.reviewCount})</span>
          </div>
        </div>

        <div className="ref-card-foot">
          <div className="ref-card-bottom-row">
            <div className="swatch-row" aria-label="Color options">
              {product.swatches.map((swatch) => (
                <button
                  key={swatch.name}
                  type="button"
                  className={`swatch-btn ${selectedSwatch.name === swatch.name ? 'active' : ''}`}
                  style={{ backgroundColor: swatch.hex }}
                  title={swatch.name}
                  aria-label={`Select ${swatch.name}`}
                  onClick={() => setSelectedSwatch(swatch)}
                />
              ))}
            </div>

            <div className="ref-price-row">
              {product.compareAtPrice && (
                <span className="ref-compare">{formatINR(product.compareAtPrice)}</span>
              )}
              <span className="ref-price">{formatINR(product.price)}</span>
            </div>
          </div>

          <motion.button
            type="button"
            className="ref-add-cart-btn"
            whileTap={{ scale: 0.97 }}
            onClick={() => onAddToCart(product, selectedSwatch)}
          >
            <ShoppingCart size={15} />
            <span>Add to Cart</span>
          </motion.button>
        </div>
      </div>
    </motion.article>
    </TiltCard>
  );
};
