import { Link } from 'react-router-dom'
import { useCart } from '../CartContext'

export function Header() {
  const { itemCount } = useCart()

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="logo">
          Take Ownership
        </Link>
        <nav className="header-nav">
          <Link to="/admin/products" className="nav-link">
            Admin
          </Link>
          <Link to="/cart" className="nav-link cart-link" aria-label={`Giỏ hàng (${itemCount})`}>
            <CartIcon />
            {itemCount > 0 && <span className="cart-count">{itemCount}</span>}
          </Link>
        </nav>
      </div>
    </header>
  )
}

function CartIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  )
}
