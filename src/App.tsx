import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Flame,
  Heart,
  Search,
  ShoppingCart,
  User,
  X,
  Zap,
} from 'lucide-react';
import {
  CATEGORIES,
  DEVICE_FILTERS,
  PRODUCTS,
  type Category,
  type DeviceFilter,
  type Product,
  type Swatch,
} from './data/products';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { CartDrawer, type CartItem } from './components/CartDrawer';
import { BentoHero } from './components/BentoHero';
import { Dropdown } from './components/Dropdown';
import { AnimatedTestimonials } from './components/AnimatedTestimonials';
import { CommandSearchModal } from './components/CommandSearchModal';
import { LegalModal, type LegalPageId } from './components/LegalModal';
import { NewLaunchSlider } from './components/NewLaunchSlider';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
];

export function App() {
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [category, setCategory] = useState<Category>('All');
  const [device, setDevice] = useState<DeviceFilter>('All Devices');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortOption>('featured');
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCmdOpen, setIsCmdOpen] = useState(false);
  const [legalPage, setLegalPage] = useState<LegalPageId | null>(null);
  const [modalTarget, setModalTarget] = useState<{ product: Product; swatch: Swatch } | null>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCmdOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);
  const [toast, setToast] = useState<string | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  const bestDeals = useMemo(() => {
    // Prioritize items with compareAtPrice or top sellers for the 4-card Best Deals row
    const deals = PRODUCTS.filter((p) => p.compareAtPrice || p.badge);
    return deals.slice(0, 4);
  }, []);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      const matchesCat = category === 'All' || p.category === category;
      const matchesDevice = device === 'All Devices' || p.devices.includes(device);
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      return matchesCat && matchesDevice && matchesSearch;
    });

    if (sort === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sort === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [category, device, search, sort]);

  const handleToggleWishlist = (id: string) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddToCart = (
    product: Product,
    swatch: Swatch,
    selectedDevice: string = product.devices[0],
    qty = 1
  ) => {
    const key = `${product.id}__${swatch.name}__${selectedDevice}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i));
      }
      return [...prev, { key, product, swatch, device: selectedDevice, qty }];
    });
    showToast(`Added ${product.name} to cart`);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  };

  const totalCartQty = cart.reduce((sum, i) => sum + i.qty, 0);

  return (
    <div className="app-shell">
      {showAnnouncement && (
        <div className="ref-announcement">
          <div className="ref-announcement-inner">
            <span>
              <Zap size={13} fill="#FACC15" color="#FACC15" style={{ verticalAlign: '-2px' }} />{' '}
              Free Shipping on orders above $50 &nbsp;|&nbsp; 7-Day Easy Returns &nbsp;|&nbsp; Code{' '}
              <strong>PRIME10</strong> for 10% Off
            </span>
          </div>
          <button
            type="button"
            className="ref-announcement-close"
            onClick={() => setShowAnnouncement(false)}
            aria-label="Dismiss announcement"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <header className="ref-header">
        <div className="container ref-header-inner">
          <a href="#top" className="brand">
            <span className="brand-mark">7p</span>
            <span>7 primee</span>
          </a>

          <nav className="ref-nav" aria-label="Primary navigation">
            <a
              href="#top"
              className="ref-nav-link active"
              onClick={() => setCategory('All')}
            >
              Home
            </a>

            <Dropdown
              prefix="Categories"
              value={category}
              options={CATEGORIES.map((c) => ({ value: c, label: c }))}
              onChange={(cat) => {
                setCategory(cat);
                document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
              ariaLabel="Select category"
            />

            <a href="#best-deals" className="ref-nav-link">
              Deals
            </a>
            <a href="#about" className="ref-nav-link">
              About
            </a>
            <a href="#footer" className="ref-nav-link">
              Contact
            </a>
          </nav>

          <div className="ref-search-wrap">
            <Search size={15} />
            <input
              type="search"
              className="ref-search-input"
              placeholder="Search for mobile accessories..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (e.target.value.trim()) {
                  document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              aria-label="Search for mobile accessories"
            />
            <button
              type="button"
              className="cmd-kbd"
              onClick={() => setIsCmdOpen(true)}
              title="Open Quick Search (Ctrl+K)"
            >
              Ctrl K
            </button>
          </div>

          <div className="ref-header-icons">
            <button
              type="button"
              className="ref-icon-only"
              onClick={() => showToast('Account sign-in is demo-only in this preview')}
              aria-label="Account"
            >
              <User size={18} />
            </button>

            <button
              type="button"
              className="ref-icon-only"
              onClick={() =>
                showToast(
                  wishlist.length
                    ? `${wishlist.length} item(s) saved in your wishlist`
                    : 'Tap the heart on any item to save it'
                )
              }
              aria-label="Wishlist"
            >
              <Heart size={18} />
              {wishlist.length > 0 && <span className="ref-icon-badge">{wishlist.length}</span>}
            </button>

            <button
              type="button"
              className="ref-icon-only"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open cart"
            >
              <ShoppingCart size={18} />
              {totalCartQty > 0 && <span className="ref-icon-badge">{totalCartQty}</span>}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        <BentoHero
          activeCategory={category}
          onSelectCategory={setCategory}
          onQuickView={(p, sw) => setModalTarget({ product: p, swatch: sw })}
        />

        {/* Best Deals + MagLock Essentials Split (matching reference bottom grid) */}
        <section id="best-deals" className="container ref-deals-section">
          <div className="ref-deals-header">
            <div>
              <div className="ref-deals-title-row">
                <Flame size={22} fill="#FF5A2C" color="#FF5A2C" />
                <h2>Best Deals</h2>
              </div>
              <p>Grab the top-rated gear before stock runs out.</p>
            </div>

            <a
              href="#catalog"
              className="ref-view-all"
              onClick={() => setCategory('All')}
            >
              <span>View All Deals</span>
              <ArrowRight size={15} />
            </a>
          </div>

          <div className="ref-deals-layout">
            <div className="ref-deals-grid">
              {bestDeals.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={index}
                  isWishlisted={wishlist.includes(product.id)}
                  onToggleWishlist={handleToggleWishlist}
                  onQuickView={(p, sw) => setModalTarget({ product: p, swatch: sw })}
                  onAddToCart={(p, sw) => handleAddToCart(p, sw)}
                />
              ))}
            </div>

            <NewLaunchSlider
              onExploreCategory={setCategory}
              onQuickView={(p, sw) => setModalTarget({ product: p, swatch: sw })}
            />
          </div>
        </section>

        {/* Full Filterable Catalog */}
        <section id="catalog" className="container ref-catalog-section">
          <div className="ref-catalog-toolbar">
            <div>
              <h2 style={{ margin: '0 0 4px', fontSize: 24 }}>All Accessories</h2>
              <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                Showing {filteredProducts.length} items
              </span>
            </div>

            <div className="ref-toolbar-controls">
              <Dropdown
                prefix="Device"
                value={device}
                options={DEVICE_FILTERS.map((d) => ({ value: d, label: d }))}
                onChange={setDevice}
                ariaLabel="Filter by device"
              />
              <Dropdown
                prefix="Sort"
                value={sort}
                options={SORT_OPTIONS}
                onChange={setSort}
                ariaLabel="Sort products"
              />
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="ref-empty">
              <h3>No matching accessories</h3>
              <p>Try clearing your search or switching back to All Devices.</p>
              <button
                type="button"
                className="ref-cta-btn"
                onClick={() => {
                  setCategory('All');
                  setDevice('All Devices');
                  setSearch('');
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <motion.div layout className="ref-product-grid">
              <AnimatePresence mode="popLayout">
                {filteredProducts.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={index}
                    isWishlisted={wishlist.includes(product.id)}
                    onToggleWishlist={handleToggleWishlist}
                    onQuickView={(p, sw) => setModalTarget({ product: p, swatch: sw })}
                    onAddToCart={(p, sw) => handleAddToCart(p, sw)}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </section>

        <AnimatedTestimonials
          onQuickView={(p, sw) => setModalTarget({ product: p, swatch: sw })}
        />
      </main>

      <footer id="footer" className="ref-footer">
        <div className="container">
          <div className="ref-footer-grid" id="about">
            <div>
              <div className="brand" style={{ marginBottom: 10 }}>
                <span className="brand-mark">7p</span>
                <span>7 primee</span>
              </div>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-muted)', maxWidth: 340 }}>
                Small-batch mobile accessories: aramid cases, GaN bricks, and cables built for daily carry.
              </p>
              {subscribed ? (
                <p style={{ marginTop: 14, fontSize: 13, fontWeight: 600, color: '#22C55E' }}>
                  You are on the list. Watch your inbox for restock alerts.
                </p>
              ) : (
                <form
                  className="ref-newsletter-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSubscribed(true);
                  }}
                >
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Email for restock drops"
                    aria-label="Email for restock drops"
                  />
                  <button type="submit" className="ref-cta-btn" style={{ height: 42 }}>
                    Join
                  </button>
                </form>
              )}
            </div>

            <div>
              <h4>Shop</h4>
              <div className="ref-footer-links">
                {CATEGORIES.slice(1).map((c) => (
                  <a key={c} href="#catalog" onClick={() => setCategory(c)}>
                    {c}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h4>Devices</h4>
              <div className="ref-footer-links">
                {DEVICE_FILTERS.slice(1).map((d) => (
                  <a key={d} href="#catalog" onClick={() => setDevice(d)}>
                    {d}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h4>Legal &amp; Support</h4>
              <div className="ref-footer-links">
                <button type="button" className="footer-link-btn" onClick={() => setLegalPage('privacy')}>
                  Privacy Policy
                </button>
                <button type="button" className="footer-link-btn" onClick={() => setLegalPage('terms')}>
                  Terms of Service
                </button>
                <button type="button" className="footer-link-btn" onClick={() => setLegalPage('returns')}>
                  Return &amp; Refund Policy
                </button>
                <button type="button" className="footer-link-btn" onClick={() => setLegalPage('shipping')}>
                  Shipping Policy
                </button>
                <button type="button" className="footer-link-btn" onClick={() => setLegalPage('warranty')}>
                  2-Year Warranty
                </button>
                <button type="button" className="footer-link-btn" onClick={() => setLegalPage('cookies')}>
                  Cookie Policy
                </button>
                <span style={{ marginTop: 4 }}>support@7primee.store</span>
              </div>
            </div>
          </div>

          <div className="ref-footer-bottom">
            <span>© {new Date().getFullYear()} 7 primee. All rights reserved.</span>
            <span>Code PRIME10 · 10% Off</span>
          </div>
        </div>
      </footer>

      <LegalModal
        activePage={legalPage}
        onSelectPage={setLegalPage}
        onClose={() => setLegalPage(null)}
      />

      <AnimatePresence>
        {modalTarget && (
          <ProductModal
            product={modalTarget.product}
            initialSwatch={modalTarget.swatch}
            onClose={() => setModalTarget(null)}
            onAddToCart={(p, sw, dev, q) => handleAddToCart(p, sw, dev, q)}
          />
        )}
      </AnimatePresence>

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveItem}
        onClearCart={() => setCart([])}
      />

      <CommandSearchModal
        isOpen={isCmdOpen}
        onClose={() => setIsCmdOpen(false)}
        onSelectProduct={(p, sw) => setModalTarget({ product: p, swatch: sw })}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            className="toast"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
