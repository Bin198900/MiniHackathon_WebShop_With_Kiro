import { describe, it, expect } from 'vitest'
import {
  addToCart,
  updateQty,
  removeFromCart,
  cartItemCount,
  cartSubtotal,
  shippingFee,
  SHIPPING_THRESHOLD,
  SHIPPING_FEE,
} from '../cart'
import type { Product, CartLine } from '../types'

const p1: Product = {
  id: 'd01', name: 'MacBook Air M1', category: 'laptop', grade: 'A',
  battery: 92, price: 14_900_000, stock: 4, description: '', imageUrl: '',
}
const p2: Product = {
  id: 'd09', name: 'Sạc USB-C 20W', category: 'phu-kien', grade: 'A',
  battery: null, price: 190_000, stock: 30, description: '', imageUrl: '',
}

describe('cart helpers', () => {
  it('adds a new product', () => {
    const lines = addToCart([], p1, 1)
    expect(lines).toHaveLength(1)
    expect(lines[0].quantity).toBe(1)
  })

  it('increments quantity for existing product', () => {
    const lines = addToCart([{ product: p1, quantity: 2 }], p1, 1)
    expect(lines[0].quantity).toBe(3)
  })

  it('caps quantity at stock', () => {
    const lines = addToCart([], p1, 99)
    expect(lines[0].quantity).toBe(p1.stock)
  })

  it('removes when qty set to 0', () => {
    const lines: CartLine[] = [{ product: p1, quantity: 2 }]
    expect(updateQty(lines, p1.id, 0)).toHaveLength(0)
  })

  it('counts all units', () => {
    const lines: CartLine[] = [
      { product: p1, quantity: 2 },
      { product: p2, quantity: 5 },
    ]
    expect(cartItemCount(lines)).toBe(7)
  })

  it('calculates subtotal', () => {
    const lines: CartLine[] = [{ product: p1, quantity: 1 }]
    expect(cartSubtotal(lines)).toBe(14_900_000)
  })

  it('removes a line', () => {
    const lines: CartLine[] = [
      { product: p1, quantity: 1 },
      { product: p2, quantity: 1 },
    ]
    expect(removeFromCart(lines, p1.id)).toHaveLength(1)
  })
})

describe('shippingFee', () => {
  it('free shipping at or above threshold', () => {
    expect(shippingFee(SHIPPING_THRESHOLD)).toBe(0)
    expect(shippingFee(1_000_000)).toBe(0)
  })

  it('charges fee below threshold', () => {
    expect(shippingFee(SHIPPING_THRESHOLD - 1)).toBe(SHIPPING_FEE)
    expect(shippingFee(190_000)).toBe(SHIPPING_FEE)
    expect(shippingFee(0)).toBe(SHIPPING_FEE)
  })

  it('free shipping for USB-C charger alone is charged (190k < 500k)', () => {
    const lines: CartLine[] = [{ product: p2, quantity: 1 }]
    expect(shippingFee(cartSubtotal(lines))).toBe(SHIPPING_FEE)
  })
})
