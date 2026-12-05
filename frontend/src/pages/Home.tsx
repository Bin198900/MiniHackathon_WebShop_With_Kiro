import { useEffect, useState } from 'react'
import { fetchProducts, fetchMeta } from '../api'
import type { Product, Meta } from '../types'
import { ProductCard } from '../components/ProductCard'

export function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [meta, setMeta] = useState<Meta>({ categories: [], grades: [] })
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [grade, setGrade] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([fetchProducts(), fetchMeta()])
      .then(([p, m]) => {
        setProducts(p)
        setMeta(m)
      })
      .catch(() => setError('Không thể tải sản phẩm. Vui lòng thử lại.'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase())
    const matchCat = !category || p.category === category
    const matchGrade = !grade || p.grade === grade
    return matchSearch && matchCat && matchGrade
  })

  return (
    <main className="page-home">
      <section className="home-hero">
        <h1>Thiết bị tân trang, giá thật</h1>
        <p className="home-tagline">Mỗi sản phẩm đều ghi rõ tình trạng và phần trăm pin.</p>
      </section>

      <div className="filters">
        <input
          type="search"
          className="filter-input"
          placeholder="Tìm theo tên…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Tìm sản phẩm"
        />
        <select
          className="filter-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Lọc theo danh mục"
        >
          <option value="">Tất cả danh mục</option>
          {meta.categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          className="filter-select"
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
          aria-label="Lọc theo tình trạng"
        >
          <option value="">Tất cả tình trạng</option>
          {meta.grades.map((g) => (
            <option key={g.code} value={g.code}>
              {g.code} · {g.name}
            </option>
          ))}
        </select>
      </div>

      {loading && <p className="state-msg">Đang tải…</p>}
      {error && <p className="state-msg state-msg--error">{error}</p>}
      {!loading && !error && filtered.length === 0 && (
        <p className="state-msg">Không tìm thấy sản phẩm phù hợp.</p>
      )}

      <div className="product-grid">
        {filtered.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </main>
  )
}
