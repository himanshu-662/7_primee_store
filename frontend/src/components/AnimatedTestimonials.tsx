import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Star } from 'lucide-react';
import { PRODUCTS, type Product, type Swatch } from '../data/products';
import { formatINR } from '../utils/currency';

interface Props {
  onQuickView: (product: Product, swatch: Swatch) => void;
}

const TESTIMONIALS = [
  {
    name: 'Rohan Kulkarni',
    role: 'iPhone 16 Pro · Verified Buyer',
    quote:
      'Dropped my phone onto concrete outside a cafe. Zero marks on the bezel and the magnets still snap hard onto my car mount.',
    product: PRODUCTS[0],
    image: '/images/case-aramid.jpg',
  },
  {
    name: 'Maya Thomas',
    role: 'MacBook Air + Pixel 9 · Verified Buyer',
    quote:
      'Replaced two separate chargers in my backpack. Runs my laptop and tops up my phone at the same time without getting hot.',
    product: PRODUCTS[1],
    image: '/images/charger-65w.jpg',
  },
  {
    name: 'Devon Sharma',
    role: 'Frequent Flyer · Verified Buyer',
    quote:
      'Fits right below the camera bump with no overhang. The 30W USB-C port is fast enough to rescue a dead battery before a flight.',
    product: PRODUCTS[2],
    image: '/images/powerbank-qi2.jpg',
  },
  {
    name: 'Ananya Verma',
    role: 'Desk Setup · Verified Buyer',
    quote:
      'The 420g weighted base actually stays put when I lift my phone off with one hand. Looks clean next to my monitor.',
    product: PRODUCTS[6],
    image: '/images/mount-desk.jpg',
  },
];

export const AnimatedTestimonials: React.FC<Props> = ({ onQuickView }) => {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 6000);
    return () => window.clearInterval(id);
  }, []);

  const handlePrev = () => {
    setActive((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  const handleNext = () => {
    setActive((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  const current = TESTIMONIALS[active];

  return (
    <section className="container ref-testimonials-section" aria-label="Customer reviews">
      <div className="ref-testimonials-card">
        {/* Left: 3D Stacked Product Image Carousel */}
        <div className="ref-testi-visuals">
          <div className="ref-testi-stack">
            <AnimatePresence mode="popLayout">
              {TESTIMONIALS.map((item, idx) => {
                const isCurrent = idx === active;
                const offset = (idx - active + TESTIMONIALS.length) % TESTIMONIALS.length;
                const rotate = isCurrent ? 0 : offset % 2 === 0 ? 6 : -6;
                return (
                  <motion.div
                    key={item.name}
                    className="ref-testi-photo"
                    initial={{ opacity: 0, scale: 0.9, rotate }}
                    animate={{
                      opacity: isCurrent ? 1 : 0.45,
                      scale: isCurrent ? 1 : 0.92 - offset * 0.03,
                      zIndex: isCurrent ? 10 : TESTIMONIALS.length - offset,
                      y: isCurrent ? 0 : offset * 8,
                      rotate,
                    }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                    onClick={() => onQuickView(item.product, item.product.swatches[0])}
                  >
                    <img
                      src={`${import.meta.env.BASE_URL}${item.image.replace(/^\//, '')}`}
                      alt={item.product.name}
                    />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Animated Quote & Controls */}
        <div className="ref-testi-content">
          <div className="ref-testi-kicker">
            <Star size={14} fill="#FACC15" color="#FACC15" />
            <span>VERIFIED FIELD NOTES · 4.9 / 5.0</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <p className="ref-testi-quote">“{current.quote}”</p>
              <div className="ref-testi-author">
                <strong>{current.name}</strong>
                <span>{current.role}</span>
              </div>

              <button
                type="button"
                className="ref-testi-product-link"
                onClick={() => onQuickView(current.product, current.product.swatches[0])}
              >
                Inspect {current.product.name} ({formatINR(current.product.price)})
              </button>
            </motion.div>
          </AnimatePresence>

          <div className="ref-testi-controls">
            <button
              type="button"
              className="ref-testi-nav"
              onClick={handlePrev}
              aria-label="Previous review"
            >
              <ArrowLeft size={16} />
            </button>
            <button
              type="button"
              className="ref-testi-nav"
              onClick={handleNext}
              aria-label="Next review"
            >
              <ArrowRight size={16} />
            </button>
            <span className="ref-testi-counter">
              0{active + 1} / 0{TESTIMONIALS.length}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
