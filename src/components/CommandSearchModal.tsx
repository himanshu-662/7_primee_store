import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Clock, Search, TrendingUp, X } from 'lucide-react';
import { PRODUCTS, type Product, type Swatch } from '../data/products';
import { formatINR } from '../utils/currency';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product, swatch: Swatch) => void;
}

const POPULAR_TERMS = ['65W GaN', 'MagLock', 'Qi2', '240W Cable', 'Earbuds', 'Car Mount'];

function fuzzyMatch(text: string, query: string): boolean {
  const hay = text.toLowerCase();
  const needle = query.toLowerCase().trim();
  if (!needle) return true;
  if (hay.includes(needle)) return true;

  // Subsequence tolerance for minor typos (e.g. "chrgr" -> "charger")
  let i = 0;
  for (const ch of hay) {
    if (ch === needle[i]) i++;
    if (i === needle.length) return true;
  }
  return false;
}

export const CommandSearchModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSelectProduct,
}) => {
  const [query, setQuery] = useState('');
  const [recentTerms, setRecentTerms] = useLocalStorage<string[]>('7primee_search_history', []);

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
    const q = query.trim();
    if (!q) return PRODUCTS.slice(0, 6);
    return PRODUCTS.filter(
      (p) =>
        fuzzyMatch(p.name, q) ||
        fuzzyMatch(p.category, q) ||
        fuzzyMatch(p.brand, q) ||
        fuzzyMatch(p.tagline, q) ||
        fuzzyMatch(p.sku, q)
    ).slice(0, 8);
  }, [query]);

  const handleSelect = (p: Product) => {
    const term = query.trim();
    if (term) {
      setRecentTerms((prev) => [term, ...prev.filter((t) => t !== term)].slice(0, 5));
    }
    onSelectProduct(p, p.swatches[0]);
    onClose();
  };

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
                placeholder="Search by product, brand, category, or SKU (typo-tolerant)..."
                aria-label="Command search"
              />
              <button type="button" className="cmd-close" onClick={onClose} aria-label="Close">
                <X size={15} />
              </button>
            </div>

            {!query.trim() && (
              <div className="cmd-chips-bar">
                {recentTerms.length > 0 && (
                  <div className="cmd-chip-group">
                    <span className="cmd-chip-label">
                      <Clock size={11} /> Recent
                    </span>
                    {recentTerms.map((term) => (
                      <button
                        key={term}
                        type="button"
                        className="cmd-chip"
                        onClick={() => setQuery(term)}
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                )}
                <div className="cmd-chip-group">
                  <span className="cmd-chip-label">
                    <TrendingUp size={11} /> Popular
                  </span>
                  {POPULAR_TERMS.map((term) => (
                    <button
                      key={term}
                      type="button"
                      className="cmd-chip"
                      onClick={() => setQuery(term)}
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="cmd-results">
              {matches.length === 0 ? (
                <div className="cmd-empty">
                  No exact matches — try searching &ldquo;GaN&rdquo;, &ldquo;Aramid&rdquo;, or &ldquo;Qi2&rdquo;.
                </div>
              ) : (
                matches.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="cmd-item"
                    onClick={() => handleSelect(p)}
                  >
                    <div>
                      <strong>{p.name}</strong>
                      <span>
                        {p.brand} · {p.category} · {p.tagline}
                      </span>
                    </div>
                    <div className="cmd-item-right">
                      <span className="ref-price">{formatINR(p.price)}</span>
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
