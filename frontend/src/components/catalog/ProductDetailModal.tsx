import { useEffect, useState } from 'react';
import { ShoppingBag, ShoppingCart, X } from 'lucide-react';
import type { Product } from '../../core/types/product';
import { formatRupiah } from '../../core/utils/format';
import { useCart } from '../../hooks/useCart';
import { AlertBanner } from '../ui/AlertBanner';
import { ProductImage } from '../ui/ProductImage';
import { QuantityStepper } from '../ui/QuantityStepper';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onCheckout: (product: Product, qty: number) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onCheckout,
}: ProductDetailModalProps) {
  const { addToCart, getItemQuantity } = useCart();
  const [qty, setQty] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!product) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const inCartQty = getItemQuantity(product.id);
  const availableToAdd = Math.max(0, product.stock - inCartQty);
  const isOutOfStock = product.stock <= 0;
  const effectiveQty = availableToAdd === 0 ? 0 : qty;
  const subtotal = product.price * effectiveQty;

  const handleDecrease = () => {
    setFeedback(null);
    setQty((prev) => Math.max(1, prev - 1));
  };

  const handleIncrease = () => {
    if (qty >= availableToAdd) {
      setFeedback(
        availableToAdd === 0
          ? `Semua stok (${product.stock}) sudah ada di keranjang.`
          : `Maksimal dapat menambah ${availableToAdd} lagi.`,
      );
      return;
    }
    setFeedback(null);
    setQty((prev) => prev + 1);
  };

  const handleAdd = () => {
    const ok = addToCart(product, qty);
    if (ok) {
      onClose();
    } else {
      setFeedback(
        `Stok ${product.name} tidak mencukupi (tersisa ${product.stock}).`,
      );
    }
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    if (availableToAdd > 0) {
      onCheckout(product, qty);
    } else {
      onCheckout(product, 0);
    }
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
    >
      <div
        className="modal-panel detail-modal-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="icon-btn modal-close"
          onClick={onClose}
          aria-label="Tutup detail produk"
        >
          <X size={18} />
        </button>

        <div className="detail-modal-grid">
          <div className="detail-modal-media">
            <ProductImage
              src={product.image_url}
              alt={product.name}
              className="detail-modal-img"
            />
          </div>

          <div className="detail-modal-content">
            <div className="detail-modal-badges">
              <span className="product-category">{product.category}</span>
              <span
                className={`product-stock ${isOutOfStock ? 'is-empty' : product.stock <= 5 ? 'is-low' : ''}`}
              >
                {isOutOfStock ? 'Stok Habis' : `Stok: ${product.stock}`}
              </span>
              {inCartQty > 0 && (
                <span className="in-cart-hint">{inCartQty} di keranjang</span>
              )}
            </div>

            <h2 id="modal-product-title" className="detail-modal-title">
              {product.name}
            </h2>

            <div className="detail-modal-price">
              {formatRupiah(product.price)}
            </div>

            <p className="detail-modal-desc">
              {product.description ||
                'Tidak ada deskripsi tambahan untuk produk ini.'}
            </p>

            {feedback && (
              <AlertBanner
                message={feedback}
                variant="warning"
                compact
                onDismiss={() => setFeedback(null)}
              />
            )}

            <div className="detail-purchase-box">
              <div className="detail-qty-row">
                <span className="detail-qty-label">Jumlah</span>
                <QuantityStepper
                  value={effectiveQty}
                  onDecrease={handleDecrease}
                  onIncrease={handleIncrease}
                  disableDecrease={qty <= 1 || availableToAdd === 0}
                  disableIncrease={availableToAdd === 0}
                />
              </div>

              <div className="detail-subtotal-row">
                <span>Subtotal</span>
                <strong>{formatRupiah(subtotal)}</strong>
              </div>
            </div>

            <div className="detail-modal-actions">
              <button
                type="button"
                className="btn btn-pill btn-soft"
                onClick={handleAdd}
                disabled={availableToAdd === 0}
              >
                <ShoppingCart size={15} strokeWidth={2.2} />
                <span>
                  {isOutOfStock
                    ? 'Stok Habis'
                    : availableToAdd === 0
                      ? 'Stok Maksimal'
                      : 'Masukkan Keranjang'}
                </span>
              </button>

              <button
                type="button"
                className="btn btn-pill btn-primary"
                onClick={handleBuyNow}
                disabled={isOutOfStock}
              >
                <ShoppingBag size={15} strokeWidth={2.2} />
                <span>Checkout</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
