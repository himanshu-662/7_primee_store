import React, { useEffect, useState } from 'react';
import { ArrowLeft, ChevronDown, Search } from 'lucide-react';

interface Props {
  onBack: () => void;
}

const FAQ_ITEMS = [
  {
    q: 'How do I claim the 2-year replacement warranty?',
    a: 'Email support@7primee.store or open a ticket on the Contact page with your order ID and a photo of the fault. Approved claims ship a replacement the same day.',
  },
  {
    q: 'When do orders qualify for free shipping?',
    a: 'All orders above ₹499 ship free across India via tracked express courier. Orders below ₹499 carry a flat ₹79 shipping fee.',
  },
  {
    q: 'What payment methods are supported?',
    a: 'Checkout supports UPI, Credit/Debit cards, and Cash on Delivery (COD).',
  },
  {
    q: 'Are 7 primee GaN chargers safe for MacBooks and iPads?',
    a: 'Yes. The 65W GaN Dual-Port Pocket Brick supports USB-C PD 3.0 and PPS, safely fast-charging laptops, tablets, and phones at the same time.',
  },
  {
    q: 'Do MagLock cases work with Qi2 wireless chargers?',
    a: 'Yes. Every MagLock 600D Aramid Case uses an 18N N52 magnet ring aligned for 15W Qi2 and MagSafe chargers.',
  },
  {
    q: 'How do returns and refunds work?',
    a: 'You can return any accessory within 30 days of delivery. Items returned within 7 days qualify for a prepaid pickup label, and refunds process in 3 to 5 business days.',
  },
];

export const FaqPage: React.FC<Props> = ({ onBack }) => {
  const [query, setQuery] = useState('');
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const filtered = FAQ_ITEMS.filter(
    (item) =>
      item.q.toLowerCase().includes(query.toLowerCase()) ||
      item.a.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="container pdp-page">
      <button type="button" className="pdp-back-btn" onClick={onBack}>
        <ArrowLeft size={16} />
        <span>Back to Storefront</span>
      </button>

      <div className="page-shell-card" style={{ padding: 26 }}>
        <span className="kit-kicker">KNOWLEDGE BASE</span>
        <h1 style={{ margin: '4px 0 14px', fontSize: 26 }}>Frequently Asked Questions</h1>

        <div className="ref-search-wrap" style={{ maxWidth: 420, marginBottom: 20 }}>
          <Search size={15} />
          <input
            className="ref-search-input"
            placeholder="Search warranty, shipping, Qi2, returns..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="pdp-faqs">
          {filtered.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="faq-item">
                <button
                  type="button"
                  className="faq-trigger"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={14}
                    style={{
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.15s',
                    }}
                  />
                </button>
                {isOpen && <p className="faq-answer">{item.a}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
