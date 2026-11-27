import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Cpu, ShoppingCart, X } from 'lucide-react';
import { PRODUCTS, type DeviceFilter, type Product, type Swatch } from '../data/products';
import { ProductIllustration } from './ProductIllustration';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, swatch: Swatch, device: string) => void;
  onApplyDeviceFilter: (device: DeviceFilter) => void;
}

const BRAND_MODELS: {
  brand: string;
  models: { label: string; filter: Exclude<DeviceFilter, 'All Devices'> }[];
}[] = [
  {
    brand: 'Apple',
    models: [
      { label: 'iPhone 16 Pro Max / 16 Pro', filter: 'iPhone 16 / 15' },
      { label: 'iPhone 16 / 15 Series', filter: 'iPhone 16 / 15' },
    ],
  },
  {
    brand: 'Samsung',
    models: [
      { label: 'Galaxy S25 Ultra / S25', filter: 'Galaxy S25 / S24' },
      { label: 'Galaxy S24 Series', filter: 'Galaxy S25 / S24' },
    ],
  },
  {
    brand: 'Google',
    models: [
      { label: 'Pixel 9 Pro / 9 Pro XL', filter: 'Pixel 9' },
      { label: 'Pixel 9', filter: 'Pixel 9' },
    ],
  },
  {
    brand: 'Universal USB-C',
    models: [
      { label: 'MacBook / iPad / USB-C Laptops', filter: 'USB-C Universal' },
    ],
  },
];

export const CompatibilityModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onAddToCart,
  onApplyDeviceFilter,
}) => {
  const [brandIdx, setBrandIdx] = useState(0);
  const [modelIdx, setModelIdx] = useState(0);

  const selectedBrand = BRAND_MODELS[brandIdx];
  const selectedModel = selectedBrand.models[modelIdx] ?? selectedBrand.models[0];
  const compatible = PRODUCTS.filter((p) => p.devices.includes(selectedModel.filter));

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="overlay"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Device Compatibility Engine"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <motion.div
            className="legal-modal"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2 }}
          >
            <div className="legal-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Cpu size={20} color="#A78BFA" />
                <div>
                  <h2 style={{ margin: 0, fontSize: 20 }}>Device Fit Finder</h2>
                  <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                    Pick your phone or laptop to see verified accessories
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="modal-close"
                style={{ position: 'static' }}
                onClick={onClose}
                aria-label="Close fit finder"
              >
                <X size={16} />
              </button>
            </div>

            <div className="legal-tabs">
              {BRAND_MODELS.map((b, i) => (
                <button
                  key={b.brand}
                  type="button"
                  className={`mini-tab ${i === brandIdx ? 'active' : ''}`}
                  onClick={() => {
                    setBrandIdx(i);
                    setModelIdx(0);
                  }}
                >
                  {b.brand}
                </button>
              ))}
            </div>

            <div className="legal-body">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {selectedBrand.models.map((m, i) => (
                  <button
                    key={m.label}
                    type="button"
                    className={`mini-tab ${i === modelIdx ? 'active' : ''}`}
                    onClick={() => setModelIdx(i)}
                  >
                    {i === modelIdx && <Check size={12} style={{ marginRight: 4 }} />}
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="compat-list">
                {compatible.map((prod) => (
                  <div key={prod.id} className="compat-item">
                    <div className="recent-thumb">
                      <ProductIllustration
                        type={prod.visualType}
                        accentHex={prod.swatches[0].hex}
                        size="sm"
                      />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong style={{ fontSize: 13, display: 'block' }}>{prod.name}</strong>
                      <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                        {prod.category} · <span className="ref-price">${prod.price}</span>
                      </span>
                    </div>
                    <button
                      type="button"
                      className="ref-add-cart-btn"
                      style={{ width: 'auto', padding: '0 12px', height: 32, fontSize: 12 }}
                      onClick={() => onAddToCart(prod, prod.swatches[0], selectedModel.filter)}
                    >
                      <ShoppingCart size={13} />
                      <span>Add</span>
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="ref-cta-btn"
                onClick={() => {
                  onApplyDeviceFilter(selectedModel.filter);
                  onClose();
                  document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Filter Store to {selectedModel.filter} ({compatible.length} items)
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
