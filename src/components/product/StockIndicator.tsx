'use client'
import { Product, Variant } from '@/payload-types'
import { useSearchParams } from 'next/navigation'
import { useMemo } from 'react'

type Props = {
  product: Product
}

export const StockIndicator: React.FC<Props> = ({ product }) => {
  const searchParams = useSearchParams()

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

  const stockQuantity = useMemo(() => {
    if ((product as any).listingStatus === 'out_of_stock') {
      return 0
    }
    if (product.enableVariants) {
      if (selectedVariant) {
        return selectedVariant.inventory ?? 0
      }
    }
    return product.inventory ?? 0
  }, [product, selectedVariant])

  if (product.enableVariants && !selectedVariant) {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-1.5 border border-border bg-muted/40 text-[11px] uppercase tracking-widest font-semibold text-muted-foreground">
        Select a variant to check availability
      </div>
    )
  }

  if (stockQuantity <= 0) {
    return (
      <div className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 border border-destructive/40 bg-destructive/10 text-destructive">
        <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold">
          <span className="w-2 h-2 rounded-full bg-destructive shrink-0" />
          Out of Stock
        </div>
        <span className="text-[11px] font-normal normal-case tracking-normal text-destructive/90">
          Unavailable for immediate order · Bulk quote available
        </span>
      </div>
    )
  }

  if (stockQuantity <= 10) {
    return (
      <div className="inline-flex items-center gap-2 px-3.5 py-2 border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs uppercase tracking-widest font-semibold">
        <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
        Only {stockQuantity} left in stock
      </div>
    )
  }

  return (
    <div className="inline-flex items-center gap-2 px-3.5 py-2 border border-emerald-600/30 bg-emerald-600/10 text-emerald-700 dark:text-emerald-400 text-xs uppercase tracking-widest font-semibold">
      <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
      In Stock · Ready to Dispatch
    </div>
  )
}
