import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { Category, Product, Swatch } from '../data/products';
import { ProductCard } from './ProductCard';
import { Dropdown } from './Dropdown';

interface Props {
  category: Category;
  products: Product[];
  wishlist: string[];
  compareIds: string[];
  onBack: () => void;
  onToggleWishlist: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onOpenProduct: (product: Product, swatch: Swatch) => void;
  onAddToCart: (product: Product, swatch: Swatch) => void;
}

const CATEGORY_COPY: Record<Category, string> = {
  All: 'Complete 7 primee catalog across cases, GaN power, cables, mounts, and audio.',
  Cases: '0.9mm 600D aramid and UV-stabilized clear cases with N52 magnet arrays.',
  Chargers: 'Compact GaN wall bricks with USB-C PD 3.0 and Samsung PPS fast charging.',
  'Power Banks': 'Qi2 magnetic snap-on packs and 100W laptop-grade power stations.',
  Cables: '240W PD 3.1 aramid-braided cables tested to 30,000 bends.',
  'Mounts & Stands': 'Zero-wobble steel vent mounts and weighted 420g desk docks.',
  'Screen Protectors': '9H sapphire-coated glass with dust-free pull-tab alignment trays.',
  Audio: 'Zero-latency wired USB-C earbuds with built-in 32-bit/384kHz DAC.',
};

export const CategoryPage: React.FC<Props> = ({
  category,
  products,
  wishlist,
  compareIds,
  onBack,
  onToggleWishlist,
  onToggleCompare,
  onOpenProduct,
  onAddToCart,
}) => {
  const [sort, setSort] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [category]);

  const list = products.filter((p) => category === 'All' || p.category === category);
  const sorted =
    sort === 'price-asc'
      ? [...list].sort((a, b) => a.price - b.price)
      : sort === 'price-desc'
      ? [...list].sort((a, b) => b.price - a.price)
      : sort === 'rating'
      ? [...list].sort((a, b) => b.rating - a.rating)
      : list;

  return (
    <div className="container pdp-page">
      <button type="button" className="pdp-back-btn" onClick={onBack}>
        <ArrowLeft size={16} />
        <span>Back to Storefront</span>
      </button>

      <div className="ref-hero-banner" style={{ minHeight: 180, marginBottom: 28, gridTemplateColumns: '1fr' }}>
        <div>
          <span className="kit-kicker">CATEGORY · {sorted.length} ITEMS</span>
          <h1 style={{ margin: '4px 0 8px', fontSize: 34 }}>{category}</h1>
          <p style={{ margin: 0, fontSize: 15, color: 'var(--ink-muted)', maxWidth: 620 }}>
            {CATEGORY_COPY[category]}
          </p>
        </div>
      </div>

      <div className="ref-catalog-toolbar">
        <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
          Showing {sorted.length} product(s)
        </span>
        <Dropdown
          prefix="Sort"
          value={sort}
          options={[
            { value: 'featured', label: 'Featured' },
            { value: 'price-asc', label: 'Price: Low to High' },
            { value: 'price-desc', label: 'Price: High to Low' },
            { value: 'rating', label: 'Top Rated' },
          ]}
          onChange={setSort}
          ariaLabel="Sort category products"
        />
      </div>

      <div className="ref-product-grid">
        {sorted.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            index={index}
            isWishlisted={wishlist.includes(product.id)}
            isCompared={compareIds.includes(product.id)}
            onToggleWishlist={onToggleWishlist}
            onToggleCompare={onToggleCompare}
            onQuickView={onOpenProduct}
            onAddToCart={onAddToCart}
          />
        ))}
      </div>
    </div>
  );
};
