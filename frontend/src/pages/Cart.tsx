import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../CartContext'
import { formatVND } from '../format'

export function Cart() {
  const { lines, subtotal, shipping, total, setQty, remove } = useCart()
  const navigate = useNavigate()

  if (lines.length === 0) {
    return (
      <main className="page-cart">
        <h1>Giỏ hàng</h1>
        <p className="state-msg">
          Giỏ hàng trống.{' '}
          <Link to="/" className="link">
            Tiếp tục mua hàng
          </Link>
        </p>
      </main>
    )
  }

  return (
    <main className="page-cart">
      <h1>Giỏ hàng</h1>

      <div className="cart-layout">
        <table className="cart-table">
          <thead>
            <tr>
              <th scope="col">Sản phẩm</th>
              <th scope="col">Đơn giá</th>
              <th scope="col">Số lượng</th>
              <th scope="col">Thành tiền</th>
              <th scope="col"><span className="sr-only">Xoá</span></th>
            </tr>
          </thead>
          <tbody>
            {lines.map(({ product, quantity }) => (
              <tr key={product.id} className="cart-row">
                <td className="cart-product">
                  {product.imageUrl && (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="cart-thumb"
                    />
                  )}
                  <Link to={`/products/${product.id}`} className="cart-name">
                    {product.name}
                  </Link>
                </td>
                <td className="cart-unit-price">{formatVND(product.price)}</td>
                <td className="cart-qty">
                  <div className="qty-picker qty-picker--sm">
                    <button
                      className="qty-btn"
                      aria-label="Giảm"
                      onClick={() => setQty(product.id, quantity - 1)}
                    >−</button>
                    <input
                      type="number"
                      className="qty-input"
                      value={quantity}
                      min={1}
                      max={product.stock}
                      onChange={(e) =>
                        setQty(
                          product.id,
                          Math.min(product.stock, Math.max(1, Number(e.target.value)))
                        )
                      }
                      aria-label="Số lượng"
                    />
                    <button
                      className="qty-btn"
                      aria-label="Tăng"
                      onClick={() => setQty(product.id, Math.min(product.stock, quantity + 1))}
                    >+</button>
                  </div>
                </td>
                <td className="cart-line-total">
                  {formatVND(product.price * quantity)}
                </td>
                <td>
                  <button
                    className="btn-remove"
                    aria-label={`Xoá ${product.name}`}
                    onClick={() => remove(product.id)}
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <aside className="cart-summary">
          <h2>Tổng cộng</h2>
          <dl className="summary-list">
            <dt>Tạm tính</dt>
            <dd>{formatVND(subtotal)}</dd>
            <dt>Phí vận chuyển</dt>
            <dd>{shipping === 0 ? 'Miễn phí' : formatVND(shipping)}</dd>
            <dt className="summary-total-label">Tổng</dt>
            <dd className="summary-total-value">{formatVND(total)}</dd>
          </dl>
          <button className="btn-primary btn-full" onClick={() => navigate('/checkout')}>
            Đặt hàng
          </button>
          <Link to="/" className="btn-secondary btn-full">
            Tiếp tục mua hàng
          </Link>
        </aside>
      </div>
    </main>
  )
}
