import { useCallback, useEffect, useMemo, useState } from 'react';
import type { LegacyColumnDef } from '@tanstack/react-table/legacy';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from '../core/services/productService';
import type { Product, ProductPayload } from '../core/types/product';
import { formatRupiah } from '../core/utils/format';
import { AlertBanner } from '../components/ui/AlertBanner';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { DataTable } from '../components/ui/DataTable';
import { TableSkeleton } from '../components/ui/Skeleton';
import { ProductFormModal } from '../components/admin/ProductFormModal';

export function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    getProducts()
      .then((data) => {
        if (!active) return;
        setProducts(data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : 'Gagal memuat data produk.',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadToken]);

  const refresh = useCallback(() => {
    setLoading(true);
    setReloadToken((prev) => prev + 1);
  }, []);

  const handleOpenCreate = useCallback(() => {
    setActionError(null);
    setEditingProduct(null);
    setIsFormOpen(true);
  }, []);

  const handleOpenEdit = useCallback((product: Product) => {
    setActionError(null);
    setEditingProduct(product);
    setIsFormOpen(true);
  }, []);

  const handleSaveProduct = useCallback(
    async (payload: ProductPayload, productId?: number) => {
      if (productId) {
        const updated = await updateProduct(productId, payload);
        setProducts((prev) =>
          prev.map((item) => (item.id === productId ? updated : item)),
        );
      } else {
        const created = await createProduct(payload);
        setProducts((prev) => [created, ...prev]);
      }
    },
    [],
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!deletingProduct) return;

    setIsDeleting(true);
    setActionError(null);

    try {
      await deleteProduct(deletingProduct.id);
      setProducts((prev) =>
        prev.filter((item) => item.id !== deletingProduct.id),
      );
      setDeletingProduct(null);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Gagal menghapus produk.';
      setActionError(message);
      setDeletingProduct(null);
    } finally {
      setIsDeleting(false);
    }
  }, [deletingProduct]);

  const columns = useMemo<LegacyColumnDef<Product, unknown>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Nama Produk',
        cell: ({ row }) => (
          <div className="table-primary-cell">
            <span>{row.original.name}</span>
          </div>
        ),
      },
      {
        accessorKey: 'category',
        header: 'Kategori',
      },
      {
        accessorKey: 'price',
        header: 'Harga',
        cell: ({ row }) => (
          <span className="num">{formatRupiah(row.original.price)}</span>
        ),
      },
      {
        accessorKey: 'stock',
        header: 'Stok',
        cell: ({ row }) => {
          const stock = row.original.stock;
          return (
            <span
              className={`product-stock ${stock === 0 ? 'is-empty' : stock <= 5 ? 'is-low' : ''}`}
            >
              {stock}
            </span>
          );
        },
      },
      {
        id: 'actions',
        header: 'Aksi',
        enableSorting: false,
        cell: ({ row }) => (
          <div className="table-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => handleOpenEdit(row.original)}
            >
              <Pencil size={13} />
              <span>Edit</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm btn-outline-danger"
              onClick={() => {
                setActionError(null);
                setDeletingProduct(row.original);
              }}
            >
              <Trash2 size={13} />
              <span>Hapus</span>
            </button>
          </div>
        ),
      },
    ],
    [handleOpenEdit],
  );

  return (
    <main className="container page-content">
      <section className="admin-header">
        <div>
          <h1>Admin: Products</h1>
          <p className="muted">Kelola katalog produk, harga, dan stok.</p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={handleOpenCreate}
        >
          <Plus size={16} />
          <span>Tambah Produk</span>
        </button>
      </section>

      {actionError && (
        <AlertBanner
          message={actionError}
          variant="danger"
          onDismiss={() => setActionError(null)}
        />
      )}

      {loading ? (
        <TableSkeleton rows={6} columns={5} />
      ) : error ? (
        <div className="state-box">
          <p className="error-text">{error}</p>
          <button type="button" className="btn btn-secondary" onClick={refresh}>
            Coba Lagi
          </button>
        </div>
      ) : (
        <DataTable
          data={products}
          columns={columns}
          emptyMessage="Belum ada produk terdaftar."
        />
      )}

      <ProductFormModal
        key={
          isFormOpen
            ? editingProduct
              ? `edit-${editingProduct.id}`
              : 'create'
            : 'closed'
        }
        isOpen={isFormOpen}
        product={editingProduct}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleSaveProduct}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingProduct)}
        title="Hapus Produk"
        message={
          deletingProduct
            ? `Yakin ingin menghapus "${deletingProduct.name}"? Tindakan ini tidak dapat dibatalkan.`
            : ''
        }
        confirmLabel="Hapus Produk"
        loading={isDeleting}
        onCancel={() => setDeletingProduct(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </main>
  );
}
