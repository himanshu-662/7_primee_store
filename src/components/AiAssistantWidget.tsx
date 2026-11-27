import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Send, ShoppingCart, Sparkles, X } from 'lucide-react';
import { PRODUCTS, type Product, type Swatch } from '../data/products';

interface Props {
  onAddToCart: (product: Product, swatch: Swatch) => void;
  onQuickView: (product: Product, swatch: Swatch) => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  recommendations?: Product[];
}

const SUGGESTED_PROMPTS = [
  'Fast charger for iPhone under $50',
  'MagLock case for Galaxy S25',
  'Power bank for laptop & phone',
  'Braided USB-C cable under $25',
];

function matchCatalog(query: string): { text: string; recommendations: Product[] } {
  const q = query.toLowerCase();

  // Extract optional budget ceiling like "under $50" or "below 40"
  const budgetMatch = q.match(/(?:under|below|max|<)\s*\$?\s*(\d+)/);
  const maxPrice = budgetMatch ? Number(budgetMatch[1]) : Infinity;

  let pool = PRODUCTS.filter((p) => p.price <= maxPrice);

  if (q.includes('iphone')) {
    pool = pool.filter((p) => p.devices.includes('iPhone 16 / 15'));
  } else if (q.includes('galaxy') || q.includes('samsung')) {
    pool = pool.filter((p) => p.devices.includes('Galaxy S25 / S24'));
  } else if (q.includes('pixel')) {
    pool = pool.filter((p) => p.devices.includes('Pixel 9'));
  }

  if (q.includes('charger') || q.includes('gan') || q.includes('brick') || q.includes('plug')) {
    pool = pool.filter((p) => p.category === 'Chargers');
  } else if (q.includes('case') || q.includes('aramid') || q.includes('cover')) {
    pool = pool.filter((p) => p.category === 'Cases');
  } else if (q.includes('power bank') || q.includes('battery') || q.includes('qi2') || q.includes('laptop')) {
    pool = pool.filter((p) => p.category === 'Power Banks' || p.id === 'gan-65w-pocket-brick');
  } else if (q.includes('cable') || q.includes('wire') || q.includes('cord')) {
    pool = pool.filter((p) => p.category === 'Cables');
  } else if (q.includes('mount') || q.includes('stand') || q.includes('car') || q.includes('desk')) {
    pool = pool.filter((p) => p.category === 'Mounts & Stands');
  } else if (q.includes('screen') || q.includes('glass')) {
    pool = pool.filter((p) => p.category === 'Screen Protectors');
  } else if (q.includes('earbud') || q.includes('audio') || q.includes('dac')) {
    pool = pool.filter((p) => p.category === 'Audio');
  }

  const top = pool.slice(0, 3);
  if (top.length === 0) {
    return {
      text: `I couldn't find an exact match${maxPrice < Infinity ? ` under $${maxPrice}` : ''}. Here are our most popular picks in the 7 primee catalog:`,
      recommendations: PRODUCTS.slice(0, 2),
    };
  }

  const budgetNote = maxPrice < Infinity ? ` under $${maxPrice}` : '';
  return {
    text: `Found ${top.length} matching ${top.length === 1 ? 'item' : 'items'}${budgetNote} from our catalog:`,
    recommendations: top,
  };
}

export const AiAssistantWidget: React.FC<Props> = ({
  onAddToCart,
  onQuickView,
}) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Ask me for compatible cases, GaN chargers, cables, or power banks by phone model and budget.',
    },
  ]);

  const sendQuery = (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
    };
    const reply = matchCatalog(text);
    const botMsg: ChatMessage = {
      id: `b-${Date.now() + 1}`,
      sender: 'assistant',
      text: reply.text,
      recommendations: reply.recommendations,
    };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  return (
    <>
      <button
        type="button"
        className="ai-fab"
        onClick={() => setOpen((o) => !o)}
        aria-label="Open 7 primee Shopping Assistant"
      >
        <Sparkles size={16} />
        <span>Gear Assistant</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.aside
            className="ai-panel"
            aria-label="7 primee Gear Assistant"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2 }}
          >
            <div className="ai-panel-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Bot size={18} color="#A78BFA" />
                <div>
                  <strong style={{ fontSize: 14, display: 'block' }}>7 primee Gear Assistant</strong>
                  <span style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                    Uses live catalog specs &amp; pricing
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="cmd-close"
                onClick={() => setOpen(false)}
                aria-label="Close assistant"
              >
                <X size={14} />
              </button>
            </div>

            <div className="ai-messages">
              {messages.map((m) => (
                <div key={m.id} className={`ai-msg ai-msg--${m.sender}`}>
                  <p>{m.text}</p>
                  {m.recommendations && (
                    <div className="ai-rec-list">
                      {m.recommendations.map((prod) => (
                        <div key={prod.id} className="ai-rec-card">
                          <div
                            style={{ cursor: 'pointer', minWidth: 0, flex: 1 }}
                            onClick={() => onQuickView(prod, prod.swatches[0])}
                          >
                            <strong>{prod.name}</strong>
                            <span>
                              <span className="ref-price" style={{ fontSize: 12 }}>
                                ${prod.price}
                              </span>{' '}
                              · {prod.specs[0]?.value}
                            </span>
                          </div>
                          <button
                            type="button"
                            className="ai-rec-add"
                            onClick={() => onAddToCart(prod, prod.swatches[0])}
                            aria-label={`Add ${prod.name}`}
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

            <div className="ai-prompts">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="ai-prompt-chip"
                  onClick={() => sendQuery(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form
              className="ai-input-row"
              onSubmit={(e) => {
                e.preventDefault();
                sendQuery(input);
              }}
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about compatibility, watts, budget..."
                aria-label="Ask the gear assistant"
              />
              <button type="submit" className="ai-send-btn" aria-label="Send">
                <Send size={14} />
              </button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
};
