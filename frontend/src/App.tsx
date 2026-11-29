import { useEffect, useMemo, useRef, useState } from 'react';
import { Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BatteryCharging,
  Bell,
  Cable,
  Car,
  ChevronRight,
  Flame,
  GitCompareArrows,
  Headphones,
  Heart,
  Home,
  LayoutDashboard,
  MapPin,
  MessageCircle,
  Moon,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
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
import type { AuthUser, OrderRecord, ProductReview, RecentlyViewedEntry, RoleName } from './types/store';
import { useLocalStorage } from './hooks/useLocalStorage';
import { api } from './api/client';
import { formatINR } from './utils/currency';
import { ProductIllustration } from './components/ProductIllustration';
import { ProductCard } from './components/ProductCard';
import { type CartItem } from './components/CartDrawer';
import { BentoHero } from './components/BentoHero';
import { Dropdown } from './components/Dropdown';
import { AnimatedTestimonials } from './components/AnimatedTestimonials';
import { CommandSearchModal } from './components/CommandSearchModal';
import { type LegalPageId } from './components/LegalModal';
import { NewLaunchSlider } from './components/NewLaunchSlider';
import { RecentlyViewed } from './components/RecentlyViewed';
import { MegaMenu } from './components/MegaMenu';
import { ProductDetailPage } from './components/ProductDetailPage';
import { AdminDashboard } from './components/AdminDashboard';
import { StoreManagerDashboard } from './components/StoreManagerDashboard';
import { DeliveryPartnerDashboard } from './components/DeliveryPartnerDashboard';
import { AIAssistantDrawer } from './components/AIAssistantDrawer';
import { AccountPage } from './components/AccountPage';
import { WishlistPage } from './components/WishlistPage';
import { LegalPage } from './components/LegalPage';
import { ComparePage } from './components/ComparePage';
import { CartPage } from './components/CartPage';
import { AboutPage } from './components/AboutPage';
import { ContactPage } from './components/ContactPage';
import { FaqPage } from './components/FaqPage';
import { CategoryPage } from './components/CategoryPage';
import { CollectionPage } from './components/CollectionPage';
import { SearchPage } from './components/SearchPage';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'discount';

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'discount', label: 'Biggest Discounts' },
];

const BRAND_OPTIONS = [
  'All Brands',
  '7 primee Armor',
  '7 primee Power',
  '7 primee Link',
  '7 primee Mount',
  '7 primee Audio',
];

const COMPATIBILITY_TREE: Record<string, { label: string; device: DeviceFilter }[]> = {
  Apple: [
    { label: 'iPhone 16 Pro Max / 16 Pro', device: 'iPhone 16 / 15' },
    { label: 'iPhone 15 / 15 Plus', device: 'iPhone 16 / 15' },
  ],
  Samsung: [
    { label: 'Galaxy S25 Ultra / S25', device: 'Galaxy S25 / S24' },
    { label: 'Galaxy S24 Ultra / S24', device: 'Galaxy S25 / S24' },
  ],
  Google: [{ label: 'Pixel 9 Pro / Pixel 9', device: 'Pixel 9' }],
  Universal: [{ label: 'MacBook / iPad / Android USB-C', device: 'USB-C Universal' }],
};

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
  const [search, setSearch] = useState(() => {
    return new URLSearchParams(window.location.search).get('q') ?? '';
  });
  const [brandFilter, setBrandFilter] = useState('All Brands');
  const [maxPrice, setMaxPrice] = useState<string>('All Prices');
  const [compatBrand, setCompatBrand] = useState('Apple');
  const [sort, setSort] = useState<SortOption>('featured');

  const [catalogProducts, setCatalogProducts] = useState<Product[]>(PRODUCTS);
  const [wishlist, setWishlist] = useLocalStorage<string[]>('7primee_wishlist', []);
  const [cart, setCart] = useLocalStorage<CartItem[]>('7primee_cart', []);
  const [orders, setOrders] = useLocalStorage<OrderRecord[]>('7primee_orders', []);
  const [reviews, setReviews] = useLocalStorage<ProductReview[]>('7primee_reviews', []);
  const [recentIds, setRecentIds] = useLocalStorage<string[]>('7primee_recent', []);
  const [user, setUser] = useLocalStorage<AuthUser | null>('7primee_user', null);
  const [theme, setTheme] = useLocalStorage<'dark' | 'light'>('7primee_theme', 'dark');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const navigate = useNavigate();
  const location = useLocation();

  // Hydrate catalog, reviews, session, and orders from backend API when available
  useEffect(() => {
    void api.getProducts().then((remote) => {
      if (remote && remote.length > 0) setCatalogProducts(remote);
    });
    void api.getReviews().then((remote) => {
      if (remote && remote.length > 0) setReviews(remote);
    });
    void api.getMe().then((me) => {
      if (me) {
        setUser(me);
        void api.getOrders().then((remote) => {
          if (remote) setOrders(remote);
        });
      }
    });
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const [isCmdOpen, setIsCmdOpen] = useState(false);
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const searchSuggestions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) {
      return catalogProducts.filter((p) => p.isBestSeller || p.isNew).slice(0, 4);
    }
    return catalogProducts
      .filter(
        (p) =>
          (category === 'All' || p.category === category) &&
          (p.name.toLowerCase().includes(q) ||
            p.tagline.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.devices.some((d) => d.toLowerCase().includes(q)))
      )
      .slice(0, 5);
  }, [catalogProducts, search, category]);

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
    const priceCap =
      maxPrice === 'Under ₹1,000'
        ? 999
        : maxPrice === 'Under ₹2,000'
        ? 1999
        : maxPrice === 'Under ₹3,000'
        ? 2999
        : Infinity;

    const list = catalogProducts.filter((p) => {
      const matchesCat = category === 'All' || p.category === category;
      const matchesDevice = device === 'All Devices' || p.devices.includes(device);
      const matchesBrand = brandFilter === 'All Brands' || p.brand === brandFilter;
      const matchesPrice = p.price <= priceCap;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      return matchesCat && matchesDevice && matchesBrand && matchesPrice && matchesSearch;
    });

    if (sort === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sort === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    if (sort === 'discount') {
      return [...list].sort((a, b) => {
        const da = a.compareAtPrice ? (a.compareAtPrice - a.price) / a.compareAtPrice : 0;
        const dbPct = b.compareAtPrice ? (b.compareAtPrice - b.price) / b.compareAtPrice : 0;
        return dbPct - da;
      });
    }
    return list;
  }, [catalogProducts, category, device, brandFilter, maxPrice, search, sort]);

  const handleToggleWishlist = (id: string) => {
    const exists = wishlist.includes(id);
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    showToast(exists ? 'Removed from saved items' : 'Saved to wishlist');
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
    const flow: OrderRecord['status'][] = [
      'Order Placed',
      'Payment Confirmed',
      'Processing',
      'Packed',
      'Shipped',
      'Out for Delivery',
      'Delivered',
    ];
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        if (updated) return updated;
        const nextIdx = Math.min(flow.length - 1, flow.indexOf(o.status) + 1);
        return { ...o, status: flow[nextIdx] };
      })
    );
  };

  const handleHelpfulReview = async (reviewId: string) => {
    const updated = await api.markReviewHelpful(reviewId);
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId ? (updated ?? { ...r, helpful: (r.helpful ?? 0) + 1 }) : r
      )
    );
  };

  const handleDeleteReview = async (reviewId: string) => {
    await api.deleteReview(reviewId);
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
  };

  const handleShareProduct = (product: Product) => {
    const url = `${window.location.origin}${import.meta.env.BASE_URL}products/${product.id}`;
    void navigator.clipboard?.writeText(url);
    showToast(`Copied link for ${product.name}`);
  };

  const totalCartQty = cart.reduce((sum, i) => sum + i.qty, 0);

  const ProductRouteWrapper = () => {
    const { id } = useParams();
    const found =
      catalogProducts.find((p) => p.id === id) ?? PRODUCTS.find((p) => p.id === id);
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
        onHelpfulReview={handleHelpfulReview}
        onShareProduct={handleShareProduct}
        onToggleWishlist={handleToggleWishlist}
        onToggleCompare={handleToggleCompare}
        onOpenProduct={(p) => openQuickView(p)}
      />
    );
  };

  const CategoryRouteWrapper = () => {
    const { slug } = useParams();
    const matched =
      CATEGORIES.find((c) => c.toLowerCase().replace(/[^a-z0-9]+/g, '-') === slug) ?? 'All';
    return (
      <CategoryPage
        category={matched}
        products={catalogProducts}
        wishlist={wishlist}
        compareIds={compareIds}
        onBack={() => navigate('/')}
        onToggleWishlist={handleToggleWishlist}
        onToggleCompare={handleToggleCompare}
        onOpenProduct={(p) => openQuickView(p)}
        onAddToCart={(p, sw) => handleAddToCart(p, sw)}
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

      <header className="ref-header dual-header">
        {/* Row 1: Brand, Deliver-To, Unified Search, Account / Wishlist / Bag */}
        <div className="container dual-nav-top">
          <div className="dual-nav-left">
            <button
              type="button"
              className="brand"
              style={{ border: 'none', background: 'transparent', color: 'inherit', cursor: 'pointer', padding: 0 }}
              onClick={() => {
                navigate('/');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <span className="brand-mark" aria-hidden="true">
                <svg width="28" height="28" viewBox="0 0 256 256" fill="currentColor">
                  <path d="M 128 24 A 104 104 0 1 0 232 128 H 196 A 68 68 0 1 1 128 60 V 24 Z" />
                  <path d="M 102 74 H 214 L 156 174 H 116 L 158 102 H 102 V 74 Z" />
                </svg>
              </span>
              <span className="brand-wordmark">
                7&nbsp;<strong>primee</strong>
                <span className="brand-tld">.in</span>
              </span>
            </button>

            <button
              type="button"
              className="deliver-pill"
              onClick={() => navigate('/account')}
              title="Manage delivery addresses"
            >
              <MapPin size={15} color="#dc2626" />
              <div className="deliver-text">
                <span>Deliver to</span>
                <strong>{user ? user.name.split(' ')[0] : 'India 560038'}</strong>
              </div>
            </button>
          </div>

          <div className="dual-search-wrap" ref={searchWrapRef}>
            <form
              className="dual-search-bar"
              onSubmit={(e) => {
                e.preventDefault();
                setSearchFocused(false);
                const params = new URLSearchParams();
                if (search.trim()) params.set('q', search.trim());
                if (category !== 'All') params.set('category', category);
                const qs = params.toString();
                navigate(qs ? `/search?${qs}` : '/search');
              }}
            >
              <select
                className="dual-search-scope"
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                aria-label="Search category scope"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <input
                type="search"
                className="dual-search-input"
                placeholder="Search 7 primee cases, 65W GaN, Qi2, cables..."
                value={search}
                onFocus={() => setSearchFocused(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setSearchFocused(false);
                }}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setSearchFocused(true);
                }}
                aria-label="Search for mobile accessories"
              />

              <button
                type="button"
                className="cmd-kbd"
                style={{ right: 50 }}
                onClick={() => setIsCmdOpen(true)}
                title="Open Quick Search (Ctrl+K)"
              >
                Ctrl K
              </button>

              <button type="submit" className="dual-search-submit" aria-label="Search">
                <Search size={16} />
              </button>
            </form>

            {searchFocused && (
              <div className="search-suggestions-dropdown" role="listbox" aria-label="Search recommendations">
                {!search.trim() && (
                  <div>
                    <div className="search-sugg-heading">Trending Searches</div>
                    <div className="search-sugg-chips">
                      {['65W GaN', 'Aramid Case', 'Qi2', '240W Cable', 'USB-C Audio', 'Car Mount'].map(
                        (term) => (
                          <button
                            key={term}
                            type="button"
                            className="mini-tab"
                            onClick={() => {
                              setSearch(term);
                              setSearchFocused(false);
                              navigate(`/search?q=${encodeURIComponent(term)}`);
                            }}
                          >
                            {term}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                )}

                <div className="search-sugg-heading">
                  {search.trim() ? 'Recommended Matches' : 'Popular Accessories'}
                </div>

                {searchSuggestions.length === 0 ? (
                  <div style={{ padding: '8px 10px', fontSize: 12, color: 'var(--ink-muted)' }}>
                    No direct matches. Press Enter to see all search options.
                  </div>
                ) : (
                  searchSuggestions.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className="search-sugg-item"
                      onClick={() => {
                        setSearchFocused(false);
                        openQuickView(p);
                      }}
                    >
                      <div className="search-sugg-left">
                        <div className="search-sugg-thumb">
                          <ProductIllustration
                            type={p.visualType}
                            accentHex={p.swatches[0]?.hex ?? '#dc2626'}
                            size="sm"
                          />
                        </div>
                        <div className="search-sugg-text">
                          <strong>{p.name}</strong>
                          <span>{p.category} · ★ {p.rating.toFixed(1)}</span>
                        </div>
                      </div>
                      <span className="search-sugg-price">{formatINR(p.price)}</span>
                    </button>
                  ))
                )}

                {search.trim() && (
                  <button
                    type="button"
                    className="search-sugg-footer"
                    onClick={() => {
                      setSearchFocused(false);
                      const params = new URLSearchParams();
                      params.set('q', search.trim());
                      if (category !== 'All') params.set('category', category);
                      navigate(`/search?${params.toString()}`);
                    }}
                  >
                    See all results for &ldquo;{search.trim()}&rdquo; →
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="dual-nav-right">
            <button
              type="button"
              className="ref-icon-only"
              onClick={() =>
                showToast(
                  orders.length > 0
                    ? `Order ${orders[0].id}: ${orders[0].status} · Code FESTIVE15 active`
                    : 'Use code PRIME10 (10% off) or FESTIVE15 (15% off ₹1,999+)'
                )
              }
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={16} />
            </button>

            <button
              type="button"
              className="ref-icon-only"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label="Toggle theme"
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <button
              type="button"
              className="dual-nav-account"
              onClick={() => navigate('/account')}
            >
              <span>Hello, {user ? user.name.split(' ')[0] : 'Sign in'}</span>
              <strong>
                {user?.role === 'SUPER_ADMIN'
                  ? 'Super Admin'
                  : user?.role === 'STORE_MANAGER'
                  ? 'Store Manager'
                  : user?.role === 'DELIVERY_PARTNER'
                  ? 'Delivery Partner'
                  : 'Account & Orders'}
              </strong>
            </button>

            <button
              type="button"
              className="ref-icon-only mobile-account-btn"
              onClick={() => navigate('/account')}
              aria-label="Account and role portal"
              title="Account & Role Portal"
            >
              <User size={17} />
            </button>

            <button
              type="button"
              className="ref-icon-only"
              onClick={() => navigate('/wishlist')}
              aria-label="Saved items"
              title="Saved Items"
            >
              <Heart size={17} />
              {wishlist.length > 0 && <span className="ref-icon-badge">{wishlist.length}</span>}
            </button>

            <button
              type="button"
              className="dual-nav-cart"
              onClick={() => navigate('/cart')}
              aria-label="Open cart"
            >
              <div style={{ position: 'relative', display: 'inline-flex' }}>
                <ShoppingCart size={20} />
                {totalCartQty > 0 && <span className="ref-icon-badge">{totalCartQty}</span>}
              </div>
              <strong>Bag</strong>
            </button>
          </div>
        </div>

        {/* Amazon-Inspired Mobile Deliver-To Strip */}
        <button
          type="button"
          className="mobile-deliver-strip"
          onClick={() => navigate('/account')}
        >
          <div className="mobile-deliver-left">
            <MapPin size={14} color="#dc2626" />
            <span>
              Deliver to{' '}
              <strong>
                {user?.addresses?.[0]
                  ? user.addresses[0]
                  : 'Bengaluru 560038 · Fast Dispatch'}
              </strong>
            </span>
          </div>
          <ChevronRight size={14} color="#dc2626" />
        </button>

        {/* Row 2: Secondary Category & Store Links Bar */}
        <div className="dual-nav-sub">
          <div className="container dual-nav-sub-inner">
            <MegaMenu
              activeCategory={category}
              onSelectCategory={(cat) => {
                setCategory(cat);
                if (location.pathname !== '/') navigate('/');
              }}
              onSelectDevice={(dev) => {
                setDevice(dev);
                if (location.pathname !== '/') navigate('/');
              }}
            />

            <div className="dual-sub-links">
              <button
                type="button"
                className={`dual-sub-link ${location.pathname === '/' ? 'active' : ''}`}
                onClick={() => {
                  setCategory('All');
                  navigate('/');
                }}
              >
                Home
              </button>
              <button
                type="button"
                className={`dual-sub-link ${location.pathname === '/shop' ? 'active' : ''}`}
                onClick={() => navigate('/shop')}
              >
                Shop All
              </button>
              <button
                type="button"
                className={`dual-sub-link ${location.pathname === '/deals' ? 'active' : ''}`}
                onClick={() => navigate('/deals')}
              >
                Best Deals
              </button>
              <button
                type="button"
                className={`dual-sub-link ${location.pathname === '/new-arrivals' ? 'active' : ''}`}
                onClick={() => navigate('/new-arrivals')}
              >
                New Arrivals
              </button>
              <button
                type="button"
                className={`dual-sub-link ${location.pathname === '/best-sellers' ? 'active' : ''}`}
                onClick={() => navigate('/best-sellers')}
              >
                Best Sellers
              </button>
              <button
                type="button"
                className={`dual-sub-link ${location.pathname === '/brands' ? 'active' : ''}`}
                onClick={() => navigate('/brands')}
              >
                Brands
              </button>
              <button
                type="button"
                className={`dual-sub-link ${location.pathname === '/categories/cases' ? 'active' : ''}`}
                onClick={() => navigate('/categories/cases')}
              >
                Cases
              </button>
              <button
                type="button"
                className={`dual-sub-link ${location.pathname === '/categories/chargers' ? 'active' : ''}`}
                onClick={() => navigate('/categories/chargers')}
              >
                Chargers
              </button>
              <button
                type="button"
                className={`dual-sub-link ${location.pathname === '/categories/power-banks' ? 'active' : ''}`}
                onClick={() => navigate('/categories/power-banks')}
              >
                Power Banks
              </button>
              <button
                type="button"
                className={`dual-sub-link ${location.pathname === '/about' ? 'active' : ''}`}
                onClick={() => navigate('/about')}
              >
                About Us
              </button>
              <button
                type="button"
                className={`dual-sub-link ${location.pathname === '/contact' ? 'active' : ''}`}
                onClick={() => navigate('/contact')}
              >
                Contact Us
              </button>
              <button
                type="button"
                className={`dual-sub-link ${location.pathname === '/faq' ? 'active' : ''}`}
                onClick={() => navigate('/faq')}
              >
                FAQ
              </button>
              {user?.role === 'SUPER_ADMIN' && (
                <button
                  type="button"
                  className={`dual-portal-pill ${location.pathname === '/admin' ? 'active' : ''}`}
                  onClick={() => navigate('/admin')}
                >
                  Admin Console
                </button>
              )}
              {(user?.role === 'STORE_MANAGER' || user?.role === 'SUPER_ADMIN') && (
                <button
                  type="button"
                  className={`dual-portal-pill ${location.pathname === '/manager' ? 'active' : ''}`}
                  onClick={() => navigate('/manager')}
                >
                  Manager &amp; POS
                </button>
              )}
              {user?.role === 'DELIVERY_PARTNER' && (
                <button
                  type="button"
                  className={`dual-portal-pill ${location.pathname === '/delivery' ? 'active' : ''}`}
                  onClick={() => navigate('/delivery')}
                >
                  Delivery Portal
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main id="top">
        <Routes>
          <Route
            path="/search"
            element={
              <SearchPage
                query={search}
                category={category}
                products={catalogProducts}
                wishlist={wishlist}
                compareIds={compareIds}
                onBack={() => navigate('/')}
                onQueryChange={setSearch}
                onCategoryChange={setCategory}
                onToggleWishlist={handleToggleWishlist}
                onToggleCompare={handleToggleCompare}
                onOpenProduct={(p) => openQuickView(p)}
                onAddToCart={(p, sw) => handleAddToCart(p, sw)}
              />
            }
          />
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
                onAuthSuccess={(authedUser) => {
                  setUser(authedUser);
                  void api.getOrders().then((remote) => {
                    if (remote) setOrders(remote);
                  });
                  if (authedUser.role === 'SUPER_ADMIN') navigate('/admin');
                  else if (authedUser.role === 'STORE_MANAGER') navigate('/manager');
                  else if (authedUser.role === 'DELIVERY_PARTNER') navigate('/delivery');
                }}
                onLogout={() => {
                  void api.logout();
                  setUser(null);
                  setOrders([]);
                }}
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
                onOrderUpdated={(updatedOrder) =>
                  setOrders((prev) =>
                    prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o))
                  )
                }
                onOpenRoleDashboard={(role: RoleName) => {
                  if (role === 'SUPER_ADMIN') navigate('/admin');
                  else if (role === 'STORE_MANAGER') navigate('/manager');
                  else if (role === 'DELIVERY_PARTNER') navigate('/delivery');
                }}
              />
            }
          />
          <Route
            path="/wishlist"
            element={
              <WishlistPage
                wishlistIds={wishlist}
                products={catalogProducts}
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
                user={user}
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
          <Route path="/categories/:slug" element={<CategoryRouteWrapper />} />
          <Route
            path="/shop"
            element={
              <CollectionPage
                title="Shop All Accessories"
                subtitle="Complete 7 primee lineup of aramid cases, GaN bricks, Qi2 packs, and braided cables."
                products={catalogProducts}
                wishlist={wishlist}
                compareIds={compareIds}
                onBack={() => navigate('/')}
                onToggleWishlist={handleToggleWishlist}
                onToggleCompare={handleToggleCompare}
                onOpenProduct={(p) => openQuickView(p)}
                onAddToCart={(p, sw) => handleAddToCart(p, sw)}
              />
            }
          />
          <Route
            path="/deals"
            element={
              <CollectionPage
                title="Best Deals"
                subtitle="Limited-time markdowns on flagship chargers, cases, and power stations."
                products={catalogProducts.filter((p) => Boolean(p.compareAtPrice))}
                wishlist={wishlist}
                compareIds={compareIds}
                onBack={() => navigate('/')}
                onToggleWishlist={handleToggleWishlist}
                onToggleCompare={handleToggleCompare}
                onOpenProduct={(p) => openQuickView(p)}
                onAddToCart={(p, sw) => handleAddToCart(p, sw)}
              />
            }
          />
          <Route
            path="/new-arrivals"
            element={
              <CollectionPage
                title="New Arrivals"
                subtitle="Latest Series 07 hardware drops from 7 primee."
                products={catalogProducts.filter((p) => p.isNew)}
                wishlist={wishlist}
                compareIds={compareIds}
                onBack={() => navigate('/')}
                onToggleWishlist={handleToggleWishlist}
                onToggleCompare={handleToggleCompare}
                onOpenProduct={(p) => openQuickView(p)}
                onAddToCart={(p, sw) => handleAddToCart(p, sw)}
              />
            }
          />
          <Route
            path="/best-sellers"
            element={
              <CollectionPage
                title="Best Sellers"
                subtitle="Top-rated daily carry essentials chosen by 7 primee customers."
                products={catalogProducts.filter((p) => p.isBestSeller)}
                wishlist={wishlist}
                compareIds={compareIds}
                onBack={() => navigate('/')}
                onToggleWishlist={handleToggleWishlist}
                onToggleCompare={handleToggleCompare}
                onOpenProduct={(p) => openQuickView(p)}
                onAddToCart={(p, sw) => handleAddToCart(p, sw)}
              />
            }
          />
          <Route
            path="/brands"
            element={
              <CollectionPage
                title="7 primee Product Lines"
                subtitle="Explore 7 primee Armor, Power, Link, Mount, and Audio collections."
                products={catalogProducts}
                wishlist={wishlist}
                compareIds={compareIds}
                onBack={() => navigate('/')}
                onToggleWishlist={handleToggleWishlist}
                onToggleCompare={handleToggleCompare}
                onOpenProduct={(p) => openQuickView(p)}
                onAddToCart={(p, sw) => handleAddToCart(p, sw)}
              />
            }
          />
          <Route
            path="/about"
            element={<AboutPage onBack={() => navigate('/')} onShopNow={() => navigate('/')} />}
          />
          <Route path="/contact" element={<ContactPage onBack={() => navigate('/')} />} />
          <Route path="/faq" element={<FaqPage onBack={() => navigate('/')} />} />
          <Route
            path="/admin"
            element={
              user?.role === 'SUPER_ADMIN' ? (
                <AdminDashboard
                  user={user}
                  products={catalogProducts}
                  orders={orders}
                  reviews={reviews}
                  onAdvanceOrderStatus={handleAdvanceOrderStatus}
                  onProductCreated={(prod) => setCatalogProducts((prev) => [prod, ...prev])}
                  onProductUpdated={(prod) =>
                    setCatalogProducts((prev) => prev.map((p) => (p.id === prod.id ? prod : p)))
                  }
                  onProductDeleted={(id) =>
                    setCatalogProducts((prev) => prev.filter((p) => p.id !== id))
                  }
                  onDeleteReview={handleDeleteReview}
                  onBack={() => navigate('/')}
                />
              ) : (
                <div className="container pdp-page">
                  <div className="page-shell-card" style={{ padding: 32, textAlign: 'center', display: 'grid', gap: 12 }}>
                    <h2 style={{ margin: 0 }}>Super Admin Access Required</h2>
                    <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
                      Sign in with a SUPER_ADMIN account to access the Admin Console.
                    </p>
                    <button type="button" className="ref-cta-btn" style={{ margin: '0 auto' }} onClick={() => navigate('/account')}>
                      Go to Sign In
                    </button>
                  </div>
                </div>
              )
            }
          />
          <Route
            path="/manager"
            element={
              user?.role === 'STORE_MANAGER' || user?.role === 'SUPER_ADMIN' ? (
                <StoreManagerDashboard
                  user={user}
                  products={catalogProducts}
                  orders={orders}
                  onBack={() => navigate('/')}
                  onAddProduct={(prod) => setCatalogProducts((prev) => [prod, ...prev])}
                  onProductUpdated={(prod) =>
                    setCatalogProducts((prev) => prev.map((p) => (p.id === prod.id ? prod : p)))
                  }
                  onProductDeleted={(id) =>
                    setCatalogProducts((prev) => prev.filter((p) => p.id !== id))
                  }
                  onAdvanceOrderStatus={handleAdvanceOrderStatus}
                  onOrderCreated={(order) => setOrders((prev) => [order, ...prev])}
                />
              ) : (
                <div className="container pdp-page">
                  <div className="page-shell-card" style={{ padding: 32, textAlign: 'center', display: 'grid', gap: 12 }}>
                    <h2 style={{ margin: 0 }}>Store Manager Access Required</h2>
                    <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
                      Sign in with a STORE_MANAGER or SUPER_ADMIN account to access Store Operations &amp; POS.
                    </p>
                    <button type="button" className="ref-cta-btn" style={{ margin: '0 auto' }} onClick={() => navigate('/account')}>
                      Go to Sign In
                    </button>
                  </div>
                </div>
              )
            }
          />
          <Route
            path="/delivery"
            element={
              user?.role === 'DELIVERY_PARTNER' ? (
                <DeliveryPartnerDashboard user={user} onBack={() => navigate('/')} />
              ) : (
                <div className="container pdp-page">
                  <div className="page-shell-card" style={{ padding: 32, textAlign: 'center', display: 'grid', gap: 12 }}>
                    <h2 style={{ margin: 0 }}>Delivery Partner Access Required</h2>
                    <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
                      Sign in with a DELIVERY_PARTNER account to view assigned deliveries.
                    </p>
                    <button type="button" className="ref-cta-btn" style={{ margin: '0 auto' }} onClick={() => navigate('/account')}>
                      Go to Sign In
                    </button>
                  </div>
                </div>
              )
            }
          />
          <Route
            path="*"
            element={
              <>
                {/* Flipkart-Inspired Mobile Category Icon Rail */}
                <div className="mobile-cat-rail" aria-label="Quick category rail">
                  {(
                    [
                      { cat: 'All' as Category, label: 'All Gear', icon: <Sparkles size={18} /> },
                      { cat: 'Cases' as Category, label: 'Cases', icon: <Smartphone size={18} /> },
                      { cat: 'Chargers' as Category, label: 'Chargers', icon: <Zap size={18} /> },
                      { cat: 'Power' as Category, label: 'Power', icon: <BatteryCharging size={18} /> },
                      { cat: 'Cables' as Category, label: 'Cables', icon: <Cable size={18} /> },
                      { cat: 'Mounts' as Category, label: 'Mounts', icon: <Car size={18} /> },
                      { cat: 'Audio' as Category, label: 'Audio', icon: <Headphones size={18} /> },
                    ]
                  ).map((item) => (
                    <button
                      key={item.cat}
                      type="button"
                      className={`mobile-cat-pill ${category === item.cat ? 'active' : ''}`}
                      onClick={() => {
                        setCategory(item.cat);
                        document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                    >
                      <span className="mobile-cat-icon">{item.icon}</span>
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>

                <BentoHero
                  activeCategory={category}
                  onSelectCategory={setCategory}
                  onQuickView={openQuickView}
                />

                <section id="best-deals" className="container ref-deals-section">
                  <div className="ref-deals-header">
                    <div>
                      <div className="ref-deals-title-row">
                        <Flame size={22} fill="#dc2626" color="#dc2626" />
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
                        prefix="Brand"
                        value={brandFilter}
                        options={BRAND_OPTIONS.map((b) => ({ value: b, label: b }))}
                        onChange={setBrandFilter}
                        ariaLabel="Filter by brand"
                      />
                      <Dropdown
                        prefix="Price"
                        value={maxPrice}
                        options={['All Prices', 'Under ₹1,000', 'Under ₹2,000', 'Under ₹3,000'].map((p) => ({
                          value: p,
                          label: p,
                        }))}
                        onChange={setMaxPrice}
                        ariaLabel="Filter by price"
                      />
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

                  {/* Mobile Filter & Sort Strip */}
                  <div className="mobile-filter-strip">
                    <button
                      type="button"
                      className="mobile-filter-chip active"
                      onClick={() => setIsFilterSheetOpen(true)}
                    >
                      <SlidersHorizontal size={13} />
                      <span>Filters</span>
                    </button>
                    <button
                      type="button"
                      className={`mobile-filter-chip ${sort === 'price-asc' ? 'active' : ''}`}
                      onClick={() => setSort(sort === 'price-asc' ? 'featured' : 'price-asc')}
                    >
                      Price: Low–High
                    </button>
                    <button
                      type="button"
                      className={`mobile-filter-chip ${maxPrice === 'Under ₹2,000' ? 'active' : ''}`}
                      onClick={() =>
                        setMaxPrice(maxPrice === 'Under ₹2,000' ? 'All Prices' : 'Under ₹2,000')
                      }
                    >
                      Under ₹2,000
                    </button>
                    <button
                      type="button"
                      className={`mobile-filter-chip ${sort === 'rating' ? 'active' : ''}`}
                      onClick={() => setSort(sort === 'rating' ? 'featured' : 'rating')}
                    >
                      Top Rated
                    </button>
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

                {/* Compatibility Engine (Brand -> Model) + Featured Brands */}
                <section className="container" style={{ marginBottom: 44 }}>
                  <div className="compat-engine-card">
                    <div>
                      <span className="kit-kicker">COMPATIBILITY ENGINE</span>
                      <h2 style={{ margin: '4px 0 6px', fontSize: 22 }}>
                        Find Gear for Your Exact Phone
                      </h2>
                      <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>
                        Select your smartphone brand and model to filter compatible cases, Qi2 packs, and cables.
                      </p>
                    </div>
                    <div className="compat-controls">
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {Object.keys(COMPATIBILITY_TREE).map((b) => (
                          <button
                            key={b}
                            type="button"
                            className={`mini-tab ${compatBrand === b ? 'active' : ''}`}
                            onClick={() => setCompatBrand(b)}
                          >
                            {b}
                          </button>
                        ))}
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {COMPATIBILITY_TREE[compatBrand].map((m) => (
                          <button
                            key={m.label}
                            type="button"
                            className="btn-glass"
                            onClick={() => {
                              setDevice(m.device);
                              document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                            }}
                          >
                            {m.label} →
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                {/* Recommended for You */}
                <section className="container" style={{ marginBottom: 48 }}>
                  <div className="ref-deals-header">
                    <div>
                      <h2 style={{ margin: 0, fontSize: 22 }}>Recommended for You</h2>
                      <p>Top-rated picks across Power, Armor, and Audio.</p>
                    </div>
                    <button
                      type="button"
                      className="ref-view-all"
                      style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
                      onClick={() => navigate('/best-sellers')}
                    >
                      <span>View Best Sellers</span>
                      <ArrowRight size={15} />
                    </button>
                  </div>
                  <div className="ref-deals-grid">
                    {catalogProducts.filter((p) => p.isBestSeller || p.isNew).slice(0, 4).map((product, index) => (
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
                </section>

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
                <span className="brand-mark" aria-hidden="true">
                  <svg width="28" height="28" viewBox="0 0 256 256" fill="currentColor">
                    <path d="M 128 24 A 104 104 0 1 0 232 128 H 196 A 68 68 0 1 1 128 60 V 24 Z" />
                    <path d="M 102 74 H 214 L 156 174 H 116 L 158 102 H 102 V 74 Z" />
                  </svg>
                </span>
                <span className="brand-wordmark">
                  7&nbsp;<strong>primee</strong>
                  <span className="brand-tld">.in</span>
                </span>
              </div>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-muted)', maxWidth: 340 }}>
                Small-batch mobile accessories: aramid cases, GaN bricks, and cables built for daily carry.
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
                <a
                  href="https://www.instagram.com/7primeemobilestore/"
                  target="_blank"
                  rel="noreferrer"
                  className="btn-glass"
                  style={{ height: 34, fontSize: 12, textDecoration: 'none' }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                  <span>@7primeemobilestore</span>
                </a>
                <a
                  href="https://wa.me/916305854164"
                  target="_blank"
                  rel="noreferrer"
                  className="btn-glass"
                  style={{ height: 34, fontSize: 12, textDecoration: 'none' }}
                >
                  <MessageCircle size={14} color="#dc2626" />
                  <span>WhatsApp: +91 63058 54164</span>
                </a>
              </div>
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
                  <button
                    key={c}
                    type="button"
                    className="footer-link-btn"
                    onClick={() =>
                      navigate(`/categories/${c.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`)
                    }
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h4>Devices</h4>
              <div className="ref-footer-links">
                {DEVICE_FILTERS.slice(1).map((d) => (
                  <button
                    key={d}
                    type="button"
                    className="footer-link-btn"
                    onClick={() => {
                      setDevice(d);
                      if (location.pathname !== '/') navigate('/');
                      window.setTimeout(() => {
                        document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                      }, 60);
                    }}
                  >
                    {d}
                  </button>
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
                  onClick={() => navigate('/about')}
                >
                  About Us
                </button>
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={() => navigate('/contact')}
                >
                  Contact Support
                </button>
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={() => navigate('/faq')}
                >
                  FAQ
                </button>
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={() => {
                    if (user?.role === 'SUPER_ADMIN') navigate('/admin');
                    else if (user?.role === 'STORE_MANAGER') navigate('/manager');
                    else if (user?.role === 'DELIVERY_PARTNER') navigate('/delivery');
                    else navigate('/account');
                  }}
                >
                  {user?.role === 'SUPER_ADMIN'
                    ? 'Admin Console'
                    : user?.role === 'STORE_MANAGER'
                    ? 'Store Manager & POS'
                    : user?.role === 'DELIVERY_PARTNER'
                    ? 'Delivery Portal'
                    : 'Account & Role Portal'}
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
              <GitCompareArrows size={16} color="#dc2626" />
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

      {isFilterSheetOpen && (
        <div
          className="mobile-filter-backdrop"
          onClick={() => setIsFilterSheetOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile product filters"
        >
          <div className="mobile-filter-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <strong style={{ fontSize: 16 }}>Filter &amp; Sort</strong>
              <button
                type="button"
                className="btn-glass"
                style={{ height: 32, padding: '0 10px' }}
                onClick={() => setIsFilterSheetOpen(false)}
              >
                <X size={15} />
              </button>
            </div>

            <div className="field-label">
              Category
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`mini-tab ${category === c ? 'active' : ''}`}
                    onClick={() => setCategory(c)}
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
              Price Cap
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

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                className="btn-glass"
                style={{ flex: 1 }}
                onClick={() => {
                  setCategory('All');
                  setDevice('All Devices');
                  setBrandFilter('All Brands');
                  setMaxPrice('All Prices');
                  setSort('featured');
                }}
              >
                Reset
              </button>
              <button
                type="button"
                className="ref-cta-btn"
                style={{ flex: 2, justifyContent: 'center' }}
                onClick={() => setIsFilterSheetOpen(false)}
              >
                Show {filteredProducts.length} Items
              </button>
            </div>
          </div>
        </div>
      )}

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

      {/* Mobile Bottom Navigation Bar */}
      <nav className="mobile-bottom-nav" aria-label="Mobile quick navigation">
        <button
          type="button"
          className={`mobile-bottom-item ${location.pathname === '/' ? 'active' : ''}`}
          onClick={() => navigate('/')}
        >
          <Home size={18} />
          <span>Home</span>
        </button>
        <button
          type="button"
          className="mobile-bottom-item"
          onClick={() => setIsCmdOpen(true)}
        >
          <Search size={18} />
          <span>Search</span>
        </button>
        <button
          type="button"
          className={`mobile-bottom-item ${location.pathname === '/cart' ? 'active' : ''}`}
          onClick={() => navigate('/cart')}
        >
          <ShoppingCart size={18} />
          {totalCartQty > 0 && <span className="mobile-bottom-badge">{totalCartQty}</span>}
          <span>Bag</span>
        </button>
        <button
          type="button"
          className={`mobile-bottom-item ${location.pathname === '/account' ? 'active' : ''}`}
          onClick={() => navigate('/account')}
        >
          <User size={18} />
          <span>{user ? user.name.split(' ')[0] : 'Sign In'}</span>
        </button>
        {user && user.role !== 'CUSTOMER' && (
          <button
            type="button"
            className={`mobile-bottom-item ${
              ['/admin', '/manager', '/delivery'].includes(location.pathname) ? 'active' : ''
            }`}
            onClick={() => {
              if (user.role === 'SUPER_ADMIN') navigate('/admin');
              else if (user.role === 'STORE_MANAGER') navigate('/manager');
              else if (user.role === 'DELIVERY_PARTNER') navigate('/delivery');
            }}
          >
            <LayoutDashboard size={18} />
            <span>
              {user.role === 'SUPER_ADMIN'
                ? 'Admin'
                : user.role === 'STORE_MANAGER'
                ? 'POS'
                : 'Deliveries'}
            </span>
          </button>
        )}
      </nav>
    </div>
  );
}

export default App;
