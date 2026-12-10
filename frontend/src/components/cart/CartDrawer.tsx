import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, X } from 'lucide-react';
import { createOrder } from '../../core/services/orderService';
import { formatRupiah } from '../../core/utils/format';
import { useCart } from '../../hooks/useCart';
import { AlertBanner } from '../ui/AlertBanner';
import { ProductImage } from '../ui/ProductImage';
import { QuantityStepper } from '../ui/QuantityStepper';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const navigate = useNavigate();
  const {
    items,
    totalItems,
    subtotalAmount,
    notice,
    clearNotice,
    updateQty,
    removeItem,
    clearCart,
  } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const handleClose = () => {
    if (submitting) return;
    setCheckoutError(null);
    onClose();
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || submitting) return;

    setSubmitting(true);
    setCheckoutError(null);

    try {
      const order = await createOrder({
        customer_name: customerName.trim() || 'Guest',
        items: items.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
        })),
      });

      clearCart();
      setCustomerName('');
      onClose();
      navigate('/orders/success', { state: { order } });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Checkout gagal. Silakan periksa stok dan coba lagi.';
      setCheckoutError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="drawer-backdrop"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang Belanja"
    >
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div className="drawer-title-group">
            <ShoppingCart size={18} />
            <h2>Keranjang ({totalItems})</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={handleClose}
            disabled={submitting}
            aria-label="Tutup keranjang"
          >
            <X size={18} />
          </button>
        </div>

        {notice && (
          <AlertBanner
            message={notice}
            variant="warning"
            compact
            onDismiss={clearNotice}
          />
        )}

        {checkoutError && (
          <AlertBanner
            message={checkoutError}
            variant="danger"
            compact
            onDismiss={() => setCheckoutError(null)}
          />
        )}

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="drawer-empty">
              <p>Keranjang belanja masih kosong.</p>
              <span className="muted">
                Pilih produk dari katalog untuk mulai berbelanja.
              </span>
            </div>
          ) : (
            <ul className="cart-list">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="cart-item">
                  <div className="cart-item-thumb">
                    <ProductImage
                      src={product.image_url}
                      alt={product.name}
                      aspectRatio="square"
                    />
                  </div>

                  <div className="cart-item-info">
                    <div className="cart-item-top">
                      <h4>{product.name}</h4>
                      <button
                        type="button"
                        className="icon-btn danger"
                        onClick={() => {
                          setCheckoutError(null);
                          removeItem(product.id);
                        }}
                        disabled={submitting}
                        aria-label={`Hapus ${product.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div className="cart-item-meta">
                      <span>{formatRupiah(product.price)}</span>
                      <span className="muted">Stok: {product.stock}</span>
                    </div>

                    <div className="cart-item-bottom">
                      <QuantityStepper
                        size="sm"
                        value={quantity}
                        disableDecrease={submitting}
                        disableIncrease={submitting}
                        onDecrease={() => {
                          setCheckoutError(null);
                          updateQty(product.id, quantity - 1);
                        }}
                        onIncrease={() => {
                          setCheckoutError(null);
                          updateQty(product.id, quantity + 1);
                        }}
                      />

                      <strong className="cart-item-subtotal">
                        {formatRupiah(product.price * quantity)}
                      </strong>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <form className="drawer-footer" onSubmit={handleCheckout}>
            <div className="form-field">
              <label htmlFor="checkout-customer-name">
                Nama Pemesan <span className="muted">(opsional)</span>
              </label>
              <input
                id="checkout-customer-name"
                type="text"
                maxLength={100}
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  if (checkoutError) setCheckoutError(null);
                }}
                placeholder="Guest"
                disabled={submitting}
              />
            </div>

            <div className="drawer-summary-row">
              <span>Total ({totalItems} item)</span>
              <strong>{formatRupiah(subtotalAmount)}</strong>
            </div>

            <div className="drawer-footer-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={clearCart}
                disabled={submitting}
              >
                Kosongkan
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? 'Memproses...' : 'Checkout'}
              </button>
            </div>
          </form>
        )}
      </aside>
    </div>
  );
}
