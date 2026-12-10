import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { getProducts } from '../core/services/productService';
import type { Product } from '../core/types/product';
import { useCart } from '../hooks/useCart';
import { useDebounce } from '../hooks/useDebounce';
import { AlertBanner } from '../components/ui/AlertBanner';
import { ProductGridSkeleton } from '../components/ui/Skeleton';
import { ProductCard } from '../components/catalog/ProductCard';
import { ProductDetailModal } from '../components/catalog/ProductDetailModal';

export function CatalogPage({ onOpenCart }: { onOpenCart: () => void }) {
  const { addToCart, getItemQuantity, syncProducts, notice, clearNotice } =
    useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [allCategories, setAllCategories] = useState<string[]>([]);
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 250);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;

    getProducts({
      search: debouncedSearch,
      category: selectedCategory,
    })
      .then((data) => {
        if (!active) return;
        setProducts(data);
        setError(null);

        if (!debouncedSearch.trim() && selectedCategory === 'All') {
          const categories = Array.from(
            new Set(data.map((item) => item.category)),
          ).sort();
          setAllCategories(categories);
          syncProducts(data);
        }
      })
      .catch((err) => {
        if (!active) return;
        const message =
          err instanceof Error ? err.message : 'Gagal memuat daftar produk.';
        setError(message);
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch, selectedCategory, reloadToken, syncProducts]);

  const handleSearchChange = useCallback((value: string) => {
    setLoading(true);
    setSearchInput(value);
  }, []);

  const handleCategoryChange = useCallback((category: string) => {
    setLoading(true);
    setSelectedCategory(category);
  }, []);

  const handleRetry = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadToken((prev) => prev + 1);
  }, []);

  const handleDirectCheckout = useCallback(
    (product: Product) => {
      if (product.stock <= 0) return;
      if (getItemQuantity(product.id) === 0) {
        const added = addToCart(product, 1);
        if (!added) return;
      }
      onOpenCart();
    },
    [addToCart, getItemQuantity, onOpenCart],
  );

  const categoryOptions = useMemo(
    () => ['All', ...allCategories],
    [allCategories],
  );

  return (
    <main className="container page-content">
      <section className="catalog-header">
        <div>
          <h1>Product Catalog</h1>
          <p className="muted">
            Temukan kebutuhan harian Anda dengan stok dan harga terkini.
          </p>
        </div>
      </section>

      {notice && (
        <AlertBanner
          message={notice}
          variant="warning"
          onDismiss={clearNotice}
        />
      )}

      <section className="catalog-toolbar" aria-label="Filter produk">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Cari nama produk..."
            aria-label="Cari nama produk"
          />
          {searchInput && (
            <button
              type="button"
              className="icon-btn search-clear"
              onClick={() => handleSearchChange('')}
              aria-label="Hapus pencarian"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="category-tabs" role="tablist" aria-label="Kategori">
          {categoryOptions.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category}
              className={`category-tab ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => handleCategoryChange(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      {loading ? (
        <ProductGridSkeleton count={8} />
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
      ) : products.length === 0 ? (
        <div className="state-box">
          <p className="muted">Tidak ada produk yang cocok dengan filter Anda.</p>
          {(searchInput || selectedCategory !== 'All') && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setLoading(true);
                setSearchInput('');
                setSelectedCategory('All');
              }}
            >
              Reset Filter
            </button>
          )}
        </div>
      ) : (
        <section className="product-grid" aria-label="Daftar produk">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={setActiveProduct}
              onCheckout={handleDirectCheckout}
            />
          ))}
        </section>
      )}

      <ProductDetailModal
        key={activeProduct?.id ?? 'closed'}
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onCheckout={(product, qty) => {
          if (qty > 0) {
            const added = addToCart(product, qty);
            if (!added) return;
          }
          onOpenCart();
        }}
      />
    </main>
  );
}
