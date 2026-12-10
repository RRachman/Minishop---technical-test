import { useCallback, useEffect, useMemo, useState } from 'react';
import type { LegacyColumnDef } from '@tanstack/react-table/legacy';
import { Eye } from 'lucide-react';
import { getOrders } from '../core/services/orderService';
import type { Order } from '../core/types/order';
import { formatDateTime, formatRupiah } from '../core/utils/format';
import { DataTable } from '../components/ui/DataTable';
import { TableSkeleton } from '../components/ui/Skeleton';
import { OrderDetailModal } from '../components/admin/OrderDetailModal';

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    getOrders()
      .then((data) => {
        if (!active) return;
        setOrders(data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : 'Gagal memuat daftar order.',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadToken]);

  const handleRetry = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadToken((prev) => prev + 1);
  }, []);

  const columns = useMemo<LegacyColumnDef<Order, unknown>[]>(
    () => [
      {
        accessorKey: 'order_number',
        header: 'Order Number',
        cell: ({ row }) => (
          <span className="mono">{row.original.order_number}</span>
        ),
      },
      {
        accessorKey: 'created_at',
        header: 'Tanggal',
        cell: ({ row }) => formatDateTime(row.original.created_at),
      },
      {
        accessorKey: 'customer_name',
        header: 'Customer',
      },
      {
        accessorKey: 'items_count',
        header: 'Jumlah Item',
        cell: ({ row }) => row.original.items_count ?? 0,
      },
      {
        accessorKey: 'total_amount',
        header: 'Total',
        cell: ({ row }) => (
          <strong>{formatRupiah(row.original.total_amount)}</strong>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => (
          <span className="status-pill">{row.original.status}</span>
        ),
      },
      {
        id: 'actions',
        header: 'Aksi',
        enableSorting: false,
        cell: ({ row }) => (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSelectedOrderId(row.original.id)}
          >
            <Eye size={13} />
            <span>Detail</span>
          </button>
        ),
      },
    ],
    [],
  );

  return (
    <main className="container page-content">
      <section className="admin-header">
        <div>
          <h1>Admin: Orders</h1>
          <p className="muted">Riwayat transaksi dan rincian item pesanan.</p>
        </div>
      </section>

      {loading ? (
        <TableSkeleton rows={5} columns={7} />
      ) : error ? (
        <div className="state-box">
          <p className="error-text">{error}</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleRetry}
          >
            Coba Lagi
          </button>
        </div>
      ) : (
        <DataTable
          data={orders}
          columns={columns}
          emptyMessage="Belum ada transaksi order."
        />
      )}

      <OrderDetailModal
        key={selectedOrderId ?? 'closed'}
        orderId={selectedOrderId}
        onClose={() => setSelectedOrderId(null)}
      />
    </main>
  );
}
