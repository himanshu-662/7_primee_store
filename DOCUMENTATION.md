# 7 primee — Product Documentation (v0.0.0)

## 1. Overview

**7 primee** is a single-page mobile accessories e-commerce storefront built with React, TypeScript, Vite, Framer Motion, and Lucide icons. The store sells cases, GaN chargers, Qi2 power banks, braided USB-C cables, mounts, screen protectors, and USB-C audio gear.

### Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | React + TypeScript |
| Build Tool | Vite (`vite ^8.4.0`, `typescript ~7.0.2`) |
| Animations | Framer Motion (`framer-motion`) |
| Icons | Lucide React (`lucide-react`) |
| Typography | `Plus Jakarta Sans` (single font across all UI) |
| Copy QA | `unslop` CLI (`0` AI-isms) |

---

## 2. Project Structure

```text
7_primee/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── README.md
├── DOCUMENTATION.md
├── public/
│   └── images/
│       ├── audio-dac.jpg
│       ├── cable-240w.jpg
│       ├── case-aramid.jpg
│       ├── charger-65w.jpg
│       ├── mount-desk.jpg
│       └── powerbank-qi2.jpg
└── src/
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── data/
    │   └── products.ts
    └── components/
        ├── AnimatedTestimonials.tsx
        ├── BentoHero.tsx
        ├── BundleSection.tsx
        ├── CartDrawer.tsx
        ├── CategoryDock.tsx
        ├── CommandSearchModal.tsx
        ├── Dropdown.tsx
        ├── LegalModal.tsx
        ├── NewLaunchSlider.tsx
        ├── ProductCard.tsx
        ├── ProductIllustration.tsx
        ├── ProductModal.tsx
        ├── ShimmerButton.tsx
        ├── ShopByDevice.tsx
        └── TiltCard.tsx
```

---

## 3. Implemented Features

### 3.1 Header & Navigation (`src/App.tsx`, `src/components/Dropdown.tsx`, `src/components/CommandSearchModal.tsx`)
- **Announcement Bar**: Dismissible top banner showing free-shipping threshold (`$50`), 7-day returns, and promo code `PRIME10`.
- **Sticky Navigation**: Brand mark (`7p 7 primee`), `Home`, custom **Categories** dropdown, `Deals`, `About`, `Contact`, search input, wishlist counter, and cart badge.
- **Quick Search (`Ctrl+K` / `Cmd+K`)**: Keyboard-accessible command palette modal to search and jump directly to any product by name, category, tagline, or SKU.

### 3.2 Hero Carousel, Category Strip & Trust Bar (`src/components/BentoHero.tsx`)
- **4-Slide Hero Banner**: Auto-advancing carousel (`5.5s` interval) with manual dot controls and a 3-item pedestal display (`MagLock Cases`, `65W GaN Series`, `Qi2 Magnetic`, `600D Aramid`).
- **Shop by Category Bar**: 8 horizontal category tiles (`Cases & Covers`, `Chargers & GaN`, `Audio & DAC`, `Cables & PD`, `Screen Armor`, `Mounts & Docks`, `Power Banks`, `All Gear`) that filter and scroll to the catalog.
- **4-Column Trust Strip**: Highlights Free Shipping (`Above $50`), 2-Year Warranty (`100% Protected`), Easy Returns (`Within 7 Days`), and 24/7 Support (`Direct Helpdesk`).

### 3.3 Best Deals & Auto-Sliding New Launch Card (`src/components/NewLaunchSlider.tsx`)
- **Best Deals Grid**: 4-column deal row displaying discounted and featured hardware.
- **New Launch Slider**: Height-matched (`348px`) promotional card that automatically slides every `3s` through 3 featured launches (**MagLock Essentials**, **65W GaN Pocket Brick**, **10K Qi2 Power Bank**) with prev/next arrows, dot controls, and category/quick-view actions.

### 3.4 Product Cards & Quick-View Modal (`src/components/ProductCard.tsx`, `src/components/TiltCard.tsx`, `src/components/ProductModal.tsx`)
- **Uniform Card Sizing**: Every product card uses a fixed `348px` height (`184px` media well + `164px` body) with single-line ellipsis titles so rows align evenly.
- **3D Pointer Tilt (`TiltCard`)**: Subtle pointer-tracking 3D tilt and glare highlight, automatically disabled when `prefers-reduced-motion` is enabled.
- **Card Controls**: Discount/badge pill, wishlist toggle, finish color swatches, right-aligned green price (`#22C55E`), and `Add to Cart` button.
- **Quick-View Modal**: Displays full description, finish picker, device compatibility selector, hardware spec table, and quantity stepper.

### 3.5 Catalog Filtering & Sorting (`src/App.tsx`)
- Filter by category, search query (name, tagline, category, SKU), and **Device** dropdown (`All Devices`, `iPhone 16 / 15`, `Galaxy S25 / S24`, `Pixel 9`, `USB-C Universal`).
- Sort via custom **Sort** dropdown (`Featured`, `Price: Low to High`, `Price: High to Low`, `Top Rated`).

### 3.6 Cart Drawer & Demo Checkout (`src/components/CartDrawer.tsx`)
- Slide-over bag with item quantity `+`/`-`, item removal, `$50` free-shipping progress bar, and promo code input (`PRIME10` applies 10% off).
- 2-step demo checkout form generating an order ID (`7P-XXXXXX`) and confirmation view.

### 3.7 Animated Testimonials (`src/components/AnimatedTestimonials.tsx`)
- Auto-playing (`6s`) 3D stacked product-photo carousel paired with verified buyer quotes, prev/next controls, and a direct button to inspect the reviewed product.

### 3.8 Legal Pages (`src/components/LegalModal.tsx`)
- Accessible from the footer under **Legal & Support**, with tabbed navigation across 6 documents:
  - Privacy Policy
  - Terms of Service
  - Return & Refund Policy
  - Shipping Policy
  - 2-Year Warranty
  - Cookie Policy

---

## 4. Product Catalog (`src/data/products.ts`)

12 products across 7 categories:

| SKU | Product | Category | Price |
| --- | --- | --- | --- |
| `7P-CS-600` | MagLock 600D Aramid Case | Cases | \$48 (\$58) |
| `7P-CH-065` | 65W GaN Dual-Port Pocket Brick | Chargers | \$44 |
| `7P-PB-10K` | 10K Qi2 Magnetic Power Bank | Power Banks | \$68 (\$79) |
| `7P-CB-240` | 240W Aramid-Braided USB-C Cable (2m) | Cables | \$22 |
| `7P-SP-009` | Sapphire-Coated 9H Screen Armor (2-Pack) | Screen Protectors | \$28 |
| `7P-MT-CAR` | Zero-Wobble MagSafe Car Vent Mount | Mounts & Stands | \$36 |
| `7P-MT-DSK` | Alloy Desk Dock (Qi2 15W) | Mounts & Stands | \$74 |
| `7P-CH-030` | 30W Mini GaN Travel Cube | Chargers | \$24 |
| `7P-CS-CLR` | ClearFlex Impact Case | Cases | \$34 |
| `7P-AU-DAC` | USB-C DAC Earbuds (Hi-Res) | Audio | \$39 |
| `7P-PB-20K` | 20K Laptop + Phone Power Station | Power Banks | \$92 (\$110) |
| `7P-CB-090` | Right-Angle Gaming USB-C Cable (1.5m) | Cables | \$19 |

---

## 5. Current Limitations & Roadmap Candidates

- **Client-Side State Only**: Cart, wishlist, newsletter signups, and order confirmations reset on reload; add `localStorage` persistence or a backend API.
- **Demo Checkout & Account**: No live payment gateway (Stripe/Razorpay), tax/shipping calculation, or real user authentication.
- **Shared Product Imagery**: 12 SKUs share 6 studio photos in `public/images/`; add per-SKU multi-angle galleries.
- **Single-Page Navigation**: Add URL routing (`/product/:id`, `/category/:slug`, `/legal/:page`) for shareable links and browser history.
- **Static Reviews & Stock**: Connect live inventory counts and user-submitted product reviews.

---

## 6. Local Commands

```bash
npm install      # Install dependencies
npm run dev      # Start local dev server (http://localhost:5173)
npm run build    # TypeScript check + production build (dist/)
npm run preview  # Preview production bundle
```
