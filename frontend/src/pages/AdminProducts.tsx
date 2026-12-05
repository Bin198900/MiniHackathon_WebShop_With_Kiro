import { useEffect, useState } from 'react'
import { fetchProducts, createProduct, updateProduct } from '../api'
import type { Product } from '../types'
import { formatVND } from '../format'
import { GradeBadge } from '../components/GradeBadge'
import { ProductForm } from '../components/ProductForm'

export function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Product | null | 'new'>(null)
  const [error, setError] = useState('')

  function reload() {
    setLoading(true)
    fetchProducts()
      .then(setProducts)
      .catch(() => setError('Không tải được danh sách sản phẩm.'))
      .finally(() => setLoading(false))
  }

  useEffect(reload, [])

  async function handleSave(data: Omit<Product, 'id'>) {
    if (editing === 'new') {
      await createProduct(data)
    } else if (editing) {
      await updateProduct(editing.id, data)
    }
    setEditing(null)
    reload()
  }

  return (
    <main className="page-admin">
      <div className="admin-header">
        <h1>Quản lý sản phẩm</h1>
        <button className="btn-primary" onClick={() => setEditing('new')}>
          + Thêm sản phẩm
        </button>
      </div>

      {error && <p className="state-msg state-msg--error">{error}</p>}
      {loading && <p className="state-msg">Đang tải…</p>}

      {!loading && (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Tên</th>
                <th scope="col">Danh mục</th>
                <th scope="col">Tình trạng</th>
                <th scope="col">Pin</th>
                <th scope="col">Giá</th>
                <th scope="col">Tồn kho</th>
                <th scope="col"><span className="sr-only">Sửa</span></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.category}</td>
                  <td><GradeBadge grade={p.grade} /></td>
                  <td>{p.battery !== null ? `${p.battery}%` : '—'}</td>
                  <td>{formatVND(p.price)}</td>
                  <td>{p.stock === 0 ? <span className="stock-out">Hết</span> : p.stock}</td>
                  <td>
                    <button
                      className="btn-secondary btn-sm"
                      onClick={() => setEditing(p)}
                    >
                      Sửa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing !== null && (
        <ProductForm
          initial={editing === 'new' ? undefined : editing}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
      )}
    </main>
  )
}
