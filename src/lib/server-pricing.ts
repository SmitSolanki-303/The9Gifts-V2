import type { Payload } from 'payload'
import { calculateGiftWrapFee, calculateOrderBreakdown } from '@/lib/pricing'

export type ValidatedOrderItem = {
  product: string | number
  productTitle: string
  variant?: string | number
  quantity: number
  customizationData?: any
  inventoryTarget: {
    collection: 'products' | 'variants'
    id: string | number
    currentInventory: number
  } | null
}

export async function calculateServerTotals(
  payload: Payload,
  rawItems: any[],
  couponCode?: string,
  shippingState?: string,
): Promise<{
  validatedItems: ValidatedOrderItem[]
  appliedCouponDoc: any
  breakdown: ReturnType<typeof calculateOrderBreakdown>
}> {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error('Cart is empty.')
  }

  let subtotal = 0
  let volumeDiscount = 0
  const validatedItems: ValidatedOrderItem[] = []

  for (const item of rawItems) {
    const quantity = Number(item?.quantity) || 0
    if (quantity <= 0) continue

    const productId = typeof item?.product === 'object' ? item.product?.id : item?.product
    const variantId = typeof item?.variant === 'object' ? item.variant?.id : item?.variant
    if (!productId) {
      throw new Error('Invalid item in cart.')
    }

    const product = (await payload.findByID({
      collection: 'products',
      id: productId,
      depth: 0,
    })) as any

    if (!product) {
      throw new Error('One or more products in your cart are no longer available.')
    }

    let unitPrice = product.priceInINR
    let inventoryTarget: ValidatedOrderItem['inventoryTarget'] = null

    if (variantId) {
      const variant = (await payload.findByID({
        collection: 'variants',
        id: variantId,
        depth: 0,
      })) as any

      if (!variant) {
        throw new Error('Selected product variant is no longer available.')
      }

      if (typeof variant.priceInINR === 'number') {
        unitPrice = variant.priceInINR
      }
      if (typeof variant.inventory === 'number') {
        if (variant.inventory < quantity) {
          throw new Error(`Insufficient stock for "${product.title}".`)
        }
        inventoryTarget = {
          collection: 'variants',
          id: variant.id,
          currentInventory: variant.inventory,
        }
      }
    } else if (typeof product.inventory === 'number') {
      if (product.inventory < quantity) {
        throw new Error(`Insufficient stock for "${product.title}".`)
      }
      inventoryTarget = {
        collection: 'products',
        id: product.id,
        currentInventory: product.inventory,
      }
    }

    if (typeof unitPrice !== 'number' || unitPrice < 0) {
      throw new Error(`Invalid pricing configuration for "${product.title}".`)
    }

    const lineSubtotal = unitPrice * quantity
    subtotal += lineSubtotal

    if (product.enableBulkPricing && Array.isArray(product.bulkPricingTiers)) {
      let activeDiscountPct = 0
      for (const tier of product.bulkPricingTiers) {
        if (quantity >= tier.minQuantity && (!tier.maxQuantity || quantity <= tier.maxQuantity)) {
          activeDiscountPct = tier.discountPercentage || 0
        }
      }
      if (activeDiscountPct > 0) {
        volumeDiscount += lineSubtotal * (activeDiscountPct / 100)
      }
    }

    validatedItems.push({
      product: product.id,
      productTitle: product.title,
      ...(variantId ? { variant: variantId } : {}),
      quantity,
      ...(item.customizationData ? { customizationData: item.customizationData } : {}),
      inventoryTarget,
    })
  }

  if (validatedItems.length === 0) {
    throw new Error('Cart contains no valid items.')
  }

  let couponDiscount = 0
  let appliedCouponDoc: any = null

  if (couponCode && typeof couponCode === 'string' && couponCode.trim()) {
    const cleanCode = couponCode.trim().toUpperCase()
    const couponResult = await payload.find({
      collection: 'coupons',
      where: {
        and: [{ code: { equals: cleanCode } }, { isActive: { equals: true } }],
      },
      limit: 1,
    })

    if (couponResult.docs?.length > 0) {
      const coupon = couponResult.docs[0]
      const now = new Date()
      const withinStart = !coupon.startDate || new Date(coupon.startDate) <= now
      const withinEnd = !coupon.endDate || new Date(coupon.endDate) >= now
      const withinUsage =
        !coupon.maxUsageLimit || (coupon.usageCount || 0) < coupon.maxUsageLimit
      const effectiveSubtotal = Math.max(0, subtotal - volumeDiscount)
      const minOrderPaise = Math.round((coupon.minimumOrderValue || 0) * 100)
      const meetsMinOrder = effectiveSubtotal >= minOrderPaise

      if (withinStart && withinEnd && withinUsage && meetsMinOrder) {
        appliedCouponDoc = coupon
        if (coupon.discountType === 'percentage') {
          couponDiscount = (effectiveSubtotal * (coupon.discountValue || 0)) / 100
          const maxDiscountPaise = coupon.maxDiscountAmount
            ? Math.round(coupon.maxDiscountAmount * 100)
            : 0
          if (maxDiscountPaise > 0 && couponDiscount > maxDiscountPaise) {
            couponDiscount = maxDiscountPaise
          }
        } else if (coupon.discountType === 'fixed_amount') {
          const fixedDiscountPaise = Math.round((coupon.discountValue || 0) * 100)
          couponDiscount = Math.min(fixedDiscountPaise, effectiveSubtotal)
        }
      }
    }
  }

  const giftWrapFee = calculateGiftWrapFee(validatedItems)
  const breakdown = calculateOrderBreakdown({
    subtotal,
    volumeDiscount,
    couponDiscount: Math.round(couponDiscount),
    giftWrapFee,
    isFreeShippingCoupon: appliedCouponDoc?.discountType === 'free_shipping',
    shippingState,
  })

  return {
    validatedItems,
    appliedCouponDoc,
    breakdown,
  }
}
