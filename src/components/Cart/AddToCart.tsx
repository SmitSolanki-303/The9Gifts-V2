'use client'

import { Button } from '@/components/ui/button'
import type { Product, Variant } from '@/payload-types'

import { useCart, useCurrency } from '@payloadcms/plugin-ecommerce/client/react'
import clsx from 'clsx'
import { useSearchParams } from 'next/navigation'
import React, { useCallback, useMemo, useState, useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { MinusIcon, PlusIcon, Check } from 'lucide-react'
import { RequestQuoteModal } from '@/components/RequestQuoteModal'
import { GIFT_WRAP_FEE_PAISE, type CustomizationData } from '@/lib/pricing'

type Props = {
  product: Product
  customizationData?: CustomizationData
}

export function AddToCart({ product, customizationData }: Props) {
  const { addItem, cart, isLoading } = useCart()
  const { currency, formatCurrency } = useCurrency()
  const searchParams = useSearchParams()
  const [quantity, setQuantity] = useState(1)
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false)
  
  const [showStickyBar, setShowStickyBar] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.boundingClientRect.top < 0 && !entry.isIntersecting) {
          setShowStickyBar(true)
        } else {
          setShowStickyBar(false)
        }
      },
      { threshold: 0 }
    )

    if (containerRef.current) {
      observer.observe(containerRef.current)
    }

    return () => observer.disconnect()
  }, [])

  const variants = product.variants?.docs || []
  const hasVariants = product.enableVariants && variants.length > 0

  const selectedVariant = useMemo<Variant | undefined>(() => {
    if (hasVariants) {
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
  }, [hasVariants, searchParams, variants])

  const addToCart = useCallback(
    (e: React.FormEvent<HTMLButtonElement>) => {
      e.preventDefault()

      // Validate required customization fields only when enabled by admin
      const p = product as any
      if (p.enableCustomization) {
        if (p.enableNameInput && p.nameInputRequired) {
          const textLabel = p.nameInputLabel?.trim() || 'Enter Name / Custom Text'
          if (!customizationData?.fields?.[textLabel]?.trim()) {
            toast.error(`Please fill in "${textLabel}".`)
            return
          }
        }
        if (p.enableLogoUpload && p.logoUploadRequired) {
          const logoLabel = p.logoUploadLabel?.trim() || 'Upload Logo / Artwork'
          if (!customizationData?.uploadedFiles?.[logoLabel]?.url) {
            toast.error(`Please upload "${logoLabel}".`)
            return
          }
        }
      }

      const hasCustomization = Boolean(
        customizationData &&
          (customizationData.giftWrap ||
            Object.keys(customizationData.fields || {}).length > 0 ||
            Object.keys(customizationData.uploadedFiles || {}).length > 0),
      )

      addItem(
        {
          product: product.id,
          variant: selectedVariant?.id ?? undefined,
          ...(hasCustomization ? { customizationData } : {}),
        } as any,
        quantity,
      ).then(() => {
        toast.success(`Added ${quantity} item(s) to cart.`)
        setQuantity(1)
      })
    },
    [addItem, product, selectedVariant, quantity, customizationData],
  )

  const maxQuantity = useMemo<number>(() => {
    let limit = 500; // new reasonable bulk limit
    const inventory = hasVariants ? (selectedVariant?.inventory || 0) : (product.inventory || 0)
    if (inventory > 0 && inventory < limit) limit = inventory;

    const existingItem = cart?.items?.find((item) => {
      const productID = typeof item.product === 'object' ? item.product?.id : item.product
      const variantID = item.variant ? (typeof item.variant === 'object' ? item.variant?.id : item.variant) : undefined
      
      if (productID === product.id) {
        if (hasVariants) return variantID === selectedVariant?.id
        return true
      }
      return false
    })

    if (existingItem) {
      limit -= existingItem.quantity
    }
    return Math.max(0, limit)
  }, [selectedVariant, product, cart?.items, hasVariants])

  const disabled = useMemo<boolean>(() => {
    if (maxQuantity === 0) return true;
    
    if (hasVariants) {
      if (!selectedVariant) {
        return true
      }
    }

    return false
  }, [selectedVariant, hasVariants, maxQuantity])

  const priceField = `priceIn${currency.code}` as keyof Product | keyof Variant
  const productPrice = (product[priceField as keyof Product] as number | null | undefined) ?? 0
  const lowestVariantPrice = useMemo(() => {
    if (!hasVariants) return productPrice
    const prices = variants
      .filter((v): v is Variant => typeof v === 'object' && v !== null)
      .map((v) => v[priceField as keyof Variant] as number | null | undefined)
      .filter((p): p is number => typeof p === 'number' && p > 0)
    return prices.length > 0 ? Math.min(...prices) : productPrice
  }, [hasVariants, variants, priceField, productPrice])

  const baseUnitPrice = hasVariants
    ? ((selectedVariant?.[priceField as keyof Variant] as number | null | undefined) ??
        (productPrice > 0 ? productPrice : lowestVariantPrice))
    : productPrice

  // Calculate active discount based on quantity
  const activeDiscountPercentage = useMemo(() => {
    // @ts-ignore (in case Payload types aren't perfectly synced yet)
    if (!product.enableBulkPricing || !product.bulkPricingTiers) return 0
    // @ts-ignore
    const tiers = product.bulkPricingTiers || []
    
    let discount = 0
    tiers.forEach((tier: any) => {
      if (quantity >= tier.minQuantity) {
        if (!tier.maxQuantity || quantity <= tier.maxQuantity) {
          discount = tier.discountPercentage
        } else if (quantity > tier.maxQuantity) {
           // Wait, if quantity is greater than this tier's max, we should look for the next tier
           // Assuming tiers are processed in order, we let the loop continue
        }
      }
    })
    return discount
  }, [product, quantity])

  const finalUnitPrice = baseUnitPrice * (1 - (activeDiscountPercentage / 100))
  const giftWrapAddon = customizationData?.giftWrap ? GIFT_WRAP_FEE_PAISE : 0
  const totalPrice = finalUnitPrice * quantity + giftWrapAddon
  const isEnquiryOnly = (product as any).primaryCta === 'enquiry_quote' || baseUnitPrice <= 0

  const increaseQuantity = () => setQuantity((prev) => (prev < maxQuantity ? prev + 1 : prev))
  const decreaseQuantity = () => setQuantity((prev) => (prev > 1 ? prev - 1 : 1))

  if (isEnquiryOnly) {
    return (
      <div className="flex flex-col gap-4 mt-4 w-full">
        <Button
          aria-label="Enquiry / Request Quote"
          className="w-full rounded-sm font-semibold tracking-widest uppercase h-12"
          onClick={() => setIsQuoteModalOpen(true)}
          type="button"
        >
          Enquiry / Request Bulk Quote
        </Button>
        <RequestQuoteModal
          isOpen={isQuoteModalOpen}
          setIsOpen={setIsQuoteModalOpen}
          product={product}
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 mt-6">
      
      {/* Dynamic Tiered Pricing Table */}
      {/* @ts-ignore */}
      {product.enableBulkPricing && product.bulkPricingTiers && product.bulkPricingTiers.length > 0 && (
        <div className="border border-border rounded-sm overflow-hidden bg-accent/20">
          <div className="bg-accent/40 p-2 border-b border-border text-center">
            <span className="text-xs uppercase tracking-widest font-semibold text-foreground">Bulk Volume Pricing</span>
          </div>
          <div className="flex divide-x divide-border overflow-x-auto">
            {/* @ts-ignore */}
            {product.bulkPricingTiers.map((tier: any, idx: number) => {
              const isActive = activeDiscountPercentage === tier.discountPercentage && quantity >= tier.minQuantity && (!tier.maxQuantity || quantity <= tier.maxQuantity)
              return (
                <div key={idx} className={clsx("flex flex-col items-center justify-center p-3 grow text-center transition-colors min-w-[90px]", {
                  "bg-primary/10": isActive
                })}>
                  <span className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
                    {tier.maxQuantity ? `${tier.minQuantity} - ${tier.maxQuantity}` : `${tier.minQuantity}+`} pcs
                  </span>
                  <span className="text-sm font-semibold text-foreground">
                    {tier.discountPercentage}% OFF
                  </span>
                  {isActive && <Check className="w-3 h-3 text-primary mt-1" />}
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <label htmlFor="quantity" className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Quantity</label>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center border border-border rounded-sm bg-transparent overflow-hidden h-12 w-32 shrink-0">
            <button 
              type="button"
              onClick={decreaseQuantity}
              disabled={quantity <= 1 || disabled || isLoading}
              className="w-10 h-full flex items-center justify-center text-muted-foreground hover:bg-accent hover:text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <MinusIcon className="w-4 h-4" />
            </button>
            <input 
              id="quantity"
              type="number"
              min={1}
              max={maxQuantity}
              value={quantity}
              onChange={(e) => {
                let val = parseInt(e.target.value)
                if (isNaN(val) || val < 1) val = 1
                if (val > maxQuantity) val = maxQuantity
                setQuantity(val)
              }}
              className="grow h-full w-full bg-transparent text-center text-sm font-semibold focus:outline-none appearance-none"
              style={{ MozAppearance: 'textfield' }}
              disabled={disabled || isLoading}
            />
            <button 
              type="button"
              onClick={increaseQuantity}
              disabled={quantity >= maxQuantity || disabled || isLoading}
              className="w-10 h-full flex items-center justify-center text-muted-foreground hover:bg-accent hover:text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <PlusIcon className="w-4 h-4" />
            </button>
          </div>
          
          <div className="flex flex-col">
            <div className="flex items-end gap-2">
              <span className="text-xl font-bold text-foreground leading-none">
                {formatCurrency(totalPrice)}
              </span>
              {activeDiscountPercentage > 0 && (
                <span className="text-sm line-through text-muted-foreground/60 leading-none mb-[2px]">
                  {formatCurrency(baseUnitPrice * quantity)}
                </span>
              )}
            </div>
            <span className="text-xs text-muted-foreground mt-1">
              {activeDiscountPercentage > 0 ? (
                <>
                  <span className="text-primary font-semibold">{formatCurrency(finalUnitPrice)}</span> per unit 
                  <span className="text-primary/70"> (Saved {activeDiscountPercentage}%)</span>
                </>
              ) : (
                `${formatCurrency(baseUnitPrice)} per unit`
              )}
            </span>
          </div>
        </div>
        
        {maxQuantity === 0 && <span className="text-xs text-destructive font-semibold mt-1">Out of stock</span>}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mt-2" ref={containerRef}>
        <Button
          aria-label="Add to cart"
          className={clsx('w-full sm:w-1/2 rounded-sm font-semibold tracking-widest uppercase h-12', {
            'hover:opacity-90': true,
          })}
          disabled={disabled || isLoading || maxQuantity === 0}
          onClick={addToCart}
          type="button"
        >
          {maxQuantity === 0 ? 'Out of Stock' : 'Add To Cart'}
        </Button>
        <Button
          aria-label="Request Bulk Quote"
          variant="outline"
          className="w-full sm:w-1/2 rounded-sm font-semibold tracking-widest uppercase h-12 border-primary text-primary hover:bg-primary hover:!text-primary-foreground transition-all"
          onClick={() => setIsQuoteModalOpen(true)}
          type="button"
        >
          Request Bulk Quote
        </Button>
      </div>

      {/* Sticky Mobile Add To Cart Bar */}
      <div 
        className={clsx(
          "md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-t border-border p-4 flex items-center justify-between transition-transform duration-300",
          {
            "translate-y-0 shadow-[0_-10px_40px_rgba(0,0,0,0.1)]": showStickyBar,
            "translate-y-full": !showStickyBar
          }
        )}
      >
        <div className="flex flex-col">
          <span className="text-sm font-semibold truncate max-w-[150px]">{product.title}</span>
          <span className="text-primary font-bold">{formatCurrency(totalPrice)}</span>
        </div>
        <Button
          aria-label="Add to cart sticky"
          className="rounded-sm font-semibold tracking-widest uppercase h-10 px-6"
          disabled={disabled || isLoading || maxQuantity === 0}
          onClick={addToCart}
          type="button"
        >
          {maxQuantity === 0 ? 'Out of Stock' : 'Add To Cart'}
        </Button>
      </div>

      <RequestQuoteModal isOpen={isQuoteModalOpen} setIsOpen={setIsQuoteModalOpen} product={product} />
    </div>
  )
}
