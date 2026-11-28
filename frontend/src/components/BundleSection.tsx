import React from 'react';
import { Check, PackagePlus } from 'lucide-react';
import { PRODUCTS, type Product, type Swatch } from '../data/products';
import { ProductIllustration } from './ProductIllustration';

interface Props {
  onAddBundle: (items: { product: Product; swatch: Swatch }[]) => void;
}

const BUNDLE_ITEMS = [
  { product: PRODUCTS[0], swatch: PRODUCTS[0].swatches[0] }, // MagLock 600D Aramid Case ($48)
  { product: PRODUCTS[1], swatch: PRODUCTS[1].swatches[0] }, // 65W GaN Pocket Brick ($44)
  { product: PRODUCTS[3], swatch: PRODUCTS[3].swatches[0] }, // 240W Braided Cable ($22)
];

export const BundleSection: React.FC<Props> = ({ onAddBundle }) => {
  const regularTotal = BUNDLE_ITEMS.reduce((sum, i) => sum + i.product.price, 0);
  const bundlePrice = regularTotal - 18;

  return (
    <section className="bundle-section container" aria-label="Daily Carry Kit">
      <div className="bundle-card">
        <div className="bundle-copy">
          <div className="section-kicker">Daily Carry Kit · Save $18</div>
          <h2 className="bundle-title">The Three-Piece Upgrade</h2>
          <p className="bundle-desc">
            Pair the 0.9mm MagLock Aramid Case with our 65W GaN Dual-Port Brick and 2m 240W braided cable. Everything you need for your desk and travel bag.
          </p>

          <ul className="bundle-list">
            {BUNDLE_ITEMS.map(({ product, swatch }) => (
              <li key={product.id}>
                <Check size={15} color="#15803D" />
                <span>
                  <strong>{product.name}</strong> ({swatch.name}) — ${product.price}
                </span>
              </li>
            ))}
          </ul>

          <div className="bundle-cta-row">
            <button
              type="button"
              className="btn-solid btn-solid--accent"
              onClick={() => onAddBundle(BUNDLE_ITEMS)}
            >
              <PackagePlus size={16} />
              <span>Add Kit to Bag — ${bundlePrice}</span>
            </button>
            <span className="bundle-compare">
              Regularly <s>${regularTotal}</s>
            </span>
          </div>
        </div>

        <div className="bundle-visuals">
          {BUNDLE_ITEMS.map(({ product, swatch }) => (
            <div key={product.id} className="bundle-thumb">
              <ProductIllustration type={product.visualType} accentHex={swatch.hex} size="md" />
              <span>{product.category}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
