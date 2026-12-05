import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { fetchProduct } from '../api'
import type { Product } from '../types'
import { formatVND, GRADE_LABEL } from '../format'
import { GradeBadge } from '../components/GradeBadge'
import { BatteryBar } from '../components/BatteryBar'
import { useCart } from '../CartContext'

export function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { add } = useCart()

  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (!id) return
    fetchProduct(id)
      .then(setProduct)
      .catch(() => setError('Không tìm thấy sản phẩm.'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <main className="page-detail"><p className="state-msg">Đang tải…</p></main>
  if (error || !product) return <main className="page-detail"><p className="state-msg state-msg--error">{error || 'Không tìm thấy sản phẩm.'}</p></main>

  const soldOut = product.stock === 0

  function handleAdd() {
    if (!product || soldOut) return
    add(product, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <main className="page-detail">
      <button className="btn-back" onClick={() => navigate(-1)}>
        ← Quay lại
      </button>

      <div className="detail-layout">
        <div className="detail-img-wrap">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="detail-img" />
          ) : (
            <div className="detail-img-placeholder" aria-hidden="true" />
          )}
        </div>

        <div className="detail-info">
          <h1 className="detail-name">{product.name}</h1>
          <p className="detail-price">{formatVND(product.price)}</p>

          <div className="detail-badges">
            <GradeBadge grade={product.grade} />
            <span className="detail-grade-meaning">
              Grade {product.grade}: {GRADE_LABEL[product.grade]}
            </span>
          </div>

          {product.battery !== null && (
            <div className="detail-battery">
              <span className="detail-battery-label">Pin</span>
              <BatteryBar value={product.battery} />
            </div>
          )}

          <p className="detail-description">{product.description}</p>

          <p className="detail-stock">
            {soldOut ? (
              <span className="stock-out">Hết hàng</span>
            ) : (
              <span className="stock-ok">Còn {product.stock} chiếc</span>
            )}
          </p>

          {!soldOut && (
            <div className="detail-add">
              <div className="qty-picker">
                <button
                  className="qty-btn"
                  aria-label="Giảm"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >−</button>
                <input
                  type="number"
                  className="qty-input"
                  value={qty}
                  min={1}
                  max={product.stock}
                  onChange={(e) =>
                    setQty(Math.min(product.stock, Math.max(1, Number(e.target.value))))
                  }
                  aria-label="Số lượng"
                />
                <button
                  className="qty-btn"
                  aria-label="Tăng"
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                >+</button>
              </div>
              <button
                className="btn-primary"
                onClick={handleAdd}
                disabled={added}
              >
                {added ? 'Đã thêm ✓' : 'Thêm vào giỏ'}
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
