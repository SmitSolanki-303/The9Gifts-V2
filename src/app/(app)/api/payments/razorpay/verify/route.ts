import { NextResponse, type NextRequest } from 'next/server'
import crypto from 'crypto'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { calculateServerTotals } from '@/lib/server-pricing'
import { finalizeOrderAfterPayment } from '@/lib/order-fulfillment'

export const dynamic = 'force-dynamic'

function timingSafeHexEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8')
  const bufB = Buffer.from(b, 'utf8')
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

async function fetchRazorpayPaymentDetails(
  paymentId?: string,
  keyId?: string,
  keySecret?: string,
): Promise<{
  paymentMethod: string
  paymentStatus: string
  verified: boolean
  status?: string
  orderId?: string
}> {
  const fallback = {
    paymentMethod: 'Online (Razorpay)',
    paymentStatus: 'Payment Complete (Online)',
    verified: false,
  }
  if (!paymentId || !keyId || !keySecret || keyId.includes('placeholder')) return fallback

  try {
    const authHeader = 'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64')
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 5000)
    const res = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
      headers: { Authorization: authHeader },
      signal: controller.signal,
    })
    clearTimeout(timeout)
    if (!res.ok) return fallback

    const data = (await res.json()) as any
    const method = String(data?.method || '').toLowerCase()
    let paymentMethod = 'Online (Razorpay)'

    if (method === 'upi') {
      paymentMethod = data?.vpa ? `UPI (${data.vpa})` : 'UPI'
    } else if (method === 'card') {
      const cardMeta = [data?.card?.network, data?.card?.last4 ? `•••• ${data.card.last4}` : '']
        .filter(Boolean)
        .join(' ')
      paymentMethod = cardMeta ? `Card (${cardMeta})` : 'Card'
    } else if (method === 'netbanking') {
      paymentMethod = data?.bank ? `Netbanking (${data.bank})` : 'Netbanking'
    } else if (method === 'wallet') {
      paymentMethod = data?.wallet ? `Wallet (${data.wallet})` : 'Wallet'
    } else if (method === 'emi') {
      paymentMethod = 'EMI'
    } else if (method === 'paylater') {
      paymentMethod = data?.wallet ? `Pay Later (${data.wallet})` : 'Pay Later'
    } else if (method) {
      paymentMethod = method.charAt(0).toUpperCase() + method.slice(1)
    }

    const rzpStatus = String(data?.status || '').toLowerCase()
    const paymentStatus =
      rzpStatus === 'captured'
        ? 'Payment Complete (Captured)'
        : rzpStatus === 'authorized'
          ? 'Payment Complete (Authorized)'
          : `Payment ${rzpStatus || 'Unknown'}`

    return {
      paymentMethod,
      paymentStatus,
      verified: rzpStatus === 'captured' || rzpStatus === 'authorized',
      status: rzpStatus,
      orderId: data?.order_id ? String(data.order_id) : undefined,
    }
  } catch {
    return fallback
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      cart,
      customerEmail,
      shippingAddress,
      billingAddress,
      couponCode,
      companyName,
      gstin,
    } = body

    if (!customerEmail || typeof customerEmail !== 'string' || !customerEmail.includes('@')) {
      return NextResponse.json(
        { success: false, message: 'A valid customer email is required.' },
        { status: 400 },
      )
    }

    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
    const keySecret = process.env.RAZORPAY_KEY_SECRET
    const isProduction = process.env.NODE_ENV === 'production'
    const hasLiveKeys = Boolean(keyId && keySecret && !keyId.includes('placeholder'))

    if (isProduction && !hasLiveKeys) {
      return NextResponse.json(
        { success: false, message: 'Payment gateway is not configured.' },
        { status: 503 },
      )
    }

    const isDevMock =
      !isProduction &&
      !hasLiveKeys &&
      typeof razorpay_order_id === 'string' &&
      razorpay_order_id.startsWith('order_mock_')

    // 1. Signature Verification (always enforced in production or when live keys exist)
    if (!isDevMock) {
      if (!keySecret || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return NextResponse.json(
          { success: false, message: 'Missing payment verification credentials.' },
          { status: 400 },
        )
      }

      const generatedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex')

      if (!timingSafeHexEqual(generatedSignature, String(razorpay_signature))) {
        return NextResponse.json(
          { success: false, message: 'Invalid payment signature. Verification failed.' },
          { status: 400 },
        )
      }
    }

    const payload = await getPayload({ config: configPromise })

    // 2. Idempotency check: if webhook or an earlier request already finalized this payment, return 200
    if (razorpay_payment_id || razorpay_order_id) {
      const orConditions: any[] = []
      if (razorpay_payment_id) {
        orConditions.push({ razorpayPaymentId: { equals: razorpay_payment_id } })
      }
      if (razorpay_order_id) {
        orConditions.push({ razorpayOrderId: { equals: razorpay_order_id } })
      }
      const existing = await payload.find({
        collection: 'orders' as any,
        where: { or: orConditions },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })

      const existingOrder = existing.docs[0] as any
      if (
        existingOrder &&
        (existingOrder.status === 'processing' ||
          existingOrder.status === 'completed' ||
          existingOrder.status === 'refunded')
      ) {
        return NextResponse.json({
          success: true,
          orderId: existingOrder.id,
          accessToken: existingOrder.accessToken,
          message: 'Payment already verified and order confirmed.',
        })
      }
    }

    if (!cart?.items || !Array.isArray(cart.items) || cart.items.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Your cart is empty.' },
        { status: 400 },
      )
    }

    // 3. Server-side authoritative calculation
    const activeAddress = shippingAddress || billingAddress
    const { validatedItems, breakdown, appliedCouponDoc } = await calculateServerTotals(
      payload,
      cart.items,
      couponCode,
      activeAddress?.state,
    )
    const grandTotal = breakdown.grandTotal

    // 4. Verify paid amount against Razorpay order when using live keys
    if (!isDevMock && hasLiveKeys && razorpay_order_id) {
      const authHeader = 'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64')
      const rzpOrderRes = await fetch(
        `https://api.razorpay.com/v1/orders/${encodeURIComponent(razorpay_order_id)}`,
        { headers: { Authorization: authHeader } },
      )

      if (!rzpOrderRes.ok) {
        return NextResponse.json(
          { success: false, message: 'Unable to verify order with Razorpay.' },
          { status: 502 },
        )
      }

      const rzpOrder = await rzpOrderRes.json()
      if (Math.round(rzpOrder.amount) !== grandTotal || String(rzpOrder.currency || 'INR') !== 'INR') {
        return NextResponse.json(
          { success: false, message: 'Payment amount or currency mismatch detected.' },
          { status: 400 },
        )
      }
    }

    // 5. Verify actual Razorpay payment status before finalizing order
    let paymentMethod = 'Simulated Online Payment'
    let paymentStatus = 'Payment Complete (Test)'
    if (!isDevMock) {
      if (!hasLiveKeys) {
        return NextResponse.json(
          { success: false, message: 'Payment gateway is not configured.' },
          { status: 503 },
        )
      }
      const rzpPayment = await fetchRazorpayPaymentDetails(razorpay_payment_id, keyId, keySecret)
      if (!rzpPayment.verified || (rzpPayment.orderId && rzpPayment.orderId !== razorpay_order_id)) {
        return NextResponse.json(
          { success: false, message: 'Payment has not been captured or authorized by Razorpay.' },
          { status: 400 },
        )
      }
      paymentMethod = rzpPayment.paymentMethod
      paymentStatus = rzpPayment.paymentStatus
    }

    // 6. Resolve authenticated customer only
    const { user: sessionUser } = await payload.auth({ headers: req.headers })
    const customerId: any = sessionUser?.id || undefined

    // 7. Finalize order (transitions pending order or creates new one, decrements stock, clears cart, sends emails)
    const { order } = await finalizeOrderAfterPayment({
      payload,
      razorpayOrderId: razorpay_order_id || undefined,
      razorpayPaymentId: razorpay_payment_id || undefined,
      paymentMethod,
      paymentStatus,
      cartId: cart?.id,
      validatedItems,
      breakdown,
      appliedCouponDoc,
      customerId,
      customerEmail,
      shippingAddress: shippingAddress || billingAddress,
      companyName,
      gstin,
    })

    return NextResponse.json({
      success: true,
      orderId: order.id,
      accessToken: order.accessToken,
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
