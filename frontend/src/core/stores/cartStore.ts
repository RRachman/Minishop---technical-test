import { createContext } from 'react';
import type { Product } from '../types/product';

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotalAmount: number;
  notice: string | null;
  clearNotice: () => void;
  getItemQuantity: (productId: number) => number;
  addToCart: (product: Product, qty?: number) => boolean;
  updateQty: (productId: number, qty: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
  syncProducts: (latestProducts: Product[]) => void;
}

export const CartContext = createContext<CartContextValue | null>(null);
