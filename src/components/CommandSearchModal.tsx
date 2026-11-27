import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, X } from 'lucide-react';
import { PRODUCTS, type Product, type Swatch } from '../data/products';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product, swatch: Swatch) => void;
}

export const CommandSearchModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSelectProduct,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', onKey);
    }
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 6);
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [query]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="overlay"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Quick search"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
        >
          <motion.div
            className="cmd-modal"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <div className="cmd-input-row">
              <Search size={17} color="#9CA3AF" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a case, 65W GaN charger, Qi2 bank, or SKU..."
                aria-label="Command search"
              />
              <button type="button" className="cmd-close" onClick={onClose} aria-label="Close">
                <X size={15} />
              </button>
            </div>

            <div className="cmd-results">
              {matches.length === 0 ? (
                <div className="cmd-empty">No matching gear found.</div>
              ) : (
                matches.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="cmd-item"
                    onClick={() => {
                      onSelectProduct(p, p.swatches[0]);
                      onClose();
                    }}
                  >
                    <div>
                      <strong>{p.name}</strong>
                      <span>
                        {p.category} · {p.tagline}
                      </span>
                    </div>
                    <div className="cmd-item-right">
                      <span className="ref-price">${p.price}</span>
                      <ArrowRight size={14} color="#9CA3AF" />
                    </div>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
