'use client'

import { Button } from '@/components/ui/button'
import type { Product, Variant } from '@/payload-types'

import { useCart, useCurrency } from '@payloadcms/plugin-ecommerce/client/react'
import clsx from 'clsx'
import { useSearchParams } from 'next/navigation'
import React, { useCallback, useMemo, useState } from 'react'
import { toast } from 'sonner'
type Props = {
  product: Product
}

export function AddToCart({ product }: Props) {
  const { addItem, cart, isLoading } = useCart()
  const { currency, formatCurrency } = useCurrency()
  const searchParams = useSearchParams()
  const [quantity, setQuantity] = useState(1)

  const variants = product.variants?.docs || []

  const selectedVariant = useMemo<Variant | undefined>(() => {
    if (product.enableVariants && variants.length) {
      const variantId = searchParams.get('variant')

      const validVariant = variants.find((variant) => {
        if (typeof variant === 'object') {
          return String(variant.id) === variantId
        }
        return String(variant) === variantId
      })

      if (validVariant && typeof validVariant === 'object') {
        return validVariant
      }
    }

    return undefined
  }, [product.enableVariants, searchParams, variants])

  const addToCart = useCallback(
    (e: React.FormEvent<HTMLButtonElement>) => {
      e.preventDefault()

      addItem({
        product: product.id,
        variant: selectedVariant?.id ?? undefined,
      }, quantity).then(() => {
        toast.success(`Added ${quantity} item(s) to cart.`)
        setQuantity(1)
      })
    },
    [addItem, product, selectedVariant, quantity],
  )

  const maxQuantity = useMemo<number>(() => {
    let limit = 10; // reasonable max per order
    const inventory = product.enableVariants ? (selectedVariant?.inventory || 0) : (product.inventory || 0)
    if (inventory > 0 && inventory < limit) limit = inventory;

    const existingItem = cart?.items?.find((item) => {
      const productID = typeof item.product === 'object' ? item.product?.id : item.product
      const variantID = item.variant ? (typeof item.variant === 'object' ? item.variant?.id : item.variant) : undefined
      
      if (productID === product.id) {
        if (product.enableVariants) return variantID === selectedVariant?.id
        return true
      }
      return false
    })

    if (existingItem) {
      limit -= existingItem.quantity
    }
    return Math.max(0, limit)
  }, [selectedVariant, product, cart?.items])

  const disabled = useMemo<boolean>(() => {
    if (maxQuantity === 0) return true;
    
    if (product.enableVariants) {
      if (!selectedVariant) {
        return true
      }
    }

    return false
  }, [selectedVariant, product, maxQuantity])

  const priceField = `priceIn${currency.code}` as keyof Product | keyof Variant
  const unitPrice = product.enableVariants ? (selectedVariant ? (selectedVariant[priceField as keyof Variant] as number) : 0) : (product[priceField as keyof Product] as number)

  return (
    <div className="flex flex-col gap-6 mt-6">
      <div className="flex flex-col gap-2">
        <label htmlFor="quantity" className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Quantity</label>
        <select 
          id="quantity" 
          value={quantity} 
          onChange={(e) => setQuantity(Number(e.target.value))}
          className="flex h-10 w-full items-center justify-between rounded-sm border border-border bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-foreground focus:border-foreground disabled:cursor-not-allowed disabled:opacity-50 transition-colors cursor-pointer"
          disabled={maxQuantity === 0 || disabled || isLoading}
        >
          {maxQuantity === 0 ? (
            <option value={1}>Out of stock</option>
          ) : (
            Array.from({ length: maxQuantity }, (_, i) => i + 1).map((num) => (
              <option key={num} value={num}>
                {num} ({typeof unitPrice === 'number' ? formatCurrency(unitPrice) : `${currency.symbol}0.00`} / unit)
              </option>
            ))
          )}
        </select>
      </div>

      <Button
        aria-label="Add to cart"
        className={clsx('w-full rounded-sm font-semibold tracking-widest uppercase h-12', {
          'hover:opacity-90': true,
        })}
        disabled={disabled || isLoading || maxQuantity === 0}
        onClick={addToCart}
        type="button"
      >
        {maxQuantity === 0 ? 'Out of Stock' : 'Add To Cart'}
      </Button>
    </div>
  )
}
