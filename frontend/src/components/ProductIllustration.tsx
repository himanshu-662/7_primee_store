import React from 'react';
import type { Product } from '../data/products';

interface Props {
  type: Product['visualType'];
  accentHex: string;
  size?: 'sm' | 'md' | 'lg';
  imageUrl?: string;
}

const IMAGE_MAP: Record<Product['visualType'], { src: string; alt: string }> = {
  'case-aramid': {
    src: '/images/case-aramid.jpg',
    alt: 'MagLock 600D Aramid Case',
  },
  'case-clear': {
    src: '/images/case-aramid.jpg',
    alt: 'ClearFlex Impact Case',
  },
  'charger-65w': {
    src: '/images/charger-65w.jpg',
    alt: '65W GaN Dual-Port Pocket Brick',
  },
  'charger-30w': {
    src: '/images/charger-65w.jpg',
    alt: '30W Mini GaN Travel Cube',
  },
  'powerbank-qi2': {
    src: '/images/powerbank-qi2.jpg',
    alt: '10K Qi2 Magnetic Power Bank',
  },
  'powerbank-20k': {
    src: '/images/powerbank-qi2.jpg',
    alt: '20K Laptop + Phone Power Station',
  },
  'cable-240w': {
    src: '/images/cable-240w.jpg',
    alt: '240W Aramid-Braided USB-C Cable',
  },
  'cable-90deg': {
    src: '/images/cable-240w.jpg',
    alt: 'Right-Angle Gaming USB-C Cable',
  },
  'mount-desk': {
    src: '/images/mount-desk.jpg',
    alt: 'Alloy Desk Dock (Qi2 15W)',
  },
  'mount-car': {
    src: '/images/mount-desk.jpg',
    alt: 'Zero-Wobble MagSafe Car Vent Mount',
  },
  'screen-armor': {
    src: '/images/case-aramid.jpg',
    alt: 'Sapphire-Coated 9H Screen Armor',
  },
  'audio-dac': {
    src: '/images/audio-dac.jpg',
    alt: 'USB-C DAC Earbuds (Hi-Res)',
  },
};

export const ProductIllustration: React.FC<Props> = ({
  type,
  accentHex,
  size = 'md',
  imageUrl,
}) => {
  const { src, alt } = IMAGE_MAP[type];
  const dim = size === 'sm' ? 56 : size === 'lg' ? 210 : 152;
  const resolvedSrc = imageUrl
    ? imageUrl.startsWith('http') || imageUrl.startsWith('data:') || imageUrl.startsWith('/uploads')
      ? imageUrl
      : `${import.meta.env.BASE_URL}${imageUrl.replace(/^\//, '')}`
    : `${import.meta.env.BASE_URL}${src.replace(/^\//, '')}`;

  return (
    <div
      className={`product-photo-frame product-photo-frame--${size}`}
      style={{
        width: size === 'md' ? '100%' : dim,
        height: size === 'md' ? '100%' : dim,
      }}
    >
      <img
        src={resolvedSrc}
        alt={alt}
        className="product-photo-img"
        loading="lazy"
      />
      <span
        className="product-photo-tint"
        style={{ backgroundColor: accentHex }}
        aria-hidden="true"
      />
    </div>
  );
};
