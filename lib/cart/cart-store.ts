'use client'

import {
  SERVICE_BASE_PRICES,
  getUnitPrice,
} from '@/lib/pricing/catalog'

export { SERVICE_BASE_PRICES }

export interface CartItem {
  id: string
  serviceType: string
  serviceSlug: string
  title: string
  whatYouWant?: string
  creativeType?: string
  orderId: string
  expectedDelivery: string
  price: number
  quantity: number
  unitLabel?: string
  urgentCharge?: number
  contentHelpCharge?: number
}

export function getServiceBasePrice(serviceSlug?: string, whatYouWant?: string): number {
  return getUnitPrice(serviceSlug, whatYouWant)
}

export function getCartItemTotal(item: CartItem): number {
  const unitPrice = Number(item.price) || 0
  const qty = Math.max(1, Number(item.quantity) || 1)
  const urgentCharge = Number(item.urgentCharge) || 0
  const contentHelpCharge = Number(item.contentHelpCharge) || 0
  return unitPrice * qty + urgentCharge + contentHelpCharge
}

const DEFAULT_ITEMS: CartItem[] = []

export const COUPON_DISCOUNTS: Record<string, number> = {
  PILOT10: 0.10,
  FIRST20: 0.20,
  MENEW15: 0.15,
}

const STORAGE_KEY = 'menew_cart_items'
const COUPON_KEY = 'menew_applied_coupon'

export function getCartItems(): CartItem[] {
  if (typeof window === 'undefined') return []
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    if (!data) return []
    const parsed = JSON.parse(data)
    if (Array.isArray(parsed)) {
      // Filter out any stale dummy mock items from earlier tests
      return parsed.filter((item) => item.orderId !== '23456789' && item.id !== 'req-1')
    }
    return []
  } catch {
    return []
  }
}

export function saveCartItems(items: CartItem[]) {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

export function updateCartItemQuantity(id: string, quantity: number): CartItem[] {
  const items = getCartItems().map((item) =>
    item.id === id ? { ...item, quantity: Math.max(1, quantity) } : item
  )
  saveCartItems(items)
  return items
}

export function addCartItem(item: Omit<CartItem, 'id' | 'orderId' | 'expectedDelivery'>): CartItem {
  const items = getCartItems()
  const randomId = Math.floor(10000000 + Math.random() * 90000000).toString()
  const futureDays = item.serviceSlug === 'graphic_design' ? 1 : 2
  const futureDate = new Date(Date.now() + futureDays * 86400000).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  const newItem: CartItem = {
    ...item,
    id: `req-${Date.now()}`,
    orderId: randomId,
    expectedDelivery: futureDate,
  }

  const updated = [...items, newItem]
  saveCartItems(updated)
  return newItem
}

export function removeCartItem(id: string) {
  const items = getCartItems().filter((item) => item.id !== id)
  saveCartItems(items)
  return items
}

export function getAppliedCoupon(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(COUPON_KEY)
}

export function setAppliedCoupon(code: string | null) {
  if (typeof window === 'undefined') return
  if (code) {
    localStorage.setItem(COUPON_KEY, code.toUpperCase())
  } else {
    localStorage.removeItem(COUPON_KEY)
  }
}
