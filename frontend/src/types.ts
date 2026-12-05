export interface Category {
  slug: string
  name: string
}

export interface Grade {
  code: string
  name: string
}

export interface Meta {
  categories: Category[]
  grades: Grade[]
}

export interface Product {
  id: string
  name: string
  category: string
  grade: string
  battery: number | null
  price: number
  stock: number
  description: string
  imageUrl: string
}

export interface CartLine {
  product: Product
  quantity: number
}

export interface OrderLine {
  productId: string
  quantity: number
}

export interface CustomerInfo {
  name: string
  phone: string
  email: string
  address: string
}

export interface PlaceOrderRequest {
  customer: CustomerInfo
  lines: OrderLine[]
}

export interface PlaceOrderResponse {
  code: string
  total: number
  status: string
}

export interface ValidationError {
  error: 'VALIDATION'
  fields: Record<string, string>
}

export interface OutOfStockError {
  error: 'OUT_OF_STOCK'
  items: { productId: string; available: number }[]
}

export interface AdminOrder {
  code: string
  customerName: string
  phone: string
  total: number
  status: string
  createdAt: string
  lines: { productName: string; quantity: number; unitPrice: number }[]
  shipping: number
  subtotal: number
}
