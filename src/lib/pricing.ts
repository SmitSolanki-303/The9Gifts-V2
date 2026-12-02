export const GIFT_WRAP_FEE_PAISE = 19900 // ₹199.00
export const FREE_SHIPPING_THRESHOLD_PAISE = 200000 // ₹2,000.00
export const STANDARD_SHIPPING_FEE_PAISE = 14900 // ₹149.00
export const GST_RATE = 0.18 // 18% GST
export const BUSINESS_HOME_STATE = 'maharashtra'

export interface CustomizationData {
  fields?: Record<string, string>
  uploadedFiles?: Record<string, { mediaId?: number | string; url: string; filename: string }>
  font?: string
  placement?: string
  giftWrap?: boolean
  giftMessage?: string
}

export function calculateGiftWrapFee(items: Array<{ customizationData?: CustomizationData | null }>): number {
  let giftWrapTotal = 0
  for (const item of items) {
    if (item.customizationData?.giftWrap) {
      giftWrapTotal += GIFT_WRAP_FEE_PAISE
    }
  }
  return giftWrapTotal
}

export function calculateOrderBreakdown({
  subtotal,
  volumeDiscount = 0,
  couponDiscount = 0,
  giftWrapFee = 0,
  isFreeShippingCoupon = false,
  shippingState = '',
}: {
  subtotal: number
  volumeDiscount?: number
  couponDiscount?: number
  giftWrapFee?: number
  isFreeShippingCoupon?: boolean
  shippingState?: string | null
}) {
  const discountedMerchandise = Math.max(0, subtotal - volumeDiscount - couponDiscount)
  const taxableValue = discountedMerchandise + giftWrapFee
  const gstAmount = Math.round(taxableValue * GST_RATE)

  const qualifiesForFreeShipping =
    isFreeShippingCoupon || discountedMerchandise >= FREE_SHIPPING_THRESHOLD_PAISE || subtotal === 0
  const shippingAmount = qualifiesForFreeShipping ? 0 : STANDARD_SHIPPING_FEE_PAISE

  const isIntraState =
    Boolean(shippingState) && shippingState!.trim().toLowerCase() === BUSINESS_HOME_STATE

  const cgstAmount = isIntraState ? Math.round(gstAmount / 2) : 0
  const sgstAmount = isIntraState ? gstAmount - cgstAmount : 0
  const igstAmount = isIntraState ? 0 : gstAmount

  const grandTotal = Math.max(0, Math.round(taxableValue + gstAmount + shippingAmount))

  return {
    subtotal,
    volumeDiscount,
    couponDiscount,
    giftWrapFee,
    taxableValue,
    gstAmount,
    cgstAmount,
    sgstAmount,
    igstAmount,
    isIntraState,
    shippingAmount,
    grandTotal,
  }
}
