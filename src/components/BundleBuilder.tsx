import React, { useState } from 'react';
import { Check, PackagePlus } from 'lucide-react';
import { PRODUCTS, type Product, type Swatch } from '../data/products';
import { formatINR } from '../utils/currency';
import { ProductIllustration } from './ProductIllustration';

interface Props {
  onAddKit: (items: { product: Product; swatch: Swatch }[]) => void;
}

const CASE_OPTIONS = PRODUCTS.filter((p) => p.category === 'Cases');
const POWER_OPTIONS = PRODUCTS.filter(
  (p) => p.category === 'Chargers' || p.category === 'Power Banks'
);
const LINK_OPTIONS = PRODUCTS.filter(
  (p) => p.category === 'Cables' || p.category === 'Mounts & Stands'
);

export const BundleBuilder: React.FC<Props> = ({ onAddKit }) => {
  const [selectedCase, setSelectedCase] = useState<Product>(CASE_OPTIONS[0]);
  const [selectedPower, setSelectedPower] = useState<Product>(POWER_OPTIONS[0]);
  const [selectedLink, setSelectedLink] = useState<Product>(LINK_OPTIONS[0]);

  const regularTotal =
    selectedCase.price + selectedPower.price + selectedLink.price;
  const kitPrice = Math.round(regularTotal * 0.85);
  const savings = regularTotal - kitPrice;

  const steps = [
    { step: '01 · Case', options: CASE_OPTIONS, value: selectedCase, onChange: setSelectedCase },
    { step: '02 · Power', options: POWER_OPTIONS, value: selectedPower, onChange: setSelectedPower },
    { step: '03 · Cable or Mount', options: LINK_OPTIONS, value: selectedLink, onChange: setSelectedLink },
  ];

  return (
    <section className="container kit-section" aria-label="Build Your Carry Kit">
      <div className="kit-card">
        <div className="kit-header">
          <div>
            <span className="kit-kicker">BUILD YOUR CARRY KIT · SAVE 15%</span>
            <h2>Pick 3 Essentials, Pay Less</h2>
            <p>
              Pair any case, charger or power bank, and cable or mount. The 15% kit discount applies automatically.
            </p>
          </div>

          <div className="kit-summary-box">
            <div className="kit-price-line">
              <span className="ref-compare">{formatINR(regularTotal)}</span>
              <span className="ref-price" style={{ fontSize: 24 }}>
                {formatINR(kitPrice)}
              </span>
            </div>
            <span style={{ fontSize: 12, color: '#22C55E', fontWeight: 600 }}>
              You save {formatINR(savings)}
            </span>
            <button
              type="button"
              className="ref-cta-btn"
              style={{ marginTop: 8, width: '100%' }}
              onClick={() =>
                onAddKit([
                  { product: selectedCase, swatch: selectedCase.swatches[0] },
                  { product: selectedPower, swatch: selectedPower.swatches[0] },
                  { product: selectedLink, swatch: selectedLink.swatches[0] },
                ])
              }
            >
              <PackagePlus size={15} />
              <span>Add 3-Piece Kit</span>
            </button>
          </div>
        </div>

        <div className="kit-steps-grid">
          {steps.map((group) => (
            <div key={group.step} className="kit-step-col">
              <div className="kit-step-label">{group.step}</div>
              <div className="kit-options-list">
                {group.options.map((item) => {
                  const isSelected = group.value.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`kit-option-btn ${isSelected ? 'selected' : ''}`}
                      onClick={() => group.onChange(item)}
                    >
                      <div className="kit-option-thumb">
                        <ProductIllustration
                          type={item.visualType}
                          accentHex={item.swatches[0].hex}
                          size="sm"
                        />
                      </div>
                      <div className="kit-option-meta">
                        <strong>{item.name}</strong>
                        <span className="ref-price" style={{ fontSize: 12 }}>
                          {formatINR(item.price)}
                        </span>
                      </div>
                      {isSelected && (
                        <span className="kit-check">
                          <Check size={13} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
