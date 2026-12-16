'use client'

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import type { Cart, Product, Variant } from '@/payload-types'
import { toast } from 'sonner'

type CartType = Cart | null | undefined

type CartUIContextValue = {
  isCartOpen: boolean
  setIsCartOpen: (open: boolean) => void
  openCart: () => void
  closeCart: () => void
  displayCart: CartType
  isSyncing: boolean
  optimisticAddItem: (args: {
    item: {
      product: Product['id']
      variant?: Variant['id']
      customizationData?: any
    }
    productDoc: Product
    variantDoc?: Variant
    quantity?: number
  }) => void
  optimisticIncrementItem: (itemId: string) => void
  optimisticDecrementItem: (itemId: string) => void
  optimisticRemoveItem: (itemId: string) => void
}

const CartUIContext = createContext<CartUIContextValue | null>(null)

function getItemUnitPrice(productDoc?: Product | null, variantDoc?: Variant | null): number {
  if (variantDoc && typeof variantDoc.priceInINR === 'number') {
    return variantDoc.priceInINR
  }
  if (productDoc && typeof productDoc.priceInINR === 'number') {
    return productDoc.priceInINR
  }
  return 0
}

function recalculateSubtotal(items: NonNullable<Cart['items']>): number {
  return items.reduce((sum, item) => {
    const productDoc = typeof item.product === 'object' ? (item.product as Product) : null
    const variantDoc = typeof item.variant === 'object' ? (item.variant as Variant) : null
    const unitPrice = getItemUnitPrice(productDoc, variantDoc)
    return sum + unitPrice * (item.quantity || 0)
  }, 0)
}

export function CartUIProvider({ children }: { children: React.ReactNode }) {
  const { cart, addItem, incrementItem, decrementItem, removeItem } = useCart()
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [displayCart, setDisplayCart] = useState<CartType>(cart)
  const [pendingCount, setPendingCount] = useState(0)

  const pendingCountRef = useRef(0)
  const displayCartRef = useRef<CartType>(cart)
  const serverCartRef = useRef<CartType>(cart)

  serverCartRef.current = cart

  useEffect(() => {
    if (pendingCountRef.current === 0) {
      displayCartRef.current = cart
      setDisplayCart(cart)
    }
  }, [cart])

  const openCart = useCallback(() => setIsCartOpen(true), [])
  const closeCart = useCallback(() => setIsCartOpen(false), [])

  const beginSync = useCallback(() => {
    pendingCountRef.current += 1
    setPendingCount(pendingCountRef.current)
  }, [])

  const endSync = useCallback(() => {
    pendingCountRef.current = Math.max(0, pendingCountRef.current - 1)
    setPendingCount(pendingCountRef.current)
    if (pendingCountRef.current === 0) {
      displayCartRef.current = serverCartRef.current
      setDisplayCart(serverCartRef.current)
    }
  }, [])

  const optimisticAddItem = useCallback<CartUIContextValue['optimisticAddItem']>(
    ({ item, productDoc, variantDoc, quantity = 1 }) => {
      const currentCart = displayCartRef.current
      const existingItems = Array.isArray(currentCart?.items) ? [...currentCart.items] : []
      const newCustomJson = JSON.stringify(item.customizationData ?? null)

      const matchIndex = existingItems.findIndex((existing) => {
        const existingProductId =
          typeof existing.product === 'object' ? existing.product?.id : existing.product
        const existingVariantId = existing.variant
          ? typeof existing.variant === 'object'
            ? existing.variant?.id
            : existing.variant
          : undefined
        const existingCustomJson = JSON.stringify((existing as any).customizationData ?? null)

        return (
          existingProductId === item.product &&
          (existingVariantId ?? undefined) === (item.variant ?? undefined) &&
          existingCustomJson === newCustomJson
        )
      })

      if (matchIndex > -1) {
        const existing = existingItems[matchIndex]
        existingItems[matchIndex] = {
          ...existing,
          quantity: (existing.quantity || 0) + quantity,
        }
      } else {
        existingItems.push({
          id: `optimistic-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          product: productDoc,
          variant: variantDoc ?? null,
          quantity,
          ...(item.customizationData ? { customizationData: item.customizationData } : {}),
        } as NonNullable<Cart['items']>[number])
      }

      const nextCart: Cart = {
        ...(currentCart || ({ id: 0, createdAt: '', updatedAt: '' } as Cart)),
        items: existingItems,
        subtotal: recalculateSubtotal(existingItems),
      }

      displayCartRef.current = nextCart
      setDisplayCart(nextCart)
      setIsCartOpen(true)

      beginSync()
      addItem(item as any, quantity)
        .catch(() => {
          toast.error('Could not add item to cart. Please try again.')
        })
        .finally(() => {
          endSync()
        })
    },
    [addItem, beginSync, endSync],
  )

  const optimisticIncrementItem = useCallback(
    (itemId: string) => {
      const currentCart = displayCartRef.current
      if (!currentCart?.items) return

      const nextItems = currentCart.items.map((item) =>
        item.id === itemId ? { ...item, quantity: (item.quantity || 0) + 1 } : item,
      )
      const nextCart: Cart = {
        ...currentCart,
        items: nextItems,
        subtotal: recalculateSubtotal(nextItems),
      }

      displayCartRef.current = nextCart
      setDisplayCart(nextCart)

      if (itemId.startsWith('optimistic-')) return

      beginSync()
      incrementItem(itemId)
        .catch(() => {
          toast.error('Could not update quantity. Please try again.')
        })
        .finally(() => {
          endSync()
        })
    },
    [incrementItem, beginSync, endSync],
  )

  const optimisticDecrementItem = useCallback(
    (itemId: string) => {
      const currentCart = displayCartRef.current
      if (!currentCart?.items) return

      const nextItems = currentCart.items
        .map((item) =>
          item.id === itemId ? { ...item, quantity: (item.quantity || 0) - 1 } : item,
        )
        .filter((item) => (item.quantity || 0) > 0)

      const nextCart: Cart = {
        ...currentCart,
        items: nextItems,
        subtotal: recalculateSubtotal(nextItems),
      }

      displayCartRef.current = nextCart
      setDisplayCart(nextCart)

      if (itemId.startsWith('optimistic-')) return

      beginSync()
      decrementItem(itemId)
        .catch(() => {
          toast.error('Could not update quantity. Please try again.')
        })
        .finally(() => {
          endSync()
        })
    },
    [decrementItem, beginSync, endSync],
  )

  const optimisticRemoveItem = useCallback(
    (itemId: string) => {
      const currentCart = displayCartRef.current
      if (!currentCart?.items) return

      const nextItems = currentCart.items.filter((item) => item.id !== itemId)
      const nextCart: Cart = {
        ...currentCart,
        items: nextItems,
        subtotal: recalculateSubtotal(nextItems),
      }

      displayCartRef.current = nextCart
      setDisplayCart(nextCart)

      if (itemId.startsWith('optimistic-')) return

      beginSync()
      removeItem(itemId)
        .catch(() => {
          toast.error('Could not remove item. Please try again.')
        })
        .finally(() => {
          endSync()
        })
    },
    [removeItem, beginSync, endSync],
  )

  const value = useMemo<CartUIContextValue>(
    () => ({
      isCartOpen,
      setIsCartOpen,
      openCart,
      closeCart,
      displayCart,
      isSyncing: pendingCount > 0,
      optimisticAddItem,
      optimisticIncrementItem,
      optimisticDecrementItem,
      optimisticRemoveItem,
    }),
    [
      isCartOpen,
      openCart,
      closeCart,
      displayCart,
      pendingCount,
      optimisticAddItem,
      optimisticIncrementItem,
      optimisticDecrementItem,
      optimisticRemoveItem,
    ],
  )

  return <CartUIContext.Provider value={value}>{children}</CartUIContext.Provider>
}

export function useCartUI() {
  const ctx = useContext(CartUIContext)
  if (!ctx) {
    throw new Error('useCartUI must be used within CartUIProvider')
  }
  return ctx
}
