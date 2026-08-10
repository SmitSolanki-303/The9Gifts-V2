import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { code, cartSubtotal = 0 } = body

    if (!code || typeof code !== 'string') {
      return NextResponse.json(
        { valid: false, message: 'Please provide a coupon code.' },
        { status: 400 },
      )
    }

    const cleanCode = code.trim().toUpperCase()
    const payload = await getPayload({ config: configPromise })

    // Find active coupon
    let couponsResult = await payload.find({
      collection: 'coupons',
      where: {
        and: [
          {
            code: {
              equals: cleanCode,
            },
          },
          {
            isActive: {
              equals: true,
            },
          },
        ],
      },
      limit: 1,
    })

    // If no coupon found in database, check for default starter promo codes and auto-seed
    if (!couponsResult.docs || couponsResult.docs.length === 0) {
      if (cleanCode === 'WELCOME10') {
        const newCoupon = await payload.create({
          collection: 'coupons',
          data: {
            code: 'WELCOME10',
            description: '10% off for first order',
            discountType: 'percentage',
            discountValue: 10,
            minimumOrderValue: 0,
            maxDiscountAmount: 1500,
            isActive: true,
          },
        })
        couponsResult = { docs: [newCoupon] } as any
      } else if (cleanCode === 'LUXURY500') {
        const newCoupon = await payload.create({
          collection: 'coupons',
          data: {
            code: 'LUXURY500',
            description: 'Flat ₹500 off on luxury orders above ₹2,000',
            discountType: 'fixed_amount',
            discountValue: 500,
            minimumOrderValue: 2000,
            isActive: true,
          },
        })
        couponsResult = { docs: [newCoupon] } as any
      }
    }

    if (!couponsResult.docs || couponsResult.docs.length === 0) {
      return NextResponse.json(
        { valid: false, message: `Coupon code "${cleanCode}" is invalid or expired.` },
        { status: 404 },
      )
    }

    const coupon = couponsResult.docs[0]
    const now = new Date()

    // Date validity check
    if (coupon.startDate && new Date(coupon.startDate) > now) {
      return NextResponse.json(
        { valid: false, message: 'This coupon is not active yet.' },
        { status: 400 },
      )
    }

    if (coupon.endDate && new Date(coupon.endDate) < now) {
      return NextResponse.json(
        { valid: false, message: 'This coupon has expired.' },
        { status: 400 },
      )
    }

    // Usage limit check
    if (coupon.maxUsageLimit && (coupon.usageCount || 0) >= coupon.maxUsageLimit) {
      return NextResponse.json(
        { valid: false, message: 'This coupon has reached its maximum redemption limit.' },
        { status: 400 },
      )
    }

    // Minimum cart threshold check
    const minOrder = coupon.minimumOrderValue || 0
    if (cartSubtotal < minOrder) {
      return NextResponse.json(
        {
          valid: false,
          message: `Minimum cart value of ₹${minOrder.toLocaleString('en-IN')} is required to use this coupon.`,
        },
        { status: 400 },
      )
    }

    // Calculate discount
    let discountAmount = 0
    if (coupon.discountType === 'percentage') {
      discountAmount = (cartSubtotal * (coupon.discountValue || 0)) / 100
      if (coupon.maxDiscountAmount && discountAmount > coupon.maxDiscountAmount) {
        discountAmount = coupon.maxDiscountAmount
      }
    } else if (coupon.discountType === 'fixed_amount') {
      discountAmount = Math.min(coupon.discountValue || 0, cartSubtotal)
    } else if (coupon.discountType === 'free_shipping') {
      discountAmount = 0
    }

    discountAmount = Math.round(discountAmount)
    const finalTotal = Math.max(0, cartSubtotal - discountAmount)

    return NextResponse.json({
      valid: true,
      id: coupon.id,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountAmount,
      finalTotal,
      message: `Coupon "${coupon.code}" applied! You saved ₹${discountAmount.toLocaleString('en-IN')}.`,
    })
  } catch (error: any) {
    console.error('Error validating coupon:', error)
    return NextResponse.json(
      { valid: false, message: 'Failed to validate coupon. Please try again.' },
      { status: 500 },
    )
  }
}
