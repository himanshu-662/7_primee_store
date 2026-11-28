import { useEffect, useMemo, useState } from 'react';
import { Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Flame,
  GitCompareArrows,
  Heart,
  Moon,
  Search,
  ShoppingCart,
  Sun,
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
import type { OrderRecord, ProductReview, RecentlyViewedEntry } from './types/store';
import { useLocalStorage } from './hooks/useLocalStorage';
import { api } from './api/client';
import { ProductCard } from './components/ProductCard';
import { type CartItem } from './components/CartDrawer';
import { BentoHero } from './components/BentoHero';
import { Dropdown } from './components/Dropdown';
import { AnimatedTestimonials } from './components/AnimatedTestimonials';
import { CommandSearchModal } from './components/CommandSearchModal';
import { type LegalPageId } from './components/LegalModal';
import { NewLaunchSlider } from './components/NewLaunchSlider';
import { RecentlyViewed } from './components/RecentlyViewed';
import { BundleBuilder } from './components/BundleBuilder';
import { MegaMenu } from './components/MegaMenu';
import { ProductDetailPage } from './components/ProductDetailPage';
import { type UserProfile } from './components/AccountModal';
import { AdminDashboard } from './components/AdminDashboard';
import { AIAssistantDrawer } from './components/AIAssistantDrawer';
import { AccountPage } from './components/AccountPage';
import { WishlistPage } from './components/WishlistPage';
import { LegalPage } from './components/LegalPage';
import { ComparePage } from './components/ComparePage';
import { CartPage } from './components/CartPage';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
];

export function App() {
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [category, setCategory] = useState<Category>(() => {
    const param = new URLSearchParams(window.location.search).get('category');
    return CATEGORIES.includes(param as Category) ? (param as Category) : 'All';
  });
  const [device, setDevice] = useState<DeviceFilter>(() => {
    const param = new URLSearchParams(window.location.search).get('device');
    return DEVICE_FILTERS.includes(param as DeviceFilter) ? (param as DeviceFilter) : 'All Devices';
  });
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortOption>('featured');

  const [catalogProducts, setCatalogProducts] = useState<Product[]>(PRODUCTS);
  const [wishlist, setWishlist] = useLocalStorage<string[]>('7primee_wishlist', []);
  const [cart, setCart] = useLocalStorage<CartItem[]>('7primee_cart', []);
  const [orders, setOrders] = useLocalStorage<OrderRecord[]>('7primee_orders', []);
  const [reviews, setReviews] = useLocalStorage<ProductReview[]>('7primee_reviews', []);
  const [recentIds, setRecentIds] = useLocalStorage<string[]>('7primee_recent', []);
  const [user, setUser] = useLocalStorage<UserProfile | null>('7primee_user', null);
  const [theme, setTheme] = useLocalStorage<'dark' | 'light'>('7primee_theme', 'dark');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const navigate = useNavigate();

  // Hydrate catalog, reviews, and orders from backend API when available
  useEffect(() => {
    void api.getProducts().then((remote) => {
      if (remote && remote.length > 0) setCatalogProducts(remote);
    });
    void api.getReviews().then((remote) => {
      if (remote && remote.length > 0) setReviews(remote);
    });
    void api.getOrders().then((remote) => {
      if (remote && remote.length > 0) setOrders(remote);
    });
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const [isCmdOpen, setIsCmdOpen] = useState(false);

  const [toast, setToast] = useState<string | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  // Sync URL query params for shareable filters
  useEffect(() => {
    if (window.location.pathname !== '/') return;
    const params = new URLSearchParams();
    if (category !== 'All') params.set('category', category);
    if (device !== 'All Devices') params.set('device', device);
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, '', nextUrl);
  }, [category, device]);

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

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  const openQuickView = (product: Product) => {
    setRecentIds((prev) => [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 4));
    navigate(`/products/${product.id}`);
  };

  const recentEntries: RecentlyViewedEntry[] = useMemo(
    () =>
      recentIds
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p))
        .map((p) => ({ product: p, swatch: p.swatches[0] })),
    [recentIds]
  );

  const compareProducts = useMemo(
    () =>
      compareIds
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [compareIds]
  );

  const bestDeals = useMemo(() => {
    const deals = catalogProducts.filter((p) => p.compareAtPrice || p.badge);
    return deals.slice(0, 4);
  }, [catalogProducts]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = catalogProducts.filter((p) => {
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

  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 4) {
        showToast('You can compare up to 4 products at a time');
        return prev;
      }
      return [...prev, id];
    });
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

  const handleAddKit = (items: { product: Product; swatch: Swatch }[]) => {
    setCart((prev) => {
      const next = [...prev];
      for (const { product, swatch } of items) {
        const selectedDevice = product.devices[0];
        const key = `${product.id}__${swatch.name}__${selectedDevice}`;
        const existingIdx = next.findIndex((i) => i.key === key);
        if (existingIdx >= 0) {
          next[existingIdx] = { ...next[existingIdx], qty: next[existingIdx].qty + 1 };
        } else {
          next.push({ key, product, swatch, device: selectedDevice, qty: 1 });
        }
      }
      return next;
    });
    navigate('/cart');
    showToast('Added 3-piece Carry Kit to cart');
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

  const handleAddReview = async (review: Omit<ProductReview, 'id' | 'createdAt'>) => {
    const created = await api.createReview(review.productId, review);
    const newRev: ProductReview = created ?? {
      ...review,
      id: `rev-${Date.now()}`,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };
    setReviews((prev) => [newRev, ...prev]);
    showToast('Review posted');
  };

  const handleAdvanceOrderStatus = async (orderId: string) => {
    const updated = await api.advanceOrderStatus(orderId);
    const flow: OrderRecord['status'][] = ['Confirmed', 'Packed', 'Dispatched'];
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        if (updated) return updated;
        const nextIdx = Math.min(flow.length - 1, flow.indexOf(o.status) + 1);
        return { ...o, status: flow[nextIdx] };
      })
    );
  };

  const totalCartQty = cart.reduce((sum, i) => sum + i.qty, 0);

  const ProductRouteWrapper = () => {
    const { id } = useParams();
    const found = PRODUCTS.find((p) => p.id === id);
    if (!found) {
      return (
        <div className="container pdp-page">
          <div className="ref-empty">
            <h2>Product Not Found</h2>
            <p>The product ID &ldquo;{id}&rdquo; does not exist in our catalog.</p>
            <button type="button" className="ref-cta-btn" onClick={() => navigate('/')}>
              Return to Storefront
            </button>
          </div>
        </div>
      );
    }
    return (
      <ProductDetailPage
        product={found}
        reviews={reviews}
        wishlist={wishlist}
        compareIds={compareIds}
        onBack={() => navigate('/')}
        onAddToCart={handleAddToCart}
        onBuyNow={(p, sw, dev, q) => {
          handleAddToCart(p, sw, dev, q);
          navigate('/cart');
        }}
        onAddReview={handleAddReview}
        onToggleWishlist={handleToggleWishlist}
        onToggleCompare={handleToggleCompare}
        onOpenProduct={(p) => openQuickView(p)}
      />
    );
  };

  return (
    <div className="app-shell">
      {showAnnouncement && (
        <div className="ref-announcement">
          <div className="ref-announcement-inner">
            <span>
              <Zap size={13} fill="#FACC15" color="#FACC15" style={{ verticalAlign: '-2px' }} />{' '}
              Free Shipping on orders above ₹499 &nbsp;|&nbsp; 7-Day Easy Returns &nbsp;|&nbsp; Code{' '}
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
            <a href="#top" className="ref-nav-link active" onClick={() => setCategory('All')}>
              Home
            </a>

            <MegaMenu
              activeCategory={category}
              onSelectCategory={setCategory}
              onSelectDevice={setDevice}
            />

            <a href="#best-deals" className="ref-nav-link">
              Deals
            </a>
            <a href="#kit-builder" className="ref-nav-link">
              Kit Builder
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
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label="Toggle theme"
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <button
              type="button"
              className="ref-icon-only"
              onClick={() => navigate('/account')}
              aria-label="Your account and orders"
              title="Account & Orders"
            >
              <User size={18} />
              {orders.length > 0 && <span className="ref-icon-badge">{orders.length}</span>}
            </button>

            <button
              type="button"
              className="ref-icon-only"
              onClick={() => navigate('/wishlist')}
              aria-label="Saved items"
              title="Saved Items"
            >
              <Heart size={18} />
              {wishlist.length > 0 && <span className="ref-icon-badge">{wishlist.length}</span>}
            </button>

            <button
              type="button"
              className="ref-icon-only"
              onClick={() => navigate('/cart')}
              aria-label="Open cart"
              title="Shopping Bag"
            >
              <ShoppingCart size={18} />
              {totalCartQty > 0 && <span className="ref-icon-badge">{totalCartQty}</span>}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        <Routes>
          {PRODUCTS.map((p) => (
            <Route
              key={p.id}
              path={`/products/${p.id}`}
              element={<ProductRouteWrapper />}
            />
          ))}
          <Route
            path="/products/:id"
            element={<ProductRouteWrapper />}
          />
          <Route
            path="/account"
            element={
              <AccountPage
                user={user}
                orders={orders}
                onBack={() => navigate('/')}
                onLogin={async (profile) => {
                  const remoteUser = await api.login(profile.name, profile.email);
                  setUser(remoteUser ?? profile);
                }}
                onLogout={() => setUser(null)}
                onAddAddress={async (addr) => {
                  if (user?.email) {
                    const remoteUser = await api.addAddress(user.email, addr);
                    if (remoteUser) {
                      setUser(remoteUser);
                      return;
                    }
                  }
                  setUser((prev) =>
                    prev ? { ...prev, addresses: [...prev.addresses, addr] } : prev
                  );
                }}
              />
            }
          />
          <Route
            path="/wishlist"
            element={
              <WishlistPage
                wishlistIds={wishlist}
                onBack={() => navigate('/')}
                onRemove={handleToggleWishlist}
                onMoveToCart={(p, sw) => handleAddToCart(p, sw)}
                onOpenProduct={(p) => openQuickView(p)}
              />
            }
          />
          <Route
            path="/compare"
            element={
              <ComparePage
                products={compareProducts}
                onBack={() => navigate('/')}
                onRemoveProduct={(id) =>
                  setCompareIds((prev) => prev.filter((item) => item !== id))
                }
                onAddToCart={(p, sw) => handleAddToCart(p, sw)}
              />
            }
          />
          <Route
            path="/cart"
            element={
              <CartPage
                items={cart}
                onBack={() => navigate('/')}
                onUpdateQty={handleUpdateQty}
                onRemove={handleRemoveItem}
                onClearCart={() => setCart([])}
                onOrderPlaced={(order) => setOrders((prev) => [order, ...prev])}
                onViewOrders={() => navigate('/account')}
              />
            }
          />
          {(['privacy', 'terms', 'returns', 'shipping', 'warranty', 'cookies'] as LegalPageId[]).map(
            (id) => (
              <Route
                key={id}
                path={`/legal/${id}`}
                element={
                  <LegalPage
                    pageId={id}
                    onSelectPage={(next) => navigate(`/legal/${next}`)}
                    onBack={() => navigate('/')}
                  />
                }
              />
            )
          )}
          <Route
            path="/admin"
            element={
              <AdminDashboard
                orders={orders}
                onAdvanceOrderStatus={handleAdvanceOrderStatus}
                onBack={() => navigate('/')}
              />
            }
          />
          <Route
            path="*"
            element={
              <>
                <BentoHero
                  activeCategory={category}
                  onSelectCategory={setCategory}
                  onQuickView={openQuickView}
                />

                <section id="best-deals" className="container ref-deals-section">
                  <div className="ref-deals-header">
                    <div>
                      <div className="ref-deals-title-row">
                        <Flame size={22} fill="#FF5A2C" color="#FF5A2C" />
                        <h2>Best Deals</h2>
                      </div>
                      <p>Grab the top-rated gear before stock runs out.</p>
                    </div>

                    <a href="#catalog" className="ref-view-all" onClick={() => setCategory('All')}>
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
                          isCompared={compareIds.includes(product.id)}
                          onToggleWishlist={handleToggleWishlist}
                          onToggleCompare={handleToggleCompare}
                          onQuickView={(p) => navigate(`/products/${p.id}`)}
                          onAddToCart={(p, sw) => handleAddToCart(p, sw)}
                        />
                      ))}
                    </div>

                    <NewLaunchSlider
                      onExploreCategory={setCategory}
                      onQuickView={openQuickView}
                    />
                  </div>
                </section>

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
                            isCompared={compareIds.includes(product.id)}
                            onToggleWishlist={handleToggleWishlist}
                            onToggleCompare={handleToggleCompare}
                            onQuickView={(p) => navigate(`/products/${p.id}`)}
                            onAddToCart={(p, sw) => handleAddToCart(p, sw)}
                          />
                        ))}
                      </AnimatePresence>
                    </motion.div>
                  )}
                </section>

                <div id="kit-builder">
                  <BundleBuilder onAddKit={handleAddKit} />
                </div>

                <RecentlyViewed items={recentEntries} onQuickView={openQuickView} />

                <AnimatedTestimonials onQuickView={openQuickView} />
              </>
            }
          />
        </Routes>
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
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await api.subscribeNewsletter(newsletterEmail);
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
                <button type="button" className="footer-link-btn" onClick={() => navigate('/legal/privacy')}>
                  Privacy Policy
                </button>
                <button type="button" className="footer-link-btn" onClick={() => navigate('/legal/terms')}>
                  Terms of Service
                </button>
                <button type="button" className="footer-link-btn" onClick={() => navigate('/legal/returns')}>
                  Return &amp; Refund Policy
                </button>
                <button type="button" className="footer-link-btn" onClick={() => navigate('/legal/shipping')}>
                  Shipping Policy
                </button>
                <button type="button" className="footer-link-btn" onClick={() => navigate('/legal/warranty')}>
                  2-Year Warranty
                </button>
                <button type="button" className="footer-link-btn" onClick={() => navigate('/legal/cookies')}>
                  Cookie Policy
                </button>
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={() => navigate('/admin')}
                >
                  Admin Console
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

      {/* Floating Compare Bar */}
      <AnimatePresence>
        {compareProducts.length > 0 && (
          <motion.div
            className="compare-bar"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <GitCompareArrows size={16} color="#A78BFA" />
              <span style={{ fontSize: 13, fontWeight: 600 }}>
                {compareProducts.length} selected to compare
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                className="btn-glass"
                style={{ height: 32, fontSize: 12 }}
                onClick={() => setCompareIds([])}
              >
                Clear
              </button>
              <button
                type="button"
                className="ref-cta-btn"
                style={{ height: 32, padding: '0 14px', fontSize: 12 }}
                onClick={() => navigate('/compare')}
              >
                Compare Now
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AIAssistantDrawer
        onQuickView={openQuickView}
        onAddToCart={(p, sw) => handleAddToCart(p, sw)}
      />

      <CommandSearchModal
        isOpen={isCmdOpen}
        onClose={() => setIsCmdOpen(false)}
        onSelectProduct={openQuickView}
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
