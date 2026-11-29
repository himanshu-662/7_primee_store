import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  CATEGORIES,
  DEVICE_FILTERS,
  type Category,
  type DeviceFilter,
  type Product,
  type Swatch,
} from '../data/products';
import { ProductCard } from './ProductCard';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'discount';

interface Props {
  query: string;
  category: Category;
  products: Product[];
  wishlist: string[];
  compareIds: string[];
  onBack: () => void;
  onQueryChange: (q: string) => void;
  onCategoryChange: (cat: Category) => void;
  onToggleWishlist: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onOpenProduct: (product: Product, swatch: Swatch) => void;
  onAddToCart: (product: Product, swatch: Swatch) => void;
}

const POPULAR_SEARCHES = ['65W GaN', 'Aramid', 'Qi2', '240W Cable', 'Earbuds', 'Car Mount'];

export const SearchPage: React.FC<Props> = ({
  query,
  category,
  products,
  wishlist,
  compareIds,
  onBack,
  onQueryChange,
  onCategoryChange,
  onToggleWishlist,
  onToggleCompare,
  onOpenProduct,
  onAddToCart,
}) => {
  const [device, setDevice] = useState<DeviceFilter>('All Devices');
  const [maxPrice, setMaxPrice] = useState<string>('All Prices');
  const [sort, setSort] = useState<SortOption>('featured');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [query, category]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const priceCap =
      maxPrice === 'Under ₹1,000'
        ? 999
        : maxPrice === 'Under ₹2,000'
        ? 1999
        : maxPrice === 'Under ₹3,000'
        ? 2999
        : Infinity;

    const filtered = products.filter((p) => {
      const matchesCat = category === 'All' || p.category === category;
      const matchesDev = device === 'All Devices' || p.devices.includes(device);
      const matchesPrice = p.price <= priceCap;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.devices.some((d) => d.toLowerCase().includes(q));
      return matchesCat && matchesDev && matchesPrice && matchesQuery;
    });

    if (sort === 'price-asc') return [...filtered].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') return [...filtered].sort((a, b) => b.price - a.price);
    if (sort === 'rating') return [...filtered].sort((a, b) => b.rating - a.rating);
    if (sort === 'discount') {
      return [...filtered].sort((a, b) => {
        const da = a.compareAtPrice ? (a.compareAtPrice - a.price) / a.compareAtPrice : 0;
        const db = b.compareAtPrice ? (b.compareAtPrice - b.price) / b.compareAtPrice : 0;
        return db - da;
      });
    }
    return filtered;
  }, [products, query, category, device, maxPrice, sort]);

  return (
    <div className="container pdp-page">
      <button type="button" className="pdp-back-btn" onClick={onBack}>
        <ArrowLeft size={16} />
        <span>Back to Storefront</span>
      </button>

      <div className="page-shell-card" style={{ padding: 20, marginBottom: 20 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Search size={18} color="#A78BFA" />
              <h1 style={{ margin: 0, fontSize: 22 }}>
                {query.trim() ? `Results for "${query.trim()}"` : 'Search Accessories'}
              </h1>
            </div>
            <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
              {results.length} {results.length === 1 ? 'item' : 'items'} found
              {category !== 'All' ? ` in ${category}` : ''}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <select
              className="dark-input"
              style={{ width: 'auto', minHeight: 36 }}
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              aria-label="Sort search results"
            >
              <option value="featured">Sort: Relevance</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="discount">Biggest Discounts</option>
            </select>

            <button
              type="button"
              className={`btn-glass ${showFilters ? 'active' : ''}`}
              style={{ height: 36, fontSize: 12 }}
              onClick={() => setShowFilters((s) => !s)}
            >
              <SlidersHorizontal size={13} />
              <span>Filters</span>
            </button>

            {(query || category !== 'All' || device !== 'All Devices' || maxPrice !== 'All Prices') && (
              <button
                type="button"
                className="btn-glass"
                style={{ height: 36, fontSize: 12 }}
                onClick={() => {
                  onQueryChange('');
                  onCategoryChange('All');
                  setDevice('All Devices');
                  setMaxPrice('All Prices');
                }}
              >
                <X size={13} />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {showFilters && (
          <div
            style={{
              marginTop: 16,
              paddingTop: 16,
              borderTop: '1px solid var(--border)',
              display: 'grid',
              gap: 12,
            }}
          >
            <div className="field-label">
              Category
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`mini-tab ${category === c ? 'active' : ''}`}
                    onClick={() => onCategoryChange(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="field-label">
              Device
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {DEVICE_FILTERS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    className={`mini-tab ${device === d ? 'active' : ''}`}
                    onClick={() => setDevice(d)}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="field-label">
              Price
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {['All Prices', 'Under ₹1,000', 'Under ₹2,000', 'Under ₹3,000'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`mini-tab ${maxPrice === p ? 'active' : ''}`}
                    onClick={() => setMaxPrice(p)}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {results.length === 0 ? (
        <div className="ref-empty">
          <h3>No matching accessories found</h3>
          <p>Try another keyword or pick one of these popular searches:</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 14 }}>
            {POPULAR_SEARCHES.map((term) => (
              <button
                key={term}
                type="button"
                className="btn-glass"
                onClick={() => {
                  onCategoryChange('All');
                  onQueryChange(term);
                }}
              >
                {term}
              </button>
            ))}
          </div>
          <button type="button" className="ref-cta-btn" onClick={onBack}>
            Back to Storefront
          </button>
        </div>
      ) : (
        <div className="ref-product-grid">
          {results.map((product, index) => (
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
      )}
    </div>
  );
};
