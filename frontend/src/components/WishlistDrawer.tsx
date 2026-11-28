import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, ShoppingCart, Trash2, X } from 'lucide-react';
import { PRODUCTS, type Product, type Swatch } from '../data/products';
import { formatINR } from '../utils/currency';
import { ProductIllustration } from './ProductIllustration';

interface Props {
  isOpen: boolean;
  wishlistIds: string[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onMoveToCart: (product: Product, swatch: Swatch) => void;
  onQuickView: (product: Product, swatch: Swatch) => void;
}

export const WishlistDrawer: React.FC<Props> = ({
  isOpen,
  wishlistIds,
  onClose,
  onRemove,
  onMoveToCart,
  onQuickView,
}) => {
  const savedProducts = PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="drawer-overlay"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Saved items"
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
                <Heart size={18} color="#EF4444" fill="#EF4444" />
                <span>Saved Items ({savedProducts.length})</span>
              </div>
              <button
                type="button"
                className="modal-close"
                style={{ position: 'static' }}
                onClick={onClose}
                aria-label="Close saved items"
              >
                <X size={16} />
              </button>
            </div>

            <div className="drawer-body">
              {savedProducts.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '56px 16px', color: 'var(--ink-muted)' }}>
                  <Heart size={36} style={{ opacity: 0.35, marginBottom: 12 }} />
                  <p style={{ margin: 0, fontWeight: 600, color: 'var(--ink)' }}>
                    No saved items yet
                  </p>
                  <p style={{ margin: '6px 0 0', fontSize: 13 }}>
                    Tap the heart on any accessory to bookmark it here.
                  </p>
                </div>
              ) : (
                savedProducts.map((product) => (
                  <div key={product.id} className="cart-item">
                    <div
                      className="cart-thumb"
                      style={{ cursor: 'pointer' }}
                      onClick={() => {
                        onQuickView(product, product.swatches[0]);
                        onClose();
                      }}
                    >
                      <ProductIllustration
                        type={product.visualType}
                        accentHex={product.swatches[0].hex}
                        size="sm"
                      />
                    </div>

                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{product.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginBottom: 8 }}>
                        {product.category} · <span className="ref-price" style={{ fontSize: 13 }}>{formatINR(product.price)}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <button
                          type="button"
                          className="btn-solid"
                          style={{ height: 30, padding: '0 12px', fontSize: 12 }}
                          onClick={() => {
                            onMoveToCart(product, product.swatches[0]);
                            onRemove(product.id);
                          }}
                        >
                          <ShoppingCart size={13} />
                          <span>Move to Cart</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemove(product.id)}
                          aria-label={`Remove ${product.name}`}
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
                  </div>
                ))
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
