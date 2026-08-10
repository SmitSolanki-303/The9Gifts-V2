import { NextResponse, type NextRequest } from 'next/server'
import crypto from 'crypto'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text()
    const signature = req.headers.get('x-razorpay-signature')
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET

    if (webhookSecret && signature) {
      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(rawBody)
        .digest('hex')

      if (expectedSignature !== signature) {
        return NextResponse.json({ message: 'Invalid webhook signature' }, { status: 400 })
      }
    }

    const event = JSON.parse(rawBody)
    const payload = await getPayload({ config: configPromise })

    if (event.event === 'payment.captured' || event.event === 'order.paid') {
      const paymentEntity = event.payload?.payment?.entity
      const orderId = paymentEntity?.order_id
      const paymentId = paymentEntity?.id

      if (orderId || paymentId) {
        // Find existing order by paymentID
        const orders = await payload.find({
          collection: 'orders' as any,
          where: {
            or: [
              { paymentID: { equals: paymentId } },
              { paymentID: { equals: orderId } },
            ],
          },
          limit: 1,
        })

        if (orders.docs.length > 0) {
          await payload.update({
            collection: 'orders' as any,
            id: orders.docs[0].id,
            data: {
              status: 'processing',
            } as any,
          })
        }
      }
    }

    return NextResponse.json({ status: 'ok', received: true })
  } catch (error: any) {
    console.error('Error handling Razorpay webhook:', error)
    return NextResponse.json({ message: 'Webhook processing failed' }, { status: 500 })
  }
}
