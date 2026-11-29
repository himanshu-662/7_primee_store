import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { PRODUCTS, type Category, type Product, type Swatch } from '../data/products';
import { ProductIllustration } from './ProductIllustration';

interface Props {
  onExploreCategory: (cat: Category) => void;
  onQuickView: (product: Product, swatch: Swatch) => void;
}

const LAUNCH_SLIDES: {
  tag: string;
  titleTop: string;
  titleBottom: string;
  sub: string;
  category: Category;
  product: Product;
  hex: string;
}[] = [
  {
    tag: 'New Launch',
    titleTop: 'MagLock',
    titleBottom: 'Essentials',
    sub: 'Snap. Charge. Go.',
    category: 'Cases',
    product: PRODUCTS[0],
    hex: '#dc2626',
  },
  {
    tag: 'Series 07',
    titleTop: '65W GaN',
    titleBottom: 'Pocket Brick',
    sub: 'Laptop + phone, one plug.',
    category: 'Chargers',
    product: PRODUCTS[1],
    hex: '#4C1D95',
  },
  {
    tag: 'Qi2 Certified',
    titleTop: '10K Qi2',
    titleBottom: 'Power Bank',
    sub: '15W snap-on wireless.',
    category: 'Power Banks',
    product: PRODUCTS[2],
    hex: '#dc2626',
  },
];

export const NewLaunchSlider: React.FC<Props> = ({
  onExploreCategory,
  onQuickView,
}) => {
  const [idx, setIdx] = useState(0);
  const slide = LAUNCH_SLIDES[idx];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % LAUNCH_SLIDES.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [idx]);

  const prevSlide = () =>
    setIdx((prev) => (prev - 1 + LAUNCH_SLIDES.length) % LAUNCH_SLIDES.length);
  const nextSlide = () => setIdx((prev) => (prev + 1) % LAUNCH_SLIDES.length);

  return (
    <aside
      className="ref-promo-card"
      aria-label="New launch slider"
    >
      <div className="ref-promo-top">
        <div className="ref-promo-pill-row">
          <span className="ref-promo-pill">
            <Sparkles size={11} color="#dc2626" />
            {slide.tag}
          </span>

          <div className="ref-promo-arrows">
            <button
              type="button"
              className="ref-promo-arrow-btn"
              onClick={prevSlide}
              aria-label="Previous launch"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              className="ref-promo-arrow-btn"
              onClick={nextSlide}
              aria-label="Next launch"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={slide.titleTop}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.22 }}
          >
            <h3>
              {slide.titleTop}
              <br />
              {slide.titleBottom}
            </h3>
            <p>{slide.sub}</p>
          </motion.div>
        </AnimatePresence>

        <button
          type="button"
          className="ref-promo-btn"
          onClick={() => {
            onExploreCategory(slide.category);
            document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
          }}
        >
          <span>Explore Now</span>
          <ArrowRight size={13} />
        </button>
      </div>

      <div
        className="ref-promo-visual"
        onClick={() => onQuickView(slide.product, slide.product.swatches[0])}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.product.id}
            className="ref-promo-photo-box"
            initial={{ opacity: 0, x: 24, scale: 0.94 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -24, scale: 0.94 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <ProductIllustration
              type={slide.product.visualType}
              accentHex={slide.hex}
              size="md"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="ref-promo-dots" role="tablist" aria-label="New launch slides">
        {LAUNCH_SLIDES.map((s, i) => (
          <button
            key={s.titleTop}
            type="button"
            aria-label={`Slide ${i + 1}`}
            className={`ref-promo-dot ${i === idx ? 'active' : ''}`}
            onClick={() => setIdx(i)}
          />
        ))}
      </div>
    </aside>
  );
};
