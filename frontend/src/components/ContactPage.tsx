import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Headphones, Mail, MessageCircle, Send } from 'lucide-react';
import { api } from '../api/client';
import type { SupportTicketRecord } from '../types/store';

interface Props {
  onBack: () => void;
}

export const ContactPage: React.FC<Props> = ({ onBack }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Order Support');
  const [message, setMessage] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState<SupportTicketRecord | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const remote = await api.createTicket({ name, email, topic, message });
    setSubmittedTicket(
      remote ?? {
        id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
        name,
        email,
        topic,
        message,
        status: 'Open',
        createdAt: new Date().toLocaleDateString('en-US'),
      }
    );
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="container pdp-page">
      <button type="button" className="pdp-back-btn" onClick={onBack}>
        <ArrowLeft size={16} />
        <span>Back to Storefront</span>
      </button>

      <div className="pdp-grid">
        <div className="page-shell-card" style={{ padding: 26 }}>
          <span className="kit-kicker">CUSTOMER SUPPORT</span>
          <h1 style={{ margin: '4px 0 8px', fontSize: 26 }}>Contact Us</h1>
          <p style={{ margin: '0 0 20px', fontSize: 14, color: 'var(--ink-muted)' }}>
            Need help with an order, warranty replacement, or device compatibility? Open a support ticket and our team responds within 12 hours.
          </p>

          <div style={{ display: 'grid', gap: 12 }}>
            <div className="order-card" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Mail size={18} color="#dc2626" />
              <div>
                <strong style={{ fontSize: 14 }}>Email Support</strong>
                <span style={{ display: 'block', fontSize: 12, color: 'var(--ink-muted)' }}>
                  support@7primee.store
                </span>
              </div>
            </div>
            <a
              href="https://wa.me/916305854164"
              target="_blank"
              rel="noreferrer"
              className="order-card"
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, textDecoration: 'none', color: 'inherit' }}
            >
              <MessageCircle size={18} color="#22C55E" />
              <div>
                <strong style={{ fontSize: 14 }}>WhatsApp Support</strong>
                <span style={{ display: 'block', fontSize: 12, color: 'var(--ink-muted)' }}>
                  +91 63058 54164
                </span>
              </div>
            </a>
            <a
              href="https://www.instagram.com/7primeemobilestore/"
              target="_blank"
              rel="noreferrer"
              className="order-card"
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, textDecoration: 'none', color: 'inherit' }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
              <div>
                <strong style={{ fontSize: 14 }}>Instagram</strong>
                <span style={{ display: 'block', fontSize: 12, color: 'var(--ink-muted)' }}>
                  @7primeemobilestore
                </span>
              </div>
            </a>
            <div className="order-card" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Headphones size={18} color="#22C55E" />
              <div>
                <strong style={{ fontSize: 14 }}>Warranty Desk</strong>
                <span style={{ display: 'block', fontSize: 12, color: 'var(--ink-muted)' }}>
                  Mon–Sat · 9:00 AM to 7:00 PM IST
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="page-shell-card" style={{ padding: 26 }}>
          {submittedTicket ? (
            <div style={{ textAlign: 'center', padding: '24px 12px' }}>
              <CheckCircle2 size={44} color="#22C55E" style={{ margin: '0 auto 10px' }} />
              <h2 style={{ margin: '0 0 6px' }}>Ticket Created</h2>
              <p style={{ margin: '0 0 14px', fontSize: 14, color: 'var(--ink-muted)' }}>
                Reference <strong>{submittedTicket.id}</strong> ({submittedTicket.topic}) has been logged.
              </p>
              <button
                type="button"
                className="ref-cta-btn"
                onClick={() => setSubmittedTicket(null)}
              >
                Submit Another Ticket
              </button>
            </div>
          ) : (
            <form style={{ display: 'grid', gap: 14 }} onSubmit={handleSubmit}>
              <h2 style={{ margin: 0, fontSize: 20 }}>Open a Support Ticket</h2>
              <label className="field-label">
                Full Name
                <input
                  required
                  className="dark-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Mehta"
                />
              </label>
              <label className="field-label">
                Email Address
                <input
                  required
                  type="email"
                  className="dark-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </label>
              <label className="field-label">
                Topic
                <select
                  className="dark-input"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                >
                  <option value="Order Support">Order Support</option>
                  <option value="Warranty Replacement">Warranty Replacement</option>
                  <option value="Return / Refund">Return / Refund</option>
                  <option value="Compatibility Question">Compatibility Question</option>
                </select>
              </label>
              <label className="field-label">
                Message
                <textarea
                  required
                  rows={4}
                  className="dark-input"
                  style={{ height: 'auto', padding: 12 }}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Include your order ID (e.g. 7P-123456) or phone model..."
                />
              </label>
              <button type="submit" className="ref-cta-btn" style={{ width: '100%' }}>
                <Send size={14} />
                <span>Send Ticket</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
