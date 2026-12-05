/**
 * Cart state — stored in localStorage so it survives browser refresh.
 */
import type { CartLine, Product } from './types'

const KEY = 'to_cart'

export function loadCart(): CartLine[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as CartLine[]) : []
  } catch {
    return []
  }
}

export function saveCart(lines: CartLine[]): void {
  localStorage.setItem(KEY, JSON.stringify(lines))
}

export function clearCart(): void {
  localStorage.removeItem(KEY)
}

export function addToCart(
  lines: CartLine[],
  product: Product,
  qty: number
): CartLine[] {
  const existing = lines.find((l) => l.product.id === product.id)
  if (existing) {
    return lines.map((l) =>
      l.product.id === product.id
        ? { ...l, quantity: Math.min(l.quantity + qty, product.stock) }
        : l
    )
  }
  return [...lines, { product, quantity: Math.min(qty, product.stock) }]
}

export function updateQty(
  lines: CartLine[],
  productId: string,
  qty: number
): CartLine[] {
  if (qty <= 0) return lines.filter((l) => l.product.id !== productId)
  return lines.map((l) =>
    l.product.id === productId
      ? { ...l, quantity: Math.min(qty, l.product.stock) }
      : l
  )
}

export function removeFromCart(lines: CartLine[], productId: string): CartLine[] {
  return lines.filter((l) => l.product.id !== productId)
}

export function cartItemCount(lines: CartLine[]): number {
  return lines.reduce((s, l) => s + l.quantity, 0)
}

export function cartSubtotal(lines: CartLine[]): number {
  return lines.reduce((s, l) => s + l.product.price * l.quantity, 0)
}

export const SHIPPING_THRESHOLD = 500_000
export const SHIPPING_FEE = 30_000

export function shippingFee(subtotal: number): number {
  return subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
}
