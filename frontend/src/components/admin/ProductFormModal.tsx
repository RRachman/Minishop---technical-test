import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { ApiError } from '../../core/services/httpClient';
import type { Product, ProductPayload } from '../../core/types/product';

interface ProductFormModalProps {
  isOpen: boolean;
  product: Product | null;
  onClose: () => void;
  onSubmit: (payload: ProductPayload, productId?: number) => Promise<void>;
}

export function ProductFormModal({
  isOpen,
  product,
  onClose,
  onSubmit,
}: ProductFormModalProps) {
  const [name, setName] = useState(product?.name ?? '');
  const [category, setCategory] = useState(product?.category ?? '');
  const [price, setPrice] = useState(product ? String(product.price) : '');
  const [stock, setStock] = useState(product ? String(product.stock) : '0');
  const [imageUrl, setImageUrl] = useState(product?.image_url ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const isEdit = Boolean(product);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const parsedPrice = Number(price);
    const parsedStock = Number(stock);

    if (!name.trim()) {
      setFormError('Nama produk wajib diisi.');
      return;
    }
    if (!category.trim()) {
      setFormError('Kategori wajib diisi.');
      return;
    }
    if (!Number.isInteger(parsedPrice) || parsedPrice < 0) {
      setFormError('Harga harus berupa bilangan bulat minimal 0.');
      return;
    }
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      setFormError('Stok harus berupa bilangan bulat minimal 0.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(
        {
          name: name.trim(),
          category: category.trim(),
          price: parsedPrice,
          stock: parsedStock,
          image_url: imageUrl.trim() || null,
          description: description.trim() || null,
        },
        product?.id,
      );
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
        if (err.errors) {
          setFieldErrors(err.errors);
        }
      } else {
        setFormError('Gagal menyimpan produk.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={() => !submitting && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-title"
    >
      <div
        className="modal-panel modal-panel-sm"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="product-form-title">
            {isEdit ? 'Edit Produk' : 'Tambah Produk'}
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="Tutup form"
          >
            <X size={18} />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          {formError && (
            <div className="inline-alert inline-alert-danger" role="alert">
              {formError}
            </div>
          )}

          <div className="form-field">
            <label htmlFor="pf-name">Nama Produk *</label>
            <input
              id="pf-name"
              type="text"
              maxLength={255}
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={submitting}
              required
            />
            {fieldErrors.name?.[0] && (
              <span className="field-error">{fieldErrors.name[0]}</span>
            )}
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label htmlFor="pf-category">Kategori *</label>
              <input
                id="pf-category"
                type="text"
                maxLength={100}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Electronics"
                disabled={submitting}
                required
              />
              {fieldErrors.category?.[0] && (
                <span className="field-error">{fieldErrors.category[0]}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="pf-price">Harga (Rp) *</label>
              <input
                id="pf-price"
                type="number"
                min={0}
                step={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                disabled={submitting}
                required
              />
              {fieldErrors.price?.[0] && (
                <span className="field-error">{fieldErrors.price[0]}</span>
              )}
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label htmlFor="pf-stock">Stok *</label>
              <input
                id="pf-stock"
                type="number"
                min={0}
                step={1}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                disabled={submitting}
                required
              />
              {fieldErrors.stock?.[0] && (
                <span className="field-error">{fieldErrors.stock[0]}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="pf-image">URL Gambar</label>
              <input
                id="pf-image"
                type="text"
                maxLength={2048}
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="/images/keyboard.svg atau https://..."
                disabled={submitting}
              />
              {fieldErrors.image_url?.[0] && (
                <span className="field-error">{fieldErrors.image_url[0]}</span>
              )}
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="pf-desc">Deskripsi</label>
            <textarea
              id="pf-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={submitting}
            />
            {fieldErrors.description?.[0] && (
              <span className="field-error">{fieldErrors.description[0]}</span>
            )}
          </div>

          <div className="modal-form-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Batal
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting
                ? 'Menyimpan...'
                : isEdit
                  ? 'Simpan Perubahan'
                  : 'Tambah Produk'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
