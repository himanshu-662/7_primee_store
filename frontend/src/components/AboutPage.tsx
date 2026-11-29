import React, { useEffect } from 'react';
import { ArrowLeft, BatteryCharging, Layers, ShieldCheck, Truck } from 'lucide-react';

interface Props {
  onBack: () => void;
  onShopNow: () => void;
}

export const AboutPage: React.FC<Props> = ({ onBack, onShopNow }) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="container pdp-page">
      <button type="button" className="pdp-back-btn" onClick={onBack}>
        <ArrowLeft size={16} />
        <span>Back to Storefront</span>
      </button>

      <div className="page-shell-card">
        <div className="page-shell-header">
          <div>
            <span className="kit-kicker">ABOUT 7 PRIMEE</span>
            <h1 style={{ margin: '4px 0 0', fontSize: 28 }}>Hardware Built for Daily Carry</h1>
          </div>
          <button type="button" className="ref-cta-btn" onClick={onShopNow}>
            Shop All Gear
          </button>
        </div>

        <div className="page-shell-body">
          <p style={{ margin: 0, fontSize: 15, color: 'var(--ink-muted)', lineHeight: 1.7 }}>
            7 primee started with a simple frustration: phone cables fray in three months, cheap wall bricks throttle after twenty minutes, and bulky cases ruin how a phone feels in hand. Every product in our catalog is tested for sustained wattage, magnet pull force, and drop protection before it ships.
          </p>

          <div className="admin-kpi-grid" style={{ marginBottom: 0 }}>
            <div className="admin-kpi-card">
              <Layers size={18} color="#f87171" />
              <span>600D Aramid</span>
              <strong>0.9 mm Shells</strong>
            </div>
            <div className="admin-kpi-card">
              <BatteryCharging size={18} color="#22C55E" />
              <span>GaN &amp; Qi2</span>
              <strong>Up to 100W PD</strong>
            </div>
            <div className="admin-kpi-card">
              <ShieldCheck size={18} color="#FACC15" />
              <span>Direct Replacement</span>
              <strong>2-Year Warranty</strong>
            </div>
            <div className="admin-kpi-card">
              <Truck size={18} color="#60A5FA" />
              <span>Dispatch</span>
              <strong>Same-Day before 4 PM</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
