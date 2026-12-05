import { Link } from 'react-router-dom'
import type { Product } from '../types'
import { formatVND } from '../format'
import { GradeBadge } from './GradeBadge'

export function ProductCard({ product }: { product: Product }) {
  const soldOut = product.stock === 0

  return (
    <Link
      to={`/products/${product.id}`}
      className={`product-card ${soldOut ? 'product-card--sold-out' : ''}`}
    >
      <div className="product-card__img-wrap">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} className="product-card__img" />
        ) : (
          <div className="product-card__img-placeholder" aria-hidden="true" />
        )}
        {soldOut && <span className="sold-out-overlay">Sold out</span>}
      </div>
      <div className="product-card__body">
        <h3 className="product-card__name">{product.name}</h3>
        <div className="product-card__meta">
          <GradeBadge grade={product.grade} />
          {product.battery !== null && (
            <span className="battery-inline">{product.battery}%</span>
          )}
        </div>
        <p className="product-card__price">{formatVND(product.price)}</p>
      </div>
    </Link>
  )
}
