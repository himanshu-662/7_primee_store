import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  RotateCcw,
  ShieldCheck,
  Truck,
  Headphones,
  Zap,
} from 'lucide-react';
import { PRODUCTS, type Category, type Product, type Swatch } from '../data/products';
import { ProductIllustration } from './ProductIllustration';

interface Props {
  activeCategory: Category;
  onSelectCategory: (cat: Category) => void;
  onQuickView: (product: Product, swatch: Swatch) => void;
}

const HERO_SLIDES = [
  {
    badge: 'Limited Time Offer',
    titleTop: 'Upgrade Your',
    titleAccent: 'Mobile Life',
    subtitle: '7 primee Accessories. Honest Specs.',
    cta: 'Shop Now',
    targetCategory: 'All' as Category,
    primary: PRODUCTS[0],
    secondary: PRODUCTS[1],
    tertiary: PRODUCTS[3],
  },
  {
    badge: '65W GaN Series',
    titleTop: 'Smaller Bricks.',
    titleAccent: 'Faster Charge',
    subtitle: 'Run a laptop and phone from one pocket plug.',
    cta: 'Shop Chargers',
    targetCategory: 'Chargers' as Category,
    primary: PRODUCTS[1],
    secondary: PRODUCTS[7],
    tertiary: PRODUCTS[3],
  },
  {
    badge: 'Qi2 Magnetic',
    titleTop: 'Snap. Charge.',
    titleAccent: 'Keep Moving',
    subtitle: '15W certified wireless power with zero camera overhang.',
    cta: 'Shop Power Banks',
    targetCategory: 'Power Banks' as Category,
    primary: PRODUCTS[2],
    secondary: PRODUCTS[10],
    tertiary: PRODUCTS[0],
  },
  {
    badge: '600D Aramid',
    titleTop: '0.9mm Thin.',
    titleAccent: 'Built Tough',
    subtitle: 'Woven aramid shells with 18N N52 MagLock rings.',
    cta: 'Shop Cases',
    targetCategory: 'Cases' as Category,
    primary: PRODUCTS[0],
    secondary: PRODUCTS[8],
    tertiary: PRODUCTS[4],
  },
];

const CATEGORY_TILES: {
  label: string;
  category: Category;
  visual: Product['visualType'];
  hex: string;
}[] = [
  { label: 'Cases & Covers', category: 'Cases', visual: 'case-aramid', hex: '#dc2626' },
  { label: 'Chargers & GaN', category: 'Chargers', visual: 'charger-65w', hex: '#E5E7EB' },
  { label: 'Audio & DAC', category: 'Audio', visual: 'audio-dac', hex: '#3F3F46' },
  { label: 'Cables & PD', category: 'Cables', visual: 'cable-240w', hex: '#27272A' },
  { label: 'Screen Armor', category: 'Screen Protectors', visual: 'screen-armor', hex: '#A5B4FC' },
  { label: 'Mounts & Docks', category: 'Mounts & Stands', visual: 'mount-desk', hex: '#52525B' },
  { label: 'Power Banks', category: 'Power Banks', visual: 'powerbank-qi2', hex: '#3B3D44' },
  { label: 'All Gear', category: 'All', visual: 'powerbank-20k', hex: '#dc2626' },
];

export const BentoHero: React.FC<Props> = ({
  activeCategory,
  onSelectCategory,
  onQuickView,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const slide = HERO_SLIDES[slideIdx];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="container">
      {/* Main Purple-Lit Hero Banner */}
      <section className="ref-hero-banner" aria-label="Featured offers">
        <div className="ref-hero-glow" aria-hidden="true" />

        <div className="ref-hero-left">
          <AnimatePresence mode="wait">
            <motion.div
              key={slideIdx}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              <div className="ref-offer-pill">
                <Zap size={13} fill="#FACC15" color="#FACC15" />
                <span>{slide.badge}</span>
              </div>

              <h1 className="ref-hero-title">
                {slide.titleTop}
                <br />
                <span>{slide.titleAccent}</span>
              </h1>

              <p className="ref-hero-sub">{slide.subtitle}</p>

              <button
                type="button"
                className="ref-cta-btn"
                onClick={() => {
                  onSelectCategory(slide.targetCategory);
                  document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <span>{slide.cta}</span>
                <ArrowRight size={16} />
              </button>
            </motion.div>
          </AnimatePresence>

          <div className="ref-dots" role="tablist" aria-label="Hero slides">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.badge}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                className={`ref-dot ${idx === slideIdx ? 'active' : ''}`}
                onClick={() => setSlideIdx(idx)}
              />
            ))}
          </div>
        </div>

        <div className="ref-hero-right">
          <div className="ref-hero-slogan">
            <span>Smarter Accessories.</span>
            <span>A Better Setup.</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={slideIdx}
              className="ref-pedestal-stage"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35 }}
            >
              <div
                className="ref-stage-item ref-stage-item--left"
                onClick={() => onQuickView(slide.secondary, slide.secondary.swatches[0])}
              >
                <ProductIllustration
                  type={slide.secondary.visualType}
                  accentHex={slide.secondary.swatches[0].hex}
                  size="md"
                />
              </div>

              <div
                className="ref-stage-item ref-stage-item--center"
                onClick={() => onQuickView(slide.primary, slide.primary.swatches[0])}
              >
                <ProductIllustration
                  type={slide.primary.visualType}
                  accentHex={slide.primary.swatches[0].hex}
                  size="lg"
                />
              </div>

              <div
                className="ref-stage-item ref-stage-item--right"
                onClick={() => onQuickView(slide.tertiary, slide.tertiary.swatches[0])}
              >
                <ProductIllustration
                  type={slide.tertiary.visualType}
                  accentHex={slide.tertiary.swatches[0].hex}
                  size="md"
                />
              </div>

              <div className="ref-pedestal-base" aria-hidden="true" />
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Shop by Category Horizontal Strip */}
      <section className="ref-cat-bar" aria-label="Shop by Category">
        <div className="ref-cat-intro">
          <h2>
            Shop by
            <br />
            Category
          </h2>
          <button
            type="button"
            className="ref-circle-btn"
            aria-label="Scroll to catalog"
            onClick={() =>
              document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
            }
          >
            <ArrowRight size={15} />
          </button>
        </div>

        <div className="ref-cat-list">
          {CATEGORY_TILES.map((tile) => {
            const isActive = activeCategory === tile.category;
            return (
              <button
                key={tile.label}
                type="button"
                className={`ref-cat-tile ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onSelectCategory(tile.category);
                  document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <div className="ref-cat-thumb">
                  <ProductIllustration type={tile.visual} accentHex={tile.hex} size="sm" />
                </div>
                <span>{tile.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4-Column Trust Strip */}
      <section className="ref-trust-strip" aria-label="Store guarantees">
        <div className="ref-trust-item">
          <Truck size={20} className="ref-trust-icon" />
          <div>
            <strong>Free Shipping</strong>
            <span>Above $50</span>
          </div>
        </div>
        <div className="ref-trust-item">
          <ShieldCheck size={20} className="ref-trust-icon" />
          <div>
            <strong>2-Year Warranty</strong>
            <span>100% Protected</span>
          </div>
        </div>
        <div className="ref-trust-item">
          <RotateCcw size={20} className="ref-trust-icon" />
          <div>
            <strong>Easy Returns</strong>
            <span>Within 7 Days</span>
          </div>
        </div>
        <div className="ref-trust-item">
          <Headphones size={20} className="ref-trust-icon" />
          <div>
            <strong>24/7 Support</strong>
            <span>Direct Helpdesk</span>
          </div>
        </div>
      </section>
    </div>
  );
};
