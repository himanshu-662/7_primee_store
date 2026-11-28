import React from 'react';
import { ArrowUpRight, Cpu, Laptop, Smartphone } from 'lucide-react';
import type { DeviceFilter } from '../data/products';

interface Props {
  activeDevice: DeviceFilter;
  onSelectDevice: (device: DeviceFilter) => void;
}

const DEVICE_CARDS: {
  device: Exclude<DeviceFilter, 'All Devices'>;
  subtitle: string;
  count: string;
  icon: React.ReactNode;
}[] = [
  {
    device: 'iPhone 16 / 15',
    subtitle: 'MagLock cases, Qi2 banks & 9H glass',
    count: '10 items',
    icon: <Smartphone size={20} />,
  },
  {
    device: 'Galaxy S25 / S24',
    subtitle: 'PPS fast chargers, aramid & clear shells',
    count: '9 items',
    icon: <Smartphone size={20} />,
  },
  {
    device: 'Pixel 9',
    subtitle: 'Qi2 docks, 30W cubes & impact cases',
    count: '8 items',
    icon: <Cpu size={20} />,
  },
  {
    device: 'USB-C Universal',
    subtitle: '65W GaN bricks, 240W cables & 20K banks',
    count: '7 items',
    icon: <Laptop size={20} />,
  },
];

export const ShopByDevice: React.FC<Props> = ({ activeDevice, onSelectDevice }) => {
  return (
    <section className="device-strip container" aria-label="Shop by device">
      <div className="strip-header">
        <div>
          <div className="section-kicker">Compatibility</div>
          <h2 className="strip-title">Shop by device</h2>
        </div>
        {activeDevice !== 'All Devices' && (
          <button
            type="button"
            className="text-link-btn"
            onClick={() => onSelectDevice('All Devices')}
          >
            Show all devices
          </button>
        )}
      </div>

      <div className="device-grid">
        {DEVICE_CARDS.map((card) => {
          const isActive = activeDevice === card.device;
          return (
            <button
              key={card.device}
              type="button"
              className={`device-card ${isActive ? 'active' : ''}`}
              onClick={() => {
                onSelectDevice(isActive ? 'All Devices' : card.device);
                document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <div className="device-card-top">
                <span className="device-icon">{card.icon}</span>
                <ArrowUpRight size={16} className="device-arrow" />
              </div>
              <div className="device-card-body">
                <strong>{card.device}</strong>
                <span>{card.subtitle}</span>
              </div>
              <div className="device-card-count">{card.count}</div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
