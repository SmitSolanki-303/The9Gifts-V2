import { NextResponse, type NextRequest } from 'next/server'
import { revalidatePath } from 'next/cache'
import crypto from 'crypto'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { buildPaymentFailedEmail, buildRefundProcessedEmail, sendEmailSafe } from '@/lib/emails'
import { finalizeOrderAfterPayment } from '@/lib/order-fulfillment'

export const dynamic = 'force-dynamic'

function timingSafeHexEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8')
  const bufB = Buffer.from(b, 'utf8')
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

export async function POST(req: NextRequest) {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET
    if (!webhookSecret) {
      console.error('RAZORPAY_WEBHOOK_SECRET is not configured.')
      return NextResponse.json({ message: 'Webhook secret not configured' }, { status: 500 })
    }

    const signature = req.headers.get('x-razorpay-signature')
    if (!signature) {
      return NextResponse.json({ message: 'Missing webhook signature' }, { status: 400 })
    }

    const rawBody = await req.text()
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex')

    if (!timingSafeHexEqual(expectedSignature, signature)) {
      return NextResponse.json({ message: 'Invalid webhook signature' }, { status: 400 })
    }

    const event = JSON.parse(rawBody)
    const payload = await getPayload({ config: configPromise })

    const paymentEntity = event.payload?.payment?.entity
    const refundEntity = event.payload?.refund?.entity
    const razorpayOrderId = paymentEntity?.order_id || event.payload?.order?.entity?.id
    const razorpayPaymentId = paymentEntity?.id || refundEntity?.payment_id

    if (razorpayOrderId || razorpayPaymentId) {
      const orConditions: any[] = []
      if (razorpayPaymentId) {
        orConditions.push({ razorpayPaymentId: { equals: razorpayPaymentId } })
      }
      if (razorpayOrderId) {
        orConditions.push({ razorpayOrderId: { equals: razorpayOrderId } })
      }

      const orders = await payload.find({
        collection: 'orders' as any,
        where: { or: orConditions },
        limit: 1,
      })

      if (orders.docs.length > 0) {
        const order = orders.docs[0]
        const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
        let customerEmail = order.customerEmail
        if (!customerEmail && order.customer && typeof order.customer === 'object') {
          customerEmail = order.customer.email
        }

        if (event.event === 'payment.captured' || event.event === 'order.paid') {
          const method = String(paymentEntity?.method || '').toLowerCase()
          const paymentMethod = method
            ? method.charAt(0).toUpperCase() + method.slice(1)
            : 'Online (Razorpay)'

          if (order.status === 'pending') {
            await finalizeOrderAfterPayment({
              payload,
              existingOrder: order,
              razorpayOrderId: razorpayOrderId || order.razorpayOrderId,
              razorpayPaymentId: razorpayPaymentId || order.razorpayPaymentId,
              paymentMethod,
              paymentStatus: 'Payment Complete (Captured)',
              cartId: paymentEntity?.notes?.cartId || undefined,
              customerEmail: customerEmail || undefined,
            })
          } else {
            await payload.update({
              collection: 'orders' as any,
              id: order.id,
              overrideAccess: true,
              data: {
                status: 'processing',
                ...(razorpayPaymentId && !order.razorpayPaymentId ? { razorpayPaymentId } : {}),
              } as any,
            })
          }
        } else if (event.event === 'payment.failed') {
          if (order.status !== 'processing' && order.status !== 'completed' && order.status !== 'refunded') {
            await payload.update({
              collection: 'orders' as any,
              id: order.id,
              data: { status: 'cancelled' } as any,
            })

            // Restore inventory for items in the cancelled order
            if (Array.isArray(order.items)) {
              for (const item of order.items as any[]) {
                const qty = Number(item?.quantity) || 0
                if (qty <= 0) continue
                const variantId = typeof item?.variant === 'object' ? item.variant?.id : item?.variant
                const productId = typeof item?.product === 'object' ? item.product?.id : item?.product
                const targetCollection = variantId ? 'variants' : 'products'
                const targetId = variantId || productId
                if (!targetId) continue
                try {
                  const doc = (await payload.findByID({
                    collection: targetCollection as any,
                    id: targetId,
                    depth: 0,
                  })) as any
                  if (typeof doc?.inventory === 'number') {
                    const restoredInventory = doc.inventory + qty
                    await payload.update({
                      collection: targetCollection as any,
                      id: targetId,
                      data: {
                        inventory: restoredInventory,
                        ...(targetCollection === 'products' &&
                        doc.listingStatus === 'out_of_stock' &&
                        restoredInventory > 0
                          ? { listingStatus: 'active' }
                          : {}),
                      } as any,
                    })
                    if (doc?.slug) {
                      revalidatePath(`/products/${doc.slug}`)
                    }
                  }
                } catch {
                  // continue restoring remaining items
                }
              }
              revalidatePath('/shop')
            }
          }
          if (customerEmail) {
            const { subject, html } = buildPaymentFailedEmail({
              orderId: order.id,
              checkoutUrl: `${baseUrl}/checkout`,
            })
            void sendEmailSafe(payload, { to: customerEmail, subject, html })
          }
        } else if (event.event === 'refund.processed') {
          await payload.update({
            collection: 'orders' as any,
            id: order.id,
            data: { status: 'refunded' } as any,
          })
          if (customerEmail) {
            const qs = order.accessToken
              ? `?email=${encodeURIComponent(customerEmail)}&accessToken=${encodeURIComponent(order.accessToken)}`
              : ''
            const { subject, html } = buildRefundProcessedEmail({
              orderId: order.id,
              amount: refundEntity?.amount ?? order.amount,
              orderUrl: `${baseUrl}/orders/${order.id}${qs}`,
            })
            void sendEmailSafe(payload, { to: customerEmail, subject, html })
          }
        }
      }
    }

    return NextResponse.json({ status: 'ok', received: true })
  } catch (error: any) {
    console.error('Error handling Razorpay webhook:', error)
    return NextResponse.json({ message: 'Webhook processing failed' }, { status: 500 })
  }
}
