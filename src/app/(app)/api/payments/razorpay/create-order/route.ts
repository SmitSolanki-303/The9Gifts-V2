import crypto from 'crypto'
import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { calculateServerTotals } from '@/lib/server-pricing'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      amount,
      cart,
      couponCode,
      shippingState,
      shippingAddress,
      billingAddress,
      companyName,
      gstin,
      receipt,
      notes = {},
      customerEmail,
      customerPhone,
    } = body

    const payload = await getPayload({ config: configPromise })
    let amountInPaise = 0
    let serverTotals: Awaited<ReturnType<typeof calculateServerTotals>> | null = null

    if (cart?.items && Array.isArray(cart.items) && cart.items.length > 0) {
      serverTotals = await calculateServerTotals(
        payload,
        cart.items,
        couponCode,
        shippingState || shippingAddress?.state || billingAddress?.state,
      )
      amountInPaise = serverTotals.breakdown.grandTotal
    } else if (typeof amount === 'number' && amount > 0) {
      amountInPaise = Math.round(amount)
    }

    if (!amountInPaise || amountInPaise <= 0) {
      return NextResponse.json(
        { success: false, message: 'Invalid order amount.' },
        { status: 400 },
      )
    }

    const currency = 'INR'

    if (customerEmail && (typeof customerEmail !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim()))) {
      return NextResponse.json(
        { success: false, message: 'Please provide a valid email address.' },
        { status: 400 },
      )
    }

    if (customerPhone) {
      const digits = String(customerPhone).replace(/\D/g, '')
      if (digits.length < 10 || digits.length > 15) {
        return NextResponse.json(
          { success: false, message: 'Please provide a valid 10-digit phone number.' },
          { status: 400 },
        )
      }
    }

    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
    const keySecret = process.env.RAZORPAY_KEY_SECRET

    const orderReceipt = receipt || `order_rcpt_${Date.now()}`
    let createdRazorpayOrderId = ''
    let isMockOrder = false

    // 1. Live Razorpay API Call if credentials are configured
    if (keyId && keySecret && !keyId.includes('placeholder')) {
      const authHeader = 'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64')

      const response = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: authHeader,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountInPaise,
          currency,
          receipt: orderReceipt,
          notes: {
            ...notes,
            cartId: cart?.id ? String(cart.id) : '',
            customerEmail: customerEmail || '',
            customerPhone: customerPhone || '',
          },
        }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error('Razorpay Order Creation Error:', errorText)
        return NextResponse.json(
          { success: false, message: 'Failed to create order with Razorpay.', details: errorText },
          { status: response.status },
        )
      }

      const orderData = await response.json()
      createdRazorpayOrderId = orderData.id
    } else {
      // 2. Safe Fallback / Dev Mode (strictly disallowed in production)
      if (process.env.NODE_ENV === 'production') {
        return NextResponse.json(
          { success: false, message: 'Payment gateway is not configured.' },
          { status: 503 },
        )
      }
      createdRazorpayOrderId = `order_mock_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`
      isMockOrder = true
    }

    // 3. Persist a pending order snapshot so webhook recovery works even if client drops before /verify
    let localOrderId: string | number | undefined
    let accessToken: string | undefined
    if (serverTotals && customerEmail) {
      try {
        const { user: sessionUser } = await payload.auth({ headers: req.headers }).catch(() => ({ user: null }))
        accessToken = crypto.randomUUID()
        const normalizedEmail = String(customerEmail).trim().toLowerCase()
        const pendingOrder = await payload.create({
          collection: 'orders' as any,
          overrideAccess: true,
          data: {
            items: serverTotals.validatedItems.map(
              ({ inventoryTarget: _inv, productTitle: _title, ...item }) => item,
            ),
            amount: serverTotals.breakdown.grandTotal,
            subtotalAmount: serverTotals.breakdown.subtotal,
            discountAmount:
              serverTotals.breakdown.volumeDiscount + serverTotals.breakdown.couponDiscount,
            giftWrapAmount: serverTotals.breakdown.giftWrapFee,
            shippingAmount: serverTotals.breakdown.shippingAmount,
            gstAmount: serverTotals.breakdown.gstAmount,
            couponCode: serverTotals.appliedCouponDoc?.code || undefined,
            currency,
            status: 'pending',
            customer: sessionUser?.id || undefined,
            customerEmail: normalizedEmail,
            shippingAddress: shippingAddress || billingAddress,
            accessToken,
            companyName: companyName || undefined,
            gstin: gstin ? String(gstin).trim().toUpperCase() : undefined,
            fulfillmentStatus: 'pending',
            paymentStatus: 'Payment Pending',
            razorpayOrderId: createdRazorpayOrderId,
          } as any,
        })
        localOrderId = pendingOrder.id
      } catch (pendingErr) {
        console.error('Warning: failed to pre-create pending order:', pendingErr)
      }
    }

    return NextResponse.json({
      success: true,
      orderId: createdRazorpayOrderId,
      localOrderId,
      accessToken,
      amount: amountInPaise,
      currency,
      keyId: keyId || 'rzp_test_1DP5mmOlF5G5ag',
      isMock: isMockOrder,
    })
  } catch (error: any) {
    console.error('Error in create-order route:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal Server Error' },
      { status: 500 },
    )
  }
}
