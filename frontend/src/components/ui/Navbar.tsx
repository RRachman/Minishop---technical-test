import { Link, NavLink } from 'react-router-dom';
import { Package, ShoppingBag, ShoppingCart, ClipboardList } from 'lucide-react';
import { useCart } from '../../hooks/useCart';

interface NavbarProps {
  onOpenCart: () => void;
}

export function Navbar({ onOpenCart }: NavbarProps) {
  const { totalItems } = useCart();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-badge">
            <ShoppingBag size={17} strokeWidth={2.2} />
          </span>
          <span className="brand-text">MiniShop</span>
        </Link>

        <nav className="nav-pill-group" aria-label="Main navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `nav-pill-link ${isActive ? 'active' : ''}`
            }
          >
            <ShoppingBag size={15} />
            <span>Catalog</span>
          </NavLink>
          <NavLink
            to="/admin/products"
            className={({ isActive }) =>
              `nav-pill-link ${isActive ? 'active' : ''}`
            }
          >
            <Package size={15} />
            <span>Products</span>
          </NavLink>
          <NavLink
            to="/admin/orders"
            className={({ isActive }) =>
              `nav-pill-link ${isActive ? 'active' : ''}`
            }
          >
            <ClipboardList size={15} />
            <span>Orders</span>
          </NavLink>
        </nav>

        <button
          type="button"
          className="cart-pill-btn"
          onClick={onOpenCart}
          aria-label={`Buka keranjang (${totalItems} item)`}
        >
          <ShoppingCart size={16} strokeWidth={2.2} />
          <span className="cart-pill-label">Keranjang</span>
          <span className="cart-pill-badge">{totalItems}</span>
        </button>
      </div>
    </header>
  );
}
