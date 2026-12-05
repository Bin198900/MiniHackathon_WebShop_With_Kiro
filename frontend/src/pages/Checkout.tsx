import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../CartContext'
import { placeOrder } from '../api'
import { formatVND } from '../format'
import { fetchProducts } from '../api'
import type { CustomerInfo } from '../types'

type FieldErrors = Partial<Record<keyof CustomerInfo, string>>

function validateLocal(form: CustomerInfo): FieldErrors {
  const errs: FieldErrors = {}
  if (!form.name.trim()) errs.name = 'Vui lòng nhập họ tên.'
  if (!form.phone.trim()) errs.phone = 'Vui lòng nhập số điện thoại.'
  if (!form.email.trim()) errs.email = 'Vui lòng nhập email.'
  if (!form.address.trim()) errs.address = 'Vui lòng nhập địa chỉ.'
  return errs
}

export function Checkout() {
  const { lines, subtotal, shipping, total, clear } = useCart()
  const navigate = useNavigate()

  const [form, setForm] = useState<CustomerInfo>({
    name: '',
    phone: '',
    email: '',
    address: '',
  })
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [stockError, setStockError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (lines.length === 0) {
    navigate('/', { replace: true })
    return null
  }

  function update(field: keyof CustomerInfo, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
    setFieldErrors((e) => ({ ...e, [field]: undefined }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const localErrs = validateLocal(form)
    if (Object.keys(localErrs).length > 0) {
      setFieldErrors(localErrs)
      return
    }
    setSubmitting(true)
    setStockError('')

    const result = await placeOrder({
      customer: form,
      lines: lines.map((l) => ({ productId: l.product.id, quantity: l.quantity })),
    })

    setSubmitting(false)

    if (result.ok) {
      clear()
      navigate('/confirmation', {
        state: { code: result.data.code, total: result.data.total },
        replace: true,
      })
      return
    }

    if (result.type === 'validation') {
      setFieldErrors(result.data.fields as FieldErrors)
      return
    }

    if (result.type === 'stock') {
      // Build human-readable message
      const names = result.data.items.map((item) => {
        const line = lines.find((l) => l.product.id === item.productId)
        const name = line?.product.name ?? item.productId
        return item.available === 0
          ? `${name} đã hết hàng`
          : `${name} chỉ còn ${item.available} chiếc`
      })
      setStockError(names.join(', ') + '. Vui lòng cập nhật giỏ hàng.')
      // Refresh products in cart to show updated stock
      fetchProducts().catch(() => null)
      return
    }

    setStockError('Đã có lỗi xảy ra. Vui lòng thử lại.')
  }

  return (
    <main className="page-checkout">
      <h1>Thanh toán</h1>

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit} noValidate>
          <fieldset className="form-section">
            <legend>Thông tin giao hàng</legend>

            {(['name', 'phone', 'email', 'address'] as (keyof CustomerInfo)[]).map((field) => (
              <div className="form-field" key={field}>
                <label htmlFor={field} className="form-label">
                  {FIELD_LABEL[field]}
                </label>
                {field === 'address' ? (
                  <textarea
                    id={field}
                    className={`form-input ${fieldErrors[field] ? 'form-input--error' : ''}`}
                    value={form[field]}
                    onChange={(e) => update(field, e.target.value)}
                    rows={2}
                    aria-describedby={fieldErrors[field] ? `${field}-err` : undefined}
                    aria-invalid={!!fieldErrors[field]}
                  />
                ) : (
                  <input
                    id={field}
                    type={field === 'email' ? 'email' : 'text'}
                    className={`form-input ${fieldErrors[field] ? 'form-input--error' : ''}`}
                    value={form[field]}
                    onChange={(e) => update(field, e.target.value)}
                    aria-describedby={fieldErrors[field] ? `${field}-err` : undefined}
                    aria-invalid={!!fieldErrors[field]}
                  />
                )}
                {fieldErrors[field] && (
                  <p id={`${field}-err`} className="form-error" role="alert">
                    {fieldErrors[field]}
                  </p>
                )}
              </div>
            ))}
          </fieldset>

          {stockError && (
            <p className="form-error form-error--block" role="alert">
              {stockError}
            </p>
          )}

          <button className="btn-primary btn-full" type="submit" disabled={submitting}>
            {submitting ? 'Đang xử lý…' : 'Xác nhận đặt hàng'}
          </button>
        </form>

        <aside className="checkout-summary">
          <h2>Đơn hàng</h2>
          <ul className="order-lines">
            {lines.map(({ product, quantity }) => (
              <li key={product.id} className="order-line">
                <span>
                  {product.name} × {quantity}
                </span>
                <span>{formatVND(product.price * quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="summary-list">
            <dt>Tạm tính</dt>
            <dd>{formatVND(subtotal)}</dd>
            <dt>Phí vận chuyển</dt>
            <dd>{shipping === 0 ? 'Miễn phí' : formatVND(shipping)}</dd>
            <dt className="summary-total-label">Tổng</dt>
            <dd className="summary-total-value">{formatVND(total)}</dd>
          </dl>
        </aside>
      </div>
    </main>
  )
}

const FIELD_LABEL: Record<keyof CustomerInfo, string> = {
  name: 'Họ tên',
  phone: 'Số điện thoại',
  email: 'Email',
  address: 'Địa chỉ',
}
