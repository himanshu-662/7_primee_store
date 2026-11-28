import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { Product, Swatch } from '../data/products';
import { ProductCard } from './ProductCard';
import { Dropdown } from './Dropdown';

interface Props {
  title: string;
  subtitle: string;
  products: Product[];
  wishlist: string[];
  compareIds: string[];
  onBack: () => void;
  onToggleWishlist: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onOpenProduct: (product: Product, swatch: Swatch) => void;
  onAddToCart: (product: Product, swatch: Swatch) => void;
}

export const CollectionPage: React.FC<Props> = ({
  title,
  subtitle,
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
  }, [title]);

  const sorted =
    sort === 'price-asc'
      ? [...products].sort((a, b) => a.price - b.price)
      : sort === 'price-desc'
      ? [...products].sort((a, b) => b.price - a.price)
      : sort === 'rating'
      ? [...products].sort((a, b) => b.rating - a.rating)
      : products;

  return (
    <div className="container pdp-page">
      <button type="button" className="pdp-back-btn" onClick={onBack}>
        <ArrowLeft size={16} />
        <span>Back to Storefront</span>
      </button>

      <div className="ref-hero-banner" style={{ minHeight: 170, marginBottom: 26, gridTemplateColumns: '1fr' }}>
        <div>
          <span className="kit-kicker">COLLECTION · {sorted.length} ITEMS</span>
          <h1 style={{ margin: '4px 0 8px', fontSize: 32 }}>{title}</h1>
          <p style={{ margin: 0, fontSize: 15, color: 'var(--ink-muted)' }}>{subtitle}</p>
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
          ariaLabel="Sort collection"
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
