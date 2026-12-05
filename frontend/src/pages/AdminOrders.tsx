import { useEffect, useState } from 'react'
import { fetchOrders } from '../api'
import type { AdminOrder } from '../types'
import { formatVND, STATUS_LABEL } from '../format'
import { Link } from 'react-router-dom'

export function AdminOrders() {
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchOrders()
      .then(setOrders)
      .catch(() => setError('Không tải được danh sách đơn hàng.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <main className="page-admin">
      <div className="admin-header">
        <h1>Quản lý đơn hàng</h1>
        <Link to="/admin/products" className="btn-secondary">
          Sản phẩm
        </Link>
      </div>

      {error && <p className="state-msg state-msg--error">{error}</p>}
      {loading && <p className="state-msg">Đang tải…</p>}

      {!loading && orders.length === 0 && (
        <p className="state-msg">Chưa có đơn hàng nào.</p>
      )}

      {!loading && orders.length > 0 && (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Mã đơn</th>
                <th scope="col">Khách hàng</th>
                <th scope="col">SĐT</th>
                <th scope="col">Tổng</th>
                <th scope="col">Trạng thái</th>
                <th scope="col">Thời gian</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.code}>
                  <td className="order-code-cell">{o.code}</td>
                  <td>{o.customerName}</td>
                  <td>{o.phone}</td>
                  <td>{formatVND(o.total)}</td>
                  <td>
                    <span className={`status-badge status-${o.status}`}>
                      {STATUS_LABEL[o.status] ?? o.status}
                    </span>
                  </td>
                  <td className="order-date">
                    {new Date(o.createdAt).toLocaleString('vi-VN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
