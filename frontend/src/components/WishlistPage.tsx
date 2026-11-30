import React, { useEffect } from 'react';
import { ArrowLeft, Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { PRODUCTS, type Product, type Swatch } from '../data/products';
import { formatINR } from '../utils/currency';
import { ProductIllustration } from './ProductIllustration';

interface Props {
  wishlistIds: string[];
  products?: Product[];
  onBack: () => void;
  onRemove: (id: string) => void;
  onMoveToCart: (product: Product, swatch: Swatch) => void;
  onOpenProduct: (product: Product) => void;
}

export const WishlistPage: React.FC<Props> = ({
  wishlistIds,
  products = PRODUCTS,
  onBack,
  onRemove,
  onMoveToCart,
  onOpenProduct,
}) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="container pdp-page">
      <button type="button" className="pdp-back-btn" onClick={onBack}>
        <ArrowLeft size={16} />
        <span>Back to Storefront</span>
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <Heart size={22} color="#dc2626" fill="#dc2626" />
        <h1 style={{ margin: 0, fontSize: 26 }}>Saved Items ({savedProducts.length})</h1>
      </div>

      {savedProducts.length === 0 ? (
        <div className="ref-empty">
          <h3>No saved items yet</h3>
          <p>Tap the heart on any accessory to bookmark it here.</p>
          <button type="button" className="ref-cta-btn" onClick={onBack}>
            Browse Accessories
          </button>
        </div>
      ) : (
        <div className="ref-product-grid">
          {savedProducts.map((product) => (
            <article key={product.id} className="ref-card">
              <div className="ref-card-media">
                <div
                  className="ref-card-media-trigger"
                  onClick={() => onOpenProduct(product)}
                  role="button"
                  tabIndex={0}
                >
                  <ProductIllustration
                    type={product.visualType}
                    accentHex={product.swatches[0].hex}
                    imageUrl={product.images?.[0]?.url}
                  />
                </div>
                <button
                  type="button"
                  className="ref-wishlist-btn saved"
                  aria-label={`Remove ${product.name}`}
                  onClick={() => onRemove(product.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="ref-card-body">
                <div className="ref-card-head">
                  <h3 className="ref-card-title" onClick={() => onOpenProduct(product)}>
                    {product.name}
                  </h3>
                  <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{product.category}</span>
                </div>

                <div className="ref-card-foot">
                  <div className="ref-card-bottom-row">
                    <span className="swatch-label">{product.swatches[0].name}</span>
                    <span className="ref-price">{formatINR(product.price)}</span>
                  </div>
                  <button
                    type="button"
                    className="ref-add-cart-btn"
                    onClick={() => {
                      onMoveToCart(product, product.swatches[0]);
                      onRemove(product.id);
                    }}
                  >
                    <ShoppingCart size={15} />
                    <span>Move to Cart</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
