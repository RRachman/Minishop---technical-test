import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { getOrderById } from '../../core/services/orderService';
import type { Order } from '../../core/types/order';
import { formatDateTime, formatRupiah } from '../../core/utils/format';

interface OrderDetailModalProps {
  orderId: number | null;
  onClose: () => void;
}

export function OrderDetailModal({ orderId, onClose }: OrderDetailModalProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(Boolean(orderId));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) return;

    let active = true;

    getOrderById(orderId)
      .then((data) => {
        if (!active) return;
        setOrder(data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : 'Gagal memuat detail order.',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderId]);

  useEffect(() => {
    if (!orderId) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [orderId, onClose]);

  if (!orderId) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-detail-title"
    >
      <div
        className="modal-panel modal-panel-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="order-detail-title">
            {order ? `Detail Order ${order.order_number}` : 'Detail Order'}
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Tutup detail order"
          >
            <X size={18} />
          </button>
        </div>

        <div className="order-detail-body">
          {loading ? (
            <p className="muted">Memuat detail order...</p>
          ) : error ? (
            <p className="error-text">{error}</p>
          ) : order ? (
            <>
              <dl className="order-meta-grid">
                <div className="order-meta-item">
                  <dt>Customer</dt>
                  <dd>{order.customer_name}</dd>
                </div>
                <div className="order-meta-item">
                  <dt>Tanggal</dt>
                  <dd>{formatDateTime(order.created_at)}</dd>
                </div>
                <div className="order-meta-item">
                  <dt>Status</dt>
                  <dd>
                    <span className="status-pill">{order.status}</span>
                  </dd>
                </div>
                <div className="order-meta-item">
                  <dt>Total</dt>
                  <dd>
                    <strong>{formatRupiah(order.total_amount)}</strong>
                  </dd>
                </div>
              </dl>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Produk</th>
                      <th className="num">Harga</th>
                      <th className="num">Qty</th>
                      <th className="num">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items?.map((item) => (
                      <tr key={item.id}>
                        <td>{item.product_name}</td>
                        <td className="num">{formatRupiah(item.price)}</td>
                        <td className="num">{item.quantity}</td>
                        <td className="num">{formatRupiah(item.subtotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <th colSpan={3} className="num">
                        Total Order
                      </th>
                      <th className="num">{formatRupiah(order.total_amount)}</th>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
