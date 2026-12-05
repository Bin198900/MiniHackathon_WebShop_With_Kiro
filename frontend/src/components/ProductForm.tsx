import { useState } from 'react'
import type { Product } from '../types'

const CATEGORIES = [
  { slug: 'laptop', name: 'Laptop' },
  { slug: 'dien-thoai', name: 'Điện thoại' },
  { slug: 'may-tinh-bang', name: 'Máy tính bảng' },
  { slug: 'phu-kien', name: 'Phụ kiện' },
]
const GRADES = [
  { code: 'A', name: 'Như mới' },
  { code: 'B', name: 'Trầy nhẹ' },
  { code: 'C', name: 'Trầy rõ' },
  { code: 'Parts', name: 'Lấy linh kiện' },
]
const NO_BATTERY_CATEGORIES = ['phu-kien']

interface Props {
  initial?: Product
  onSave: (data: Omit<Product, 'id'>) => Promise<void>
  onCancel: () => void
}

export function ProductForm({ initial, onSave, onCancel }: Props) {
  const [name, setName] = useState(initial?.name ?? '')
  const [category, setCategory] = useState(initial?.category ?? 'laptop')
  const [grade, setGrade] = useState(initial?.grade ?? 'A')
  const [battery, setBattery] = useState<string>(
    initial?.battery != null ? String(initial.battery) : ''
  )
  const [price, setPrice] = useState(String(initial?.price ?? ''))
  const [stock, setStock] = useState(String(initial?.stock ?? ''))
  const [description, setDescription] = useState(initial?.description ?? '')
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const noBattery = NO_BATTERY_CATEGORIES.includes(category)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !price || !stock) {
      setError('Vui lòng điền đầy đủ tên, giá và tồn kho.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await onSave({
        name: name.trim(),
        category,
        grade,
        battery: noBattery ? null : battery === '' ? null : Number(battery),
        price: Number(price),
        stock: Number(stock),
        description: description.trim(),
        imageUrl: imageUrl.trim(),
      })
    } catch {
      setError('Lưu thất bại. Vui lòng thử lại.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label={initial ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}>
      <div className="modal">
        <h2>{initial ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h2>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="pf-name" className="form-label">Tên</label>
            <input id="pf-name" className="form-input" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="pf-cat" className="form-label">Danh mục</label>
              <select id="pf-cat" className="form-input" value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="pf-grade" className="form-label">Tình trạng</label>
              <select id="pf-grade" className="form-input" value={grade} onChange={(e) => setGrade(e.target.value)}>
                {GRADES.map((g) => <option key={g.code} value={g.code}>{g.code} · {g.name}</option>)}
              </select>
            </div>
          </div>

          <div className="form-row">
            {!noBattery && (
              <div className="form-field">
                <label htmlFor="pf-battery" className="form-label">Pin (%)</label>
                <input id="pf-battery" type="number" className="form-input" min={0} max={100}
                  value={battery} onChange={(e) => setBattery(e.target.value)} />
              </div>
            )}
            <div className="form-field">
              <label htmlFor="pf-price" className="form-label">Giá (VND)</label>
              <input id="pf-price" type="number" className="form-input" min={0}
                value={price} onChange={(e) => setPrice(e.target.value)} required />
            </div>
            <div className="form-field">
              <label htmlFor="pf-stock" className="form-label">Tồn kho</label>
              <input id="pf-stock" type="number" className="form-input" min={0}
                value={stock} onChange={(e) => setStock(e.target.value)} required />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="pf-desc" className="form-label">Mô tả</label>
            <textarea id="pf-desc" className="form-input" rows={3}
              value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>

          <div className="form-field">
            <label htmlFor="pf-img" className="form-label">URL ảnh</label>
            <input id="pf-img" className="form-input" value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="http://localhost:8000/images/..." />
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onCancel} disabled={saving}>
              Huỷ
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Đang lưu…' : 'Lưu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
