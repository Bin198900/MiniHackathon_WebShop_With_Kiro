import { useLocation, Link } from 'react-router-dom'
import { formatVND } from '../format'

interface ConfirmationState {
  code: string
  total: number
}

export function Confirmation() {
  const location = useLocation()
  const state = location.state as ConfirmationState | null

  if (!state) {
    return (
      <main className="page-confirmation">
        <p className="state-msg">
          Không tìm thấy thông tin đơn hàng.{' '}
          <Link to="/" className="link">
            Về trang chủ
          </Link>
        </p>
      </main>
    )
  }

  return (
    <main className="page-confirmation">
      <div className="confirmation-card">
        <div className="confirmation-icon" aria-hidden="true">✓</div>
        <h1>Đặt hàng thành công!</h1>
        <p className="confirmation-sub">
          Chủ shop sẽ liên hệ bạn trong thời gian sớm nhất.
        </p>
        <dl className="confirmation-detail">
          <dt>Mã đơn hàng</dt>
          <dd className="order-code">{state.code}</dd>
          <dt>Tổng thanh toán</dt>
          <dd className="order-total">{formatVND(state.total)}</dd>
        </dl>
        <Link to="/" className="btn-primary">
          Tiếp tục mua hàng
        </Link>
      </div>
    </main>
  )
}
