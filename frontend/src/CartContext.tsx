import React, { createContext, useContext, useState } from 'react'
import type { CartLine, Product } from './types'
import {
  loadCart,
  saveCart,
  clearCart,
  addToCart,
  updateQty,
  removeFromCart,
  cartItemCount,
  cartSubtotal,
  shippingFee,
} from './cart'

interface CartContextValue {
  lines: CartLine[]
  itemCount: number
  subtotal: number
  shipping: number
  total: number
  add: (product: Product, qty: number) => void
  setQty: (productId: string, qty: number) => void
  remove: (productId: string) => void
  clear: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(() => loadCart())

  function persist(next: CartLine[]) {
    setLines(next)
    saveCart(next)
  }

  const subtotal = cartSubtotal(lines)
  const shipping = shippingFee(subtotal)

  const value: CartContextValue = {
    lines,
    itemCount: cartItemCount(lines),
    subtotal,
    shipping,
    total: subtotal + shipping,
    add: (p, qty) => persist(addToCart(lines, p, qty)),
    setQty: (id, qty) => persist(updateQty(lines, id, qty)),
    remove: (id) => persist(removeFromCart(lines, id)),
    clear: () => { persist([]); clearCart() },
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
