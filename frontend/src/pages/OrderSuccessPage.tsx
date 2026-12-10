import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import type { Order } from '../core/types/order';
import { formatDateTime, formatRupiah } from '../core/utils/format';

interface LocationState {
  order?: Order;
}

export function OrderSuccessPage() {
  const location = useLocation();
  const order = (location.state as LocationState | null)?.order;

  if (!order) {
    return (
      <main className="container page-content">
        <div className="state-box">
          <p className="muted">Data konfirmasi order tidak ditemukan.</p>
          <Link to="/" className="btn btn-primary">
            <ArrowLeft size={16} />
            <span>Kembali ke Katalog</span>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container page-content">
      <section className="order-success-card">
        <div className="order-success-header">
          <CheckCircle2 size={32} className="success-icon" />
          <div>
            <h1>Order Berhasil</h1>
            <p className="muted">
              Terima kasih, pesanan Anda telah dicatat dan stok telah diperbarui.
            </p>
          </div>
        </div>

        <dl className="order-meta-grid">
          <div className="order-meta-item">
            <dt>Nomor Order</dt>
            <dd className="mono">{order.order_number}</dd>
          </div>
          <div className="order-meta-item">
            <dt>Nama Pemesan</dt>
            <dd>{order.customer_name}</dd>
          </div>
          <div className="order-meta-item">
            <dt>Waktu Order</dt>
            <dd>{formatDateTime(order.created_at)}</dd>
          </div>
          <div className="order-meta-item">
            <dt>Status</dt>
            <dd>
              <span className="status-pill">{order.status}</span>
            </dd>
          </div>
        </dl>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Produk</th>
                <th className="num">Harga Satuan</th>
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
                  Total Pembayaran
                </th>
                <th className="num">{formatRupiah(order.total_amount)}</th>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="order-success-footer">
          <Link to="/" className="btn btn-primary">
            <ArrowLeft size={16} />
            <span>Kembali ke Katalog</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
