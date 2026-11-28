import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import {
  CATEGORIES,
  DEVICE_FILTERS,
  type Category,
  type DeviceFilter,
} from '../data/products';

interface Props {
  activeCategory: Category;
  onSelectCategory: (cat: Category) => void;
  onSelectDevice: (dev: DeviceFilter) => void;
}

export const MegaMenu: React.FC<Props> = ({
  activeCategory,
  onSelectCategory,
  onSelectDevice,
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <div className="megamenu-wrap" ref={ref}>
      <button
        type="button"
        className={`ref-nav-link megamenu-trigger ${open ? 'active' : ''}`}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span>Categories</span>
        <ChevronDown
          size={14}
          style={{
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.16s ease',
          }}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="megamenu-panel"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
          >
            <div className="megamenu-col">
              <div className="megamenu-heading">Shop by Category</div>
              <div className="megamenu-links">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`megamenu-item ${activeCategory === cat ? 'active' : ''}`}
                    onClick={() => {
                      onSelectCategory(cat);
                      setOpen(false);
                      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    <span>{cat}</span>
                    <ArrowRight size={13} />
                  </button>
                ))}
              </div>
            </div>

            <div className="megamenu-col">
              <div className="megamenu-heading">Compatibility</div>
              <div className="megamenu-links">
                {DEVICE_FILTERS.map((dev) => (
                  <button
                    key={dev}
                    type="button"
                    className="megamenu-item"
                    onClick={() => {
                      onSelectDevice(dev);
                      setOpen(false);
                      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    <span>{dev}</span>
                    <ArrowRight size={13} />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
