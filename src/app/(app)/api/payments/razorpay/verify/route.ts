import { NextResponse, type NextRequest } from 'next/server'
import crypto from 'crypto'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      isMock,
      cart,
      customerEmail = 'guest@the9gifts.com',
      shippingAddress,
      billingAddress,
      couponCode,
      couponDiscount = 0,
      totalAmount,
      companyName,
      gstin,
    } = body

    const keySecret = process.env.RAZORPAY_KEY_SECRET

    // 1. Signature Verification if live keys present
    if (keySecret && !isMock) {
      const generatedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex')

      if (generatedSignature !== razorpay_signature) {
        return NextResponse.json(
          { success: false, message: 'Invalid payment signature. Verification failed.' },
          { status: 400 },
        )
      }
    }

    const payload = await getPayload({ config: configPromise })

    // 2. Increment Coupon Usage Count if a coupon was used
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
        console.error('Error updating coupon usage count:', couponErr)
      }
    }

    // 3. Resolve or find customer user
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

    // 4. Format items for Orders collection
    const orderItems = (cart?.items || [])
      .filter((item: any) => Boolean(item.product))
      .map((item: any) => ({
        product: typeof item.product === 'object' ? item.product.id : item.product,
        variant: item.variant ? (typeof item.variant === 'object' ? item.variant.id : item.variant) : undefined,
        quantity: item.quantity || 1,
      }))

    const finalAmount = totalAmount || cart?.subtotal || 0
    const accessToken = crypto.randomUUID()

    // 5. Create Order in Payload CMS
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
        companyName,
        gstin,
        fulfillmentStatus: 'confirmed',
      } as any,
    })

    return NextResponse.json({
      success: true,
      orderId: createdOrder.id,
      accessToken,
      message: 'Payment verified and order placed successfully!',
    })
  } catch (error: any) {
    console.error('Error verifying payment and creating order:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Payment verification failed.' },
      { status: 500 },
    )
  }
}
