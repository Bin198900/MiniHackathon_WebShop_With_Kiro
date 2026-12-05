import type {
  Meta,
  Product,
  PlaceOrderRequest,
  PlaceOrderResponse,
  ValidationError,
  OutOfStockError,
  AdminOrder,
} from './types'

const BASE = '/api'

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`)
  if (!res.ok) throw new Error(`GET ${path} → ${res.status}`)
  return res.json() as Promise<T>
}

export async function fetchMeta(): Promise<Meta> {
  return get<Meta>('/meta')
}

export async function fetchProducts(): Promise<Product[]> {
  return get<Product[]>('/products')
}

export async function fetchProduct(id: string): Promise<Product> {
  return get<Product>(`/products/${id}`)
}

export async function createProduct(
  data: Omit<Product, 'id'>
): Promise<Product> {
  const res = await fetch(`${BASE}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error(`POST /products → ${res.status}`)
  return res.json() as Promise<Product>
}

export async function updateProduct(
  id: string,
  data: Omit<Product, 'id'>
): Promise<Product> {
  const res = await fetch(`${BASE}/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error(`PUT /products/${id} → ${res.status}`)
  return res.json() as Promise<Product>
}

export type PlaceOrderResult =
  | { ok: true; data: PlaceOrderResponse }
  | { ok: false; type: 'validation'; data: ValidationError }
  | { ok: false; type: 'stock'; data: OutOfStockError }
  | { ok: false; type: 'unknown'; status: number }

export async function placeOrder(
  req: PlaceOrderRequest
): Promise<PlaceOrderResult> {
  const res = await fetch(`${BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  })
  if (res.status === 201) {
    return { ok: true, data: (await res.json()) as PlaceOrderResponse }
  }
  if (res.status === 400) {
    return {
      ok: false,
      type: 'validation',
      data: (await res.json()) as ValidationError,
    }
  }
  if (res.status === 409) {
    return {
      ok: false,
      type: 'stock',
      data: (await res.json()) as OutOfStockError,
    }
  }
  return { ok: false, type: 'unknown', status: res.status }
}

export async function fetchOrders(): Promise<AdminOrder[]> {
  return get<AdminOrder[]>('/orders')
}
