import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Navigation,
  PackageCheck,
  Truck,
  XCircle,
} from 'lucide-react';
import type { AuthUser, DeliveryAssignmentRecord } from '../types/store';
import { api } from '../api/client';
import { formatINR } from '../utils/currency';

interface Props {
  user: AuthUser;
  onBack: () => void;
}

export const DeliveryPartnerDashboard: React.FC<Props> = ({ user, onBack }) => {
  const [deliveries, setDeliveries] = useState<DeliveryAssignmentRecord[]>([]);
  const [proofById, setProofById] = useState<Record<string, string>>({});
  const [reasonById, setReasonById] = useState<Record<string, string>>({});
  const [codById, setCodById] = useState<Record<string, boolean>>({});
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    api.getDeliveries().then((list) => {
      if (list) setDeliveries(list);
    });
  }, []);

  const deliveredCount = deliveries.filter((d) => d.status === 'Delivered').length;
  const activeCount = deliveries.filter(
    (d) => d.status === 'Assigned' || d.status === 'Out for Delivery'
  ).length;
  const codTotal = deliveries
    .filter((d) => d.codCollected)
    .reduce((sum, d) => sum + d.orderTotal, 0);

  const handleUpdate = async (
    delivery: DeliveryAssignmentRecord,
    nextStatus: 'Out for Delivery' | 'Delivered' | 'Failed'
  ) => {
    setStatusMsg('');
    const res = await api.updateDelivery(delivery.id, {
      status: nextStatus,
      codCollected: codById[delivery.id] ?? delivery.codCollected,
      proofNote: proofById[delivery.id] ?? delivery.proofNote,
      failureReason: reasonById[delivery.id] ?? delivery.failureReason,
    });
    if (res.error || !res.data?.delivery) {
      setStatusMsg(res.error || 'Could not update delivery');
      return;
    }
    setDeliveries((prev) =>
      prev.map((d) => (d.id === delivery.id ? res.data!.delivery : d))
    );
    setStatusMsg(`Delivery ${delivery.orderId} updated to ${nextStatus}`);
  };

  return (
    <div className="container pdp-page">
      <button type="button" className="pdp-back-btn" onClick={onBack}>
        <ArrowLeft size={16} />
        <span>Back to Storefront</span>
      </button>

      <div className="page-shell-card">
        <div className="page-shell-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Truck size={22} color="#A78BFA" />
            <div>
              <h1 style={{ margin: 0, fontSize: 24 }}>Delivery Partner Portal</h1>
              <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                {user.name} · {user.email} · Assigned Deliveries Only
              </span>
            </div>
          </div>
          <span className="status-pill ok">DELIVERY PARTNER</span>
        </div>

        <div className="admin-kpi-grid" style={{ padding: '18px 24px 0' }}>
          <div className="admin-kpi-card">
            <span>Assigned Active</span>
            <strong>{activeCount}</strong>
          </div>
          <div className="admin-kpi-card">
            <span>Completed Deliveries</span>
            <strong>{deliveredCount}</strong>
          </div>
          <div className="admin-kpi-card">
            <span>Total Assigned</span>
            <strong>{deliveries.length}</strong>
          </div>
          <div className="admin-kpi-card">
            <span>COD Collected</span>
            <strong>{formatINR(codTotal)}</strong>
          </div>
        </div>

        {statusMsg && (
          <div style={{ padding: '12px 24px 0', fontSize: 13, color: '#22C55E', fontWeight: 600 }}>
            {statusMsg}
          </div>
        )}

        <div className="page-shell-body">
          {deliveries.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 32, color: 'var(--ink-muted)' }}>
              <PackageCheck size={34} style={{ opacity: 0.4, marginBottom: 8 }} />
              <p style={{ margin: 0 }}>No deliveries are currently assigned to your account.</p>
            </div>
          ) : (
            deliveries.map((d) => {
              const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                d.deliveryAddress
              )}`;
              return (
                <div key={d.id} className="order-card" style={{ gap: 10 }}>
                  <div className="order-card-head">
                    <div>
                      <strong>
                        {d.orderId} · {d.customerName}
                      </strong>
                      <span style={{ fontSize: 12, color: 'var(--ink-muted)', display: 'block' }}>
                        Payment: {d.paymentMethod} · Amount: {formatINR(d.orderTotal)} · Updated:{' '}
                        {d.updatedAt}
                      </span>
                    </div>
                    <span
                      className={`status-pill ${
                        d.status === 'Delivered'
                          ? 'ok'
                          : d.status === 'Failed'
                          ? 'warn'
                          : 'ok'
                      }`}
                    >
                      {d.status}
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                      <MapPin size={14} color="#A78BFA" />
                      <span>{d.deliveryAddress}</span>
                    </div>
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-glass"
                      style={{ height: 32, fontSize: 12, textDecoration: 'none' }}
                    >
                      <Navigation size={12} style={{ marginRight: 5 }} />
                      Navigate
                    </a>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                      gap: 8,
                    }}
                  >
                    <input
                      className="dark-input"
                      placeholder="Delivery proof note (OTP / photo ref / handed to)..."
                      value={proofById[d.id] ?? d.proofNote}
                      onChange={(e) =>
                        setProofById((prev) => ({ ...prev, [d.id]: e.target.value }))
                      }
                    />
                    <input
                      className="dark-input"
                      placeholder="Failure reason (required if Failed)..."
                      value={reasonById[d.id] ?? d.failureReason}
                      onChange={(e) =>
                        setReasonById((prev) => ({ ...prev, [d.id]: e.target.value }))
                      }
                    />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    {d.paymentMethod === 'COD' && (
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                        <input
                          type="checkbox"
                          checked={codById[d.id] ?? d.codCollected}
                          onChange={(e) =>
                            setCodById((prev) => ({ ...prev, [d.id]: e.target.checked }))
                          }
                        />
                        <span>COD Cash Collected ({formatINR(d.orderTotal)})</span>
                      </label>
                    )}

                    <div style={{ display: 'flex', gap: 8, marginLeft: 'auto', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn-glass"
                        style={{ height: 32, fontSize: 12 }}
                        onClick={() => handleUpdate(d, 'Out for Delivery')}
                      >
                        Out for Delivery
                      </button>
                      <button
                        type="button"
                        className="ref-cta-btn"
                        style={{ height: 32, fontSize: 12 }}
                        onClick={() => handleUpdate(d, 'Delivered')}
                      >
                        <CheckCircle2 size={12} />
                        <span>Mark Delivered</span>
                      </button>
                      <button
                        type="button"
                        className="btn-glass"
                        style={{ height: 32, fontSize: 12 }}
                        onClick={() => handleUpdate(d, 'Failed')}
                      >
                        <XCircle size={12} style={{ marginRight: 4 }} />
                        Mark Failed
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
