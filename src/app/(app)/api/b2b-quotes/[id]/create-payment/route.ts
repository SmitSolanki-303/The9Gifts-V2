import { NextResponse, type NextRequest } from 'next/server'
import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { checkRole } from '@/access/utilities'

export const dynamic = 'force-dynamic'

type RouteProps = {
  params: Promise<{ id: string }>
}

export async function POST(_req: NextRequest, { params }: RouteProps) {
  try {
    const { id } = await params
    const headers = await getHeaders()
    const payload = await getPayload({ config: configPromise })
    const { user } = await payload.auth({ headers })

    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
    }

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

    if (quote.paymentStatus === 'paid') {
      return NextResponse.json(
        { success: false, message: 'This bulk order is already paid.' },
        { status: 400 },
      )
    }

    if (quote.status !== 'quote_sent' || !quote.finalTotalAmount || quote.finalTotalAmount <= 0) {
      return NextResponse.json(
        { success: false, message: 'Final quote amount is not ready for payment yet.' },
        { status: 400 },
      )
    }

    const amountInPaise = Math.round(Number(quote.finalTotalAmount) * 100)
    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
    const keySecret = process.env.RAZORPAY_KEY_SECRET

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
          currency: 'INR',
          receipt: `bulk_${quote.quoteNumber || quote.id}`,
          notes: {
            quoteId: String(quote.id),
            quoteNumber: quote.quoteNumber || '',
            customerEmail: quote.email || '',
          },
        }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        return NextResponse.json(
          { success: false, message: 'Failed to create Razorpay order.', details: errorText },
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

    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json(
        { success: false, message: 'Payment gateway is not configured.' },
        { status: 503 },
      )
    }

    return NextResponse.json({
      success: true,
      orderId: `order_mock_bulk_${Date.now()}`,
      amount: amountInPaise,
      currency: 'INR',
      keyId: 'rzp_test_mock_key',
      isMock: true,
    })
  } catch (error: any) {
    console.error('Error creating bulk quote payment:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to initiate payment.' },
      { status: 500 },
    )
  }
}
