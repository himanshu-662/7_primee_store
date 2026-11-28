import React from 'react';
import { motion } from 'framer-motion';
import {
  BatteryCharging,
  Cable,
  Car,
  Headphones,
  Layers,
  Shield,
  Smartphone,
  Zap,
} from 'lucide-react';
import type { Category } from '../data/products';

interface Props {
  categories: Category[];
  active: Category;
  onSelect: (cat: Category) => void;
}

const ICONS: Record<Category, React.ReactNode> = {
  All: <Layers size={15} />,
  Cases: <Smartphone size={15} />,
  Chargers: <Zap size={15} />,
  'Power Banks': <BatteryCharging size={15} />,
  Cables: <Cable size={15} />,
  'Mounts & Stands': <Car size={15} />,
  'Screen Protectors': <Shield size={15} />,
  Audio: <Headphones size={15} />,
};

export const CategoryDock: React.FC<Props> = ({ categories, active, onSelect }) => {
  return (
    <div className="dock-scroll" role="tablist" aria-label="Product categories">
      <div className="magnetic-dock">
        {categories.map((cat) => {
          const isActive = active === cat;
          return (
            <motion.button
              key={cat}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`dock-item ${isActive ? 'active' : ''}`}
              onClick={() => onSelect(cat)}
              whileHover={{ y: -2, scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 420, damping: 25 }}
            >
              {isActive && (
                <motion.span
                  layoutId="activeDockPill"
                  className="dock-active-bg"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <span className="dock-item-inner">
                {ICONS[cat]}
                <span>{cat}</span>
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
