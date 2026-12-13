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
      receipt,
      notes = {},
      customerEmail,
      customerPhone,
    } = body

    let amountInPaise = 0
    if (cart?.items && Array.isArray(cart.items) && cart.items.length > 0) {
      const payload = await getPayload({ config: configPromise })
      const { breakdown } = await calculateServerTotals(
        payload,
        cart.items,
        couponCode,
        shippingState,
      )
      amountInPaise = breakdown.grandTotal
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
      return NextResponse.json({
        success: true,
        orderId: orderData.id,
        amount: orderData.amount,
        currency: orderData.currency,
        keyId,
        isMock: false,
      })
    }

    // 2. Safe Fallback / Dev Mode (strictly disallowed in production)
    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json(
        { success: false, message: 'Payment gateway is not configured.' },
        { status: 503 },
      )
    }

    const mockOrderId = `order_mock_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`
    return NextResponse.json({
      success: true,
      orderId: mockOrderId,
      amount: amountInPaise,
      currency,
      keyId: keyId || 'rzp_test_1DP5mmOlF5G5ag',
      isMock: true,
    })
  } catch (error: any) {
    console.error('Error in create-order route:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal Server Error' },
      { status: 500 },
    )
  }
}
