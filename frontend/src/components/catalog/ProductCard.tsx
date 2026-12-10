import {  ShoppingBag, ShoppingCart } from 'lucide-react';
import type { Product } from '../../core/types/product';
import { formatRupiah } from '../../core/utils/format';
import { useCart } from '../../hooks/useCart';
import { ProductImage } from '../ui/ProductImage';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onCheckout: (product: Product) => void;
}

export function ProductCard({
  product,
  onSelect,
  onCheckout,
}: ProductCardProps) {
  const { addToCart, getItemQuantity } = useCart();
  const inCartQty = getItemQuantity(product.id);
  const isOutOfStock = product.stock <= 0;
  const isAtStockLimit = inCartQty >= product.stock;

  const handleAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    addToCart(product, 1);
  };

  const handleDirectCheckout = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    onCheckout(product);
  };

  return (
    <article
      className="reveal-card"
      onClick={() => onSelect(product)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(product);
        }
      }}
      tabIndex={0}
      role="button"
    >
      <div className="reveal-card-top">
        <span className="product-category">{product.category}</span>
        <span
          className={`product-stock ${isOutOfStock ? 'is-empty' : product.stock <= 5 ? 'is-low' : ''}`}
        >
          {isOutOfStock ? 'Stok Habis' : `Stok: ${product.stock}`}
        </span>
      </div>

      <h3 className="reveal-card-title">{product.name}</h3>

      <div className="reveal-stage">
        <div className="reveal-underlay">
          <p className="reveal-desc">
            {product.description || 'Tidak ada deskripsi produk.'}
          </p>
          <div className="reveal-price-wrap">
            <span className="reveal-price-label">Harga</span>
            <div className="reveal-price">{formatRupiah(product.price)}</div>
          </div>
        </div>

        <div className="reveal-curtain">
          <ProductImage
            src={product.image_url}
            alt={product.name}
            className="reveal-img"
          />
        </div>
      </div>

      <div className="reveal-info-bar">
        <span className="product-price">{formatRupiah(product.price)}</span>
        {inCartQty > 0 && (
          <span className="in-cart-hint">{inCartQty} di keranjang</span>
        )}
      </div>

      <div className="reveal-actions">
        <button
          type="button"
          className="btn btn-pill btn-soft"
          onClick={handleAddToCart}
          disabled={isOutOfStock || isAtStockLimit}
        >
          <ShoppingCart size={14} strokeWidth={2.2} />
          <span>
            {isOutOfStock
              ? 'Habis'
              : isAtStockLimit
                ? 'Maksimal'
                : 'Masukkan Keranjang'}
          </span>
        </button>

        <button
          type="button"
          className="btn btn-pill btn-primary"
          onClick={handleDirectCheckout}
          disabled={isOutOfStock}
        >
          <ShoppingBag size={14} strokeWidth={2.2} />
          <span>Checkout</span>
        </button>
      </div>

      <button
        type="button"
        className="reveal-footer-link"
        onClick={(e) => {
          e.stopPropagation();
          onSelect(product);
        }}
      >
        </button>
    </article>
  );
}
