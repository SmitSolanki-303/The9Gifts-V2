import crypto from 'crypto'
import { revalidatePath } from 'next/cache'
import type { Payload } from 'payload'
import {
  buildAdminNewOrderEmail,
  buildOrderConfirmationEmail,
  getAdminAlertEmail,
  sendEmailSafe,
} from '@/lib/emails'

export async function finalizeOrderAfterPayment(args: {
  payload: Payload
  existingOrder?: any
  razorpayOrderId?: string
  razorpayPaymentId?: string
  paymentMethod: string
  paymentStatus: string
  cartId?: string | number
  validatedItems?: any[]
  breakdown?: {
    subtotal: number
    volumeDiscount: number
    couponDiscount: number
    giftWrapFee: number
    shippingAmount: number
    gstAmount: number
    grandTotal: number
  }
  appliedCouponDoc?: any
  customerId?: string | number
  customerEmail?: string
  shippingAddress?: any
  companyName?: string
  gstin?: string
}): Promise<{ order: any; alreadyProcessed: boolean }> {
  const {
    payload,
    razorpayOrderId,
    razorpayPaymentId,
    paymentMethod,
    paymentStatus,
    cartId,
    validatedItems,
    breakdown,
    appliedCouponDoc,
    customerId,
    customerEmail,
    shippingAddress,
    companyName,
    gstin,
  } = args

  // 1. Locate existing order by paymentId or razorpayOrderId
  let order = args.existingOrder
  if (!order && (razorpayPaymentId || razorpayOrderId)) {
    const orConditions: any[] = []
    if (razorpayPaymentId) {
      orConditions.push({ razorpayPaymentId: { equals: razorpayPaymentId } })
    }
    if (razorpayOrderId) {
      orConditions.push({ razorpayOrderId: { equals: razorpayOrderId } })
    }
    const found = await payload.find({
      collection: 'orders' as any,
      where: { or: orConditions },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (found.docs.length > 0) {
      order = found.docs[0]
    }
  }

  // 2. Idempotency check: if already finalized, return immediately without re-running side effects
  if (
    order &&
    (order.status === 'processing' || order.status === 'completed' || order.status === 'refunded')
  ) {
    return { order, alreadyProcessed: true }
  }

  const normalizedEmail = (
    customerEmail ||
    order?.customerEmail ||
    ''
  )
    .trim()
    .toLowerCase()
  const accessToken = order?.accessToken || crypto.randomUUID()

  // 3. Transition pending order to processing, OR create a new processing order
  if (order) {
    order = await payload.update({
      collection: 'orders' as any,
      id: order.id,
      overrideAccess: true,
      data: {
        status: 'processing',
        fulfillmentStatus: 'confirmed',
        paymentStatus,
        paymentMethod,
        ...(razorpayOrderId && !order.razorpayOrderId ? { razorpayOrderId } : {}),
        ...(razorpayPaymentId ? { razorpayPaymentId } : {}),
        ...(customerId && !order.customer ? { customer: customerId } : {}),
      } as any,
    })
  } else {
    if (!validatedItems || !breakdown || !normalizedEmail) {
      throw new Error('Cannot create order without validated items, breakdown, and customer email.')
    }
    order = await payload.create({
      collection: 'orders' as any,
      overrideAccess: true,
      data: {
        items: validatedItems.map(({ inventoryTarget: _inv, productTitle: _title, ...item }) => item),
        amount: breakdown.grandTotal,
        subtotalAmount: breakdown.subtotal,
        discountAmount: breakdown.volumeDiscount + breakdown.couponDiscount,
        giftWrapAmount: breakdown.giftWrapFee,
        shippingAmount: breakdown.shippingAmount,
        gstAmount: breakdown.gstAmount,
        couponCode: appliedCouponDoc?.code || undefined,
        currency: 'INR',
        status: 'processing',
        customer: customerId,
        customerEmail: normalizedEmail,
        shippingAddress,
        accessToken,
        companyName: companyName || undefined,
        gstin: gstin ? String(gstin).trim().toUpperCase() : undefined,
        fulfillmentStatus: 'confirmed',
        paymentStatus,
        paymentMethod,
        razorpayOrderId: razorpayOrderId || undefined,
        razorpayPaymentId: razorpayPaymentId || undefined,
      } as any,
    })
  }

  // 4. Increment coupon usage count (from appliedCouponDoc or order.couponCode)
  const couponId = appliedCouponDoc?.id
  const couponCode = appliedCouponDoc?.code || order?.couponCode
  if (couponId || couponCode) {
    try {
      let couponDoc = appliedCouponDoc
      if (!couponDoc && couponCode) {
        const res = await payload.find({
          collection: 'coupons',
          where: { code: { equals: String(couponCode).toUpperCase() } },
          limit: 1,
          depth: 0,
          overrideAccess: true,
        })
        couponDoc = res.docs[0]
      }
      if (couponDoc?.id) {
        const latestCoupon = (await payload.findByID({
          collection: 'coupons',
          id: couponDoc.id,
          depth: 0,
          overrideAccess: true,
        })) as any
        await payload.update({
          collection: 'coupons',
          id: couponDoc.id,
          overrideAccess: true,
          data: {
            usageCount: (latestCoupon?.usageCount || 0) + 1,
          },
        })
      }
    } catch (couponErr) {
      console.error('Error updating coupon usage count:', couponErr)
    }
  }

  // 5. Decrement inventory for items
  const itemsToDecrement = Array.isArray(validatedItems)
    ? validatedItems
    : Array.isArray(order?.items)
      ? order.items
      : []

  for (const item of itemsToDecrement) {
    const quantity = Number(item?.quantity) || 0
    if (quantity <= 0) continue

    const targetCollection = item.inventoryTarget
      ? item.inventoryTarget.collection
      : item.variant
        ? 'variants'
        : 'products'
    const targetId = item.inventoryTarget
      ? item.inventoryTarget.id
      : typeof item.variant === 'object'
        ? item.variant?.id
        : item.variant || (typeof item.product === 'object' ? item.product?.id : item.product)

    if (!targetId) continue

    try {
      const latestDoc = (await payload.findByID({
        collection: targetCollection as any,
        id: targetId,
        depth: 0,
        overrideAccess: true,
      })) as any

      if (typeof latestDoc?.inventory === 'number') {
        const newInventory = Math.max(0, latestDoc.inventory - quantity)
        await payload.update({
          collection: targetCollection as any,
          id: targetId,
          overrideAccess: true,
          data: {
            inventory: newInventory,
            ...(targetCollection === 'products' && newInventory === 0
              ? { listingStatus: 'out_of_stock' }
              : {}),
          } as any,
        })

        if (newInventory === 0) {
          const productId =
            targetCollection === 'products'
              ? targetId
              : typeof item.product === 'object'
                ? item.product?.id
                : item.product
          const productTitle = item.productTitle || latestDoc.title || `Product #${productId}`
          await payload
            .create({
              collection: 'notifications' as any,
              data: {
                type: 'out_of_stock',
                title: `Out of Stock: ${productTitle}`,
                message: `Last unit sold in Order #${order.id}. Inventory is now 0.`,
                href: `/admin/collections/products/${productId}`,
                isRead: false,
              } as any,
              overrideAccess: true,
            })
            .catch(() => undefined)

          const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
          void sendEmailSafe(payload, {
            to: getAdminAlertEmail(),
            subject: `[Alert] Out of Stock: ${productTitle}`,
            html: `<p><strong>${productTitle}</strong> just reached <strong>0 inventory</strong> after Order #${order.id}.</p><p><a href="${baseUrl}/admin/collections/products/${productId}">Restock Product in Admin</a></p>`,
          })
        }

        if (latestDoc?.slug) {
          revalidatePath(`/products/${latestDoc.slug}`)
        }
      }
    } catch (invErr) {
      console.error('Error updating inventory:', invErr)
    }
  }

  // 6. Admin Notification + Revalidation
  const grandTotal = breakdown?.grandTotal ?? order.amount ?? 0
  await payload
    .create({
      collection: 'notifications' as any,
      data: {
        type: 'new_order',
        title: `New Order #${order.id}`,
        message: `₹${(grandTotal / 100).toLocaleString('en-IN')} · ${normalizedEmail}`,
        href: `/admin/collections/orders/${order.id}`,
        isRead: false,
      } as any,
      overrideAccess: true,
    })
    .catch(() => undefined)

  revalidatePath('/shop')
  revalidatePath('/products/[slug]', 'page')

  // 7. Clear Cart if cartId is present
  if (cartId) {
    try {
      await payload.update({
        collection: 'carts' as any,
        id: cartId,
        overrideAccess: true,
        data: { items: [] } as any,
      })
    } catch (cartErr) {
      console.error('Error clearing cart:', cartErr)
    }
  }

  // 8. Customer & Admin Emails
  const savedAccessToken = order.accessToken || accessToken
  const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
  if (normalizedEmail) {
    const authQs = `email=${encodeURIComponent(normalizedEmail)}&accessToken=${encodeURIComponent(savedAccessToken)}`
    const { subject, html } = buildOrderConfirmationEmail({
      orderId: order.id,
      amount: grandTotal,
      gstAmount: breakdown?.gstAmount ?? order.gstAmount ?? 0,
      shippingAmount: breakdown?.shippingAmount ?? order.shippingAmount ?? 0,
      paymentStatus,
      paymentMethod,
      paymentId: razorpayPaymentId || undefined,
      orderUrl: `${baseUrl}/orders/${order.id}?${authQs}`,
      invoiceUrl: `${baseUrl}/api/orders/${order.id}/invoice?${authQs}`,
    })
    void sendEmailSafe(payload, { to: normalizedEmail, subject, html })
  }

  const addr = shippingAddress || order.shippingAddress
  const customerFullName = [addr?.firstName, addr?.lastName].filter(Boolean).join(' ')
  const totalUnits = itemsToDecrement.reduce((sum: number, item: any) => sum + (item.quantity || 1), 0)
  const itemsSummary = itemsToDecrement
    .map((item: any) => `${item.quantity}× ${item.productTitle || 'Item'}`)
    .join(', ')
  const hasCustomization = itemsToDecrement.some((item: any) => Boolean(item.customizationData))
  const shippingCity = [addr?.city, addr?.state].filter(Boolean).join(', ')

  const adminEmail = buildAdminNewOrderEmail({
    orderId: order.id,
    customerName: customerFullName || normalizedEmail.split('@')[0] || 'Customer',
    customerEmail: normalizedEmail,
    customerPhone: addr?.phone,
    amount: grandTotal,
    companyName: companyName || order.companyName,
    gstin: gstin || order.gstin,
    itemCount: itemsToDecrement.length,
    totalUnits,
    itemsSummary,
    hasCustomization,
    shippingCity,
    paymentStatus,
    paymentMethod,
    paymentId: razorpayPaymentId || undefined,
    adminOrderUrl: `${baseUrl}/admin/collections/orders/${order.id}`,
  })
  void sendEmailSafe(payload, { to: getAdminAlertEmail(), ...adminEmail })

  return { order, alreadyProcessed: false }
}
