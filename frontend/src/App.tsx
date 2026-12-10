import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CartProvider } from './core/stores/CartContext';
import { Navbar } from './components/ui/Navbar';
import { CartDrawer } from './components/cart/CartDrawer';
import { CatalogPage } from './pages/CatalogPage';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { AdminProductsPage } from './pages/AdminProductsPage';
import { AdminOrdersPage } from './pages/AdminOrdersPage';

export function App() {
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <BrowserRouter>
      <CartProvider>
        <div className="app-shell">
          <Navbar onOpenCart={() => setIsCartOpen(true)} />
          <Routes>
            <Route
              path="/"
              element={<CatalogPage onOpenCart={() => setIsCartOpen(true)} />}
            />
            <Route path="/orders/success" element={<OrderSuccessPage />} />
            <Route path="/admin/products" element={<AdminProductsPage />} />
            <Route path="/admin/orders" element={<AdminOrdersPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <CartDrawer
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
          />
        </div>
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;
