import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Product } from '../types/product';
import {
  CartContext,
  type CartContextValue,
  type CartItem,
} from './cartStore';

const STORAGE_KEY = 'minishop_cart_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (entry): entry is CartItem =>
        Boolean(entry?.product?.id) &&
        typeof entry.product.price === 'number' &&
        typeof entry.product.stock === 'number' &&
        typeof entry.quantity === 'number' &&
        entry.quantity >= 1 &&
        entry.product.stock > 0,
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadInitialCart);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const clearNotice = useCallback(() => {
    setNotice(null);
  }, []);

  const getItemQuantity = useCallback(
    (productId: number) =>
      items.find((item) => item.product.id === productId)?.quantity ?? 0,
    [items],
  );

  const addToCart = useCallback(
    (product: Product, qty = 1): boolean => {
      if (product.stock <= 0) {
        setNotice(`Stok ${product.name} sedang habis.`);
        return false;
      }

      const normalizedQty = Math.max(1, Math.floor(qty));
      const existing = items.find((item) => item.product.id === product.id);
      const currentQty = existing?.quantity ?? 0;

      if (currentQty + normalizedQty > product.stock) {
        setNotice(
          `Stok ${product.name} hanya tersisa ${product.stock}${currentQty > 0 ? ` (${currentQty} sudah di keranjang)` : ''}.`,
        );
        return false;
      }

      setItems((prev) => {
        const index = prev.findIndex((item) => item.product.id === product.id);
        if (index === -1) {
          return [...prev, { product, quantity: normalizedQty }];
        }
        return prev.map((item, idx) =>
          idx === index
            ? { product, quantity: item.quantity + normalizedQty }
            : item,
        );
      });

      setNotice(null);
      return true;
    },
    [items],
  );

  const updateQty = useCallback((productId: number, qty: number) => {
    const nextQty = Math.floor(qty);

    if (nextQty <= 0) {
      setItems((prev) => prev.filter((item) => item.product.id !== productId));
      setNotice(null);
      return;
    }

    setItems((prev) =>
      prev.map((item) => {
        if (item.product.id !== productId) return item;

        if (nextQty > item.product.stock) {
          setNotice(
            `Stok ${item.product.name} maksimal ${item.product.stock}.`,
          );
          return { ...item, quantity: item.product.stock };
        }

        setNotice(null);
        return { ...item, quantity: nextQty };
      }),
    );
  }, []);

  const removeItem = useCallback((productId: number) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
    setNotice(null);
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setNotice(null);
  }, []);

  const syncProducts = useCallback((latestProducts: Product[]) => {
    const productMap = new Map(latestProducts.map((p) => [p.id, p]));

    setItems((prev) => {
      let changed = false;
      let adjustmentNotice: string | null = null;
      const next: CartItem[] = [];

      for (const item of prev) {
        const latest = productMap.get(item.product.id);
        if (!latest || latest.stock <= 0) {
          changed = true;
          adjustmentNotice =
            'Beberapa item dihapus dari keranjang karena stok habis atau produk tidak tersedia.';
          continue;
        }

        const clampedQty = Math.min(item.quantity, latest.stock);
        if (
          clampedQty !== item.quantity ||
          latest.price !== item.product.price ||
          latest.stock !== item.product.stock ||
          latest.name !== item.product.name
        ) {
          changed = true;
          if (clampedQty < item.quantity) {
            adjustmentNotice = `Jumlah ${latest.name} disesuaikan ke stok tersisa (${latest.stock}).`;
          }
        }

        next.push({ product: latest, quantity: clampedQty });
      }

      if (adjustmentNotice) {
        setNotice(adjustmentNotice);
      }

      return changed ? next : prev;
    });
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const subtotalAmount = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0,
      ),
    [items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalItems,
      subtotalAmount,
      notice,
      clearNotice,
      getItemQuantity,
      addToCart,
      updateQty,
      removeItem,
      clearCart,
      syncProducts,
    }),
    [
      items,
      totalItems,
      subtotalAmount,
      notice,
      clearNotice,
      getItemQuantity,
      addToCart,
      updateQty,
      removeItem,
      clearCart,
      syncProducts,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
