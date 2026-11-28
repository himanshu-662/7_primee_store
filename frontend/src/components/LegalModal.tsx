import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

export type LegalPageId =
  | 'privacy'
  | 'terms'
  | 'returns'
  | 'shipping'
  | 'warranty'
  | 'cookies';

interface Props {
  activePage: LegalPageId | null;
  onSelectPage: (page: LegalPageId) => void;
  onClose: () => void;
}

const LEGAL_PAGES: Record<
  LegalPageId,
  { title: string; updated: string; sections: { heading: string; body: string }[] }
> = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'Effective November 1, 2026',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'When you place an order or join our restock list on 7 primee, we collect your name, email address, shipping address, and order details. Payment card numbers are processed by our payment provider and are never stored on our servers.',
      },
      {
        heading: 'How We Use Your Data',
        body: 'We use your contact and shipping details strictly to fulfill orders, send tracking updates, handle warranty replacements, and answer support requests. We do not sell or rent customer lists to third-party brokers.',
      },
      {
        heading: 'Your Rights & Deletion',
        body: 'You can request a copy of your order data or ask us to delete your account records at any time by emailing support@7primee.store.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    updated: 'Effective November 1, 2026',
    sections: [
      {
        heading: 'Orders & Pricing',
        body: 'All prices on 7 primee are listed in Indian Rupees (INR, ₹) inclusive of applicable taxes. Promotional codes such as PRIME10 apply once per order at checkout and cannot be combined with bundle discounts.',
      },
      {
        heading: 'Product Compatibility',
        body: 'Please confirm your phone model before completing checkout. Each product page lists supported devices and wattage ratings tested by our hardware team.',
      },
      {
        heading: 'Limitation of Liability',
        body: '7 primee accessories are backed by our two-year replacement warranty. Our maximum liability for any claim is limited to the purchase price of the product.',
      },
    ],
  },
  returns: {
    title: 'Return & Refund Policy',
    updated: 'Effective November 1, 2026',
    sections: [
      {
        heading: '30-Day Trial & 7-Day Easy Returns',
        body: 'You can return any 7 primee accessory within 30 days of delivery for a full refund to your original payment method. Items returned within 7 days qualify for a prepaid return label.',
      },
      {
        heading: 'Condition Requirements',
        body: 'Returned cases, chargers, and cables should be free from intentional damage and include the original USB-C cable or alignment tray if supplied in the box.',
      },
      {
        heading: 'Refund Timeline',
        body: 'Once our warehouse receives your return, refunds are issued within 3 to 5 business days.',
      },
    ],
  },
  shipping: {
    title: 'Shipping Policy',
    updated: 'Effective November 1, 2026',
    sections: [
      {
        heading: 'Same-Day Dispatch',
        body: 'Orders placed before 4:00 PM local warehouse time ship the same business day. Weekend orders ship first thing Monday morning.',
      },
      {
        heading: 'Rates & Free Shipping',
        body: 'Orders over ₹499 ship free via tracked express courier. Orders under ₹499 carry a flat ₹79 shipping fee.',
      },
      {
        heading: 'Lost or Damaged Parcels',
        body: 'If tracking stalls for more than 5 business days or your parcel arrives damaged, contact support@7primee.store with your order ID for an immediate reshipment.',
      },
    ],
  },
  warranty: {
    title: '2-Year Warranty',
    updated: 'Effective November 1, 2026',
    sections: [
      {
        heading: 'What Is Covered',
        body: 'Every 7 primee case, GaN charger, power bank, and braided cable is covered for 24 months against frayed jackets, loose magnets, port failure, and abnormal battery wear.',
      },
      {
        heading: 'How to Claim',
        body: 'Email support@7primee.store with your order number and a clear photo or short clip of the fault. Approved claims ship a replacement unit the same day without requiring you to mail the broken part back first.',
      },
    ],
  },
  cookies: {
    title: 'Cookie Policy',
    updated: 'Effective November 1, 2026',
    sections: [
      {
        heading: 'Essential Storage',
        body: 'We use local browser storage and essential session cookies to remember items in your bag, saved wishlist picks, and applied promo codes.',
      },
      {
        heading: 'Managing Preferences',
        body: 'You can clear cookies or disable local storage in your browser settings at any time. Disabling essential storage may reset your shopping bag between visits.',
      },
    ],
  },
};

const PAGE_TABS: { id: LegalPageId; label: string }[] = [
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'terms', label: 'Terms of Service' },
  { id: 'returns', label: 'Returns & Refunds' },
  { id: 'shipping', label: 'Shipping Policy' },
  { id: 'warranty', label: '2-Year Warranty' },
  { id: 'cookies', label: 'Cookie Policy' },
];

export const LegalModal: React.FC<Props> = ({
  activePage,
  onSelectPage,
  onClose,
}) => {
  const doc = activePage ? LEGAL_PAGES[activePage] : null;

  return (
    <AnimatePresence>
      {activePage && doc && (
        <motion.div
          className="overlay"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={doc.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <motion.div
            className="legal-modal"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2 }}
          >
            <div className="legal-modal-header">
              <div>
                <h2 style={{ margin: 0, fontSize: 22 }}>{doc.title}</h2>
                <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{doc.updated}</span>
              </div>
              <button
                type="button"
                className="modal-close"
                style={{ position: 'static' }}
                onClick={onClose}
                aria-label="Close legal page"
              >
                <X size={16} />
              </button>
            </div>

            <div className="legal-tabs" role="tablist" aria-label="Legal documents">
              {PAGE_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={tab.id === activePage}
                  className={`mini-tab ${tab.id === activePage ? 'active' : ''}`}
                  onClick={() => onSelectPage(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="legal-body">
              {doc.sections.map((sec) => (
                <section key={sec.heading} className="legal-section">
                  <h3>{sec.heading}</h3>
                  <p>{sec.body}</p>
                </section>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
