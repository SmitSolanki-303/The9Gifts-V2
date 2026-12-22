import { NextResponse, type NextRequest } from 'next/server'
import crypto from 'crypto'
import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { checkRole } from '@/access/utilities'

export const dynamic = 'force-dynamic'

type RouteProps = {
  params: Promise<{ id: string }>
}

export async function POST(req: NextRequest, { params }: RouteProps) {
  try {
    const { id } = await params
    const headers = await getHeaders()
    const payload = await getPayload({ config: configPromise })
    const { user } = await payload.auth({ headers })

    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, isMock } = body

    const quote = (await payload.findByID({
      collection: 'quotes' as any,
      id,
      depth: 0,
      overrideAccess: true,
    })) as any

    if (!quote) {
      return NextResponse.json({ success: false, message: 'Quote not found.' }, { status: 404 })
    }

    const quoteCustomerId =
      quote.customer && typeof quote.customer === 'object' ? quote.customer.id : quote.customer
    const isAdmin = checkRole(['admin'], user)
    const isOwner =
      (quoteCustomerId && quoteCustomerId === user.id) ||
      (quote.email && user.email && quote.email.toLowerCase() === user.email.toLowerCase())

    if (!isAdmin && !isOwner) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 })
    }

    if (quote.paymentStatus === 'paid' && quote.linkedOrder) {
      const linkedOrderId =
        typeof quote.linkedOrder === 'object' ? quote.linkedOrder.id : quote.linkedOrder
      return NextResponse.json({
        success: true,
        orderId: linkedOrderId,
        message: 'Bulk order is already paid.',
      })
    }

    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
    const keySecret = process.env.RAZORPAY_KEY_SECRET
    const isProduction = process.env.NODE_ENV === 'production'
    const hasLiveKeys = Boolean(keyId && keySecret && !keyId.includes('placeholder'))

    if (isMock && !hasLiveKeys && !isProduction) {
      // Allowed only in non-production when live keys are not configured
    } else {
      if (!keySecret || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return NextResponse.json(
          { success: false, message: 'Missing Razorpay verification details.' },
          { status: 400 },
        )
      }
      const expectedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex')

      const expectedBuf = Buffer.from(expectedSignature, 'utf8')
      const receivedBuf = Buffer.from(String(razorpay_signature), 'utf8')
      if (expectedBuf.length !== receivedBuf.length || !crypto.timingSafeEqual(expectedBuf, receivedBuf)) {
        return NextResponse.json(
          { success: false, message: 'Invalid payment signature.' },
          { status: 400 },
        )
      }

      if (hasLiveKeys) {
        const authHeader = 'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64')
        const payRes = await fetch(
          `https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpay_payment_id)}`,
          { headers: { Authorization: authHeader } },
        )
        if (!payRes.ok) {
          return NextResponse.json(
            { success: false, message: 'Unable to verify payment with Razorpay.' },
            { status: 502 },
          )
        }
        const payData = (await payRes.json()) as any
        const rzpStatus = String(payData?.status || '').toLowerCase()
        const expectedPaise = Math.round(Number(quote.finalTotalAmount || 0) * 100)
        if (
          (rzpStatus !== 'captured' && rzpStatus !== 'authorized') ||
          (payData?.order_id && payData.order_id !== razorpay_order_id) ||
          (typeof payData?.amount === 'number' && Math.round(payData.amount) !== expectedPaise)
        ) {
          return NextResponse.json(
            { success: false, message: 'Payment verification mismatch with Razorpay.' },
            { status: 400 },
          )
        }
      }
    }

    const productId = typeof quote.product === 'object' ? quote.product?.id : quote.product
    const finalQuantity = Number(quote.finalQuantity || quote.quantity || 1)
    const amountInPaise = Math.round(Number(quote.finalTotalAmount || 0) * 100)
    const accessToken = crypto.randomBytes(24).toString('hex')

    const createdOrder = (await payload.create({
      collection: 'orders',
      overrideAccess: true,
      data: {
        items: productId ? [{ product: productId, quantity: finalQuantity }] : [],
        subtotalAmount: amountInPaise,
        amount: amountInPaise,
        currency: 'INR',
        status: 'processing',
        customer: quoteCustomerId || user.id,
        customerEmail: quote.email || user.email,
        accessToken,
        companyName: quote.companyName || undefined,
        gstin: quote.gstin ? String(quote.gstin).trim().toUpperCase() : undefined,
        fulfillmentStatus: 'confirmed',
        paymentStatus: 'paid',
        paymentMethod: 'razorpay',
        razorpayOrderId: razorpay_order_id || undefined,
        razorpayPaymentId: razorpay_payment_id || `mock_pay_${Date.now()}`,
      } as any,
    })) as any

    await payload.update({
      collection: 'quotes' as any,
      id: quote.id,
      overrideAccess: true,
      data: {
        status: 'approved',
        paymentStatus: 'paid',
        razorpayPaymentId: razorpay_payment_id || `mock_pay_${Date.now()}`,
        linkedOrder: createdOrder.id,
      } as any,
    })

    return NextResponse.json({
      success: true,
      orderId: createdOrder.id,
      message: 'Payment verified and bulk order confirmed!',
    })
  } catch (error: any) {
    console.error('Error verifying bulk quote payment:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to verify payment.' },
      { status: 500 },
    )
  }
}
