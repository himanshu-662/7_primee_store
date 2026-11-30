import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Send, ShoppingCart, Sparkles, X } from 'lucide-react';
import { PRODUCTS, type Product, type Swatch } from '../data/products';
import { formatINR } from '../utils/currency';

interface Props {
  onQuickView: (product: Product, swatch: Swatch) => void;
  onAddToCart: (product: Product, swatch: Swatch) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  products?: Product[];
}

const QUICK_PROMPTS = [
  'Fast charger for iPhone under ₹2,000',
  'Best MagSafe case',
  '100W power bank for laptop',
  'Braided gaming cable',
];

function buildCatalogReply(query: string): { text: string; products: Product[] } {
  const q = query.toLowerCase();

  // Budget parsing (e.g. "under 2000" or "under ₹2,000")
  const budgetMatch = q.match(/under\s*₹?\s*([\d,]+)/);
  const maxPrice = budgetMatch ? Number(budgetMatch[1].replace(/,/g, '')) : Infinity;

  let matches = PRODUCTS.filter((p) => p.price <= maxPrice);

  if (q.includes('charger') || q.includes('gan') || q.includes('brick') || q.includes('fast')) {
    matches = matches.filter((p) => p.category === 'Chargers');
  } else if (q.includes('case') || q.includes('cover') || q.includes('aramid')) {
    matches = matches.filter((p) => p.category === 'Cases');
  } else if (q.includes('power bank') || q.includes('battery') || q.includes('laptop')) {
    matches = matches.filter((p) => p.category === 'Power Banks');
  } else if (q.includes('cable') || q.includes('gaming') || q.includes('wire')) {
    matches = matches.filter((p) => p.category === 'Cables');
  } else if (q.includes('earbud') || q.includes('audio') || q.includes('dac')) {
    matches = matches.filter((p) => p.category === 'Audio');
  } else if (q.includes('mount') || q.includes('stand') || q.includes('car') || q.includes('desk')) {
    matches = matches.filter((p) => p.category === 'Mounts & Stands');
  }

  if (q.includes('iphone')) {
    const iphoneMatches = matches.filter((p) => p.devices.includes('iPhone 16 / 15'));
    if (iphoneMatches.length > 0) matches = iphoneMatches;
  } else if (q.includes('galaxy') || q.includes('samsung')) {
    const samsungMatches = matches.filter((p) => p.devices.includes('Galaxy S25 / S24'));
    if (samsungMatches.length > 0) matches = samsungMatches;
  }

  const picked = matches.slice(0, 3);
  if (picked.length === 0) {
    return {
      text: 'No exact match for that filter in our current 12-SKU catalog. Here are our top-rated essentials instead:',
      products: PRODUCTS.slice(0, 2),
    };
  }

  return {
    text: `Here are ${picked.length} matching in-stock items from 7 primee:`,
    products: picked,
  };
}

export const AIAssistantDrawer: React.FC<Props> = ({ onQuickView, onAddToCart }) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const boundsRef = useRef<HTMLDivElement>(null);
  const didDragRef = useRef(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Ask me for phone-specific cases, GaN chargers by wattage or budget in ₹, or cable recommendations.',
    },
  ]);

  const sendQuery = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const reply = buildCatalogReply(trimmed);
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: trimmed },
      { id: `a-${Date.now() + 1}`, role: 'assistant', text: reply.text, products: reply.products },
    ]);
    setInput('');
  };

  return (
    <>
      <div ref={boundsRef} className="ai-fab-bounds" aria-hidden="false">
        <motion.button
          type="button"
          className="ai-fab"
          drag
          dragConstraints={boundsRef}
          dragElastic={0.05}
          dragMomentum={false}
          whileDrag={{ scale: 1.05, cursor: 'grabbing' }}
          onDragStart={() => {
            didDragRef.current = true;
          }}
          onDragEnd={() => {
            window.setTimeout(() => {
              didDragRef.current = false;
            }, 80);
          }}
          onClick={() => {
            if (!didDragRef.current) setOpen(true);
          }}
          aria-label="Open 7 primee shopping assistant (drag to move)"
          title="Drag to move · Click to ask 7p AI"
        >
          <Sparkles size={16} />
          <span>Ask 7p AI</span>
        </motion.button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="drawer-overlay"
            onClick={() => setOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Shopping assistant"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.aside
              className="drawer"
              onClick={(e) => e.stopPropagation()}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            >
              <div className="drawer-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                  <Bot size={18} color="#dc2626" />
                  <span>7 primee Assistant</span>
                </div>
                <button
                  type="button"
                  className="modal-close"
                  style={{ position: 'static' }}
                  onClick={() => setOpen(false)}
                  aria-label="Close assistant"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="drawer-body">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`ai-msg ${msg.role === 'user' ? 'ai-msg--user' : 'ai-msg--bot'}`}
                  >
                    <p style={{ margin: 0, fontSize: 13 }}>{msg.text}</p>
                    {msg.products && (
                      <div className="ai-products">
                        {msg.products.map((p) => (
                          <div key={p.id} className="ai-product-chip">
                            <div
                              style={{ cursor: 'pointer', flex: 1 }}
                              onClick={() => {
                                onQuickView(p, p.swatches[0]);
                                setOpen(false);
                              }}
                            >
                              <strong>{p.name}</strong>
                              <span>
                                {formatINR(p.price)} · {p.specs[0]?.value}
                              </span>
                            </div>
                            <button
                              type="button"
                              className="ref-circle-btn"
                              aria-label={`Add ${p.name} to cart`}
                              onClick={() => onAddToCart(p, p.swatches[0])}
                            >
                              <ShoppingCart size={13} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="drawer-footer">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {QUICK_PROMPTS.map((qp) => (
                    <button
                      key={qp}
                      type="button"
                      className="cmd-chip"
                      onClick={() => sendQuery(qp)}
                    >
                      {qp}
                    </button>
                  ))}
                </div>

                <form
                  className="promo-row"
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendQuery(input);
                  }}
                >
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about chargers, cases, compatibility..."
                  />
                  <button type="submit" className="ref-cta-btn" style={{ height: 38, padding: '0 14px' }}>
                    <Send size={14} />
                  </button>
                </form>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
