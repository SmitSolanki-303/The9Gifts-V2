import { NextResponse, type NextRequest } from 'next/server'
import crypto from 'crypto'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      cart,
      customerEmail = 'guest@the9gifts.com',
      shippingAddress,
      billingAddress,
      couponCode,
      totalAmount,
    } = body

    const payload = await getPayload({ config: configPromise })

    // Increment coupon count if applied
    if (couponCode) {
      try {
        const couponResult = await payload.find({
          collection: 'coupons',
          where: {
            code: {
              equals: couponCode.trim().toUpperCase(),
            },
          },
          limit: 1,
        })

        if (couponResult.docs?.length > 0) {
          const coupon = couponResult.docs[0]
          await payload.update({
            collection: 'coupons',
            id: coupon.id,
            data: {
              usageCount: (coupon.usageCount || 0) + 1,
            },
          })
        }
      } catch (couponErr) {
        console.error('Error updating coupon usage count on COD:', couponErr)
      }
    }

    // Resolve or find customer user
    let customerId: any = undefined
    if (customerEmail) {
      const existingUser = await payload.find({
        collection: 'users',
        where: {
          email: {
            equals: customerEmail.trim().toLowerCase(),
          },
        },
        limit: 1,
      })
      if (existingUser.docs?.length > 0) {
        customerId = existingUser.docs[0].id
      }
    }

    const orderItems = (cart?.items || [])
      .filter((item: any) => Boolean(item.product))
      .map((item: any) => ({
        product: typeof item.product === 'object' ? item.product.id : item.product,
        variant: item.variant ? (typeof item.variant === 'object' ? item.variant.id : item.variant) : undefined,
        quantity: item.quantity || 1,
      }))

    const finalAmount = totalAmount || cart?.subtotal || 0
    const accessToken = crypto.randomUUID()

    const createdOrder = await payload.create({
      collection: 'orders' as any,
      data: {
        items: orderItems,
        amount: finalAmount,
        currency: 'INR',
        status: 'processing',
        customer: customerId,
        customerEmail,
        shippingAddress: shippingAddress || billingAddress,
        accessToken,
      } as any,
    })

    return NextResponse.json({
      success: true,
      orderId: createdOrder.id,
      accessToken,
      message: 'Cash on Delivery order placed successfully!',
    })
  } catch (error: any) {
    console.error('Error creating COD order:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to place COD order.' },
      { status: 500 },
    )
  }
}
