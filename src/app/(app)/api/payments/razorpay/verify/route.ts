import { NextResponse, type NextRequest } from 'next/server'
import { revalidatePath } from 'next/cache'
import crypto from 'crypto'
import { getPayload, type Payload } from 'payload'
import configPromise from '@payload-config'
import { calculateGiftWrapFee, calculateOrderBreakdown } from '@/lib/pricing'
import {
  buildAdminNewOrderEmail,
  buildOrderConfirmationEmail,
  getAdminAlertEmail,
  sendEmailSafe,
} from '@/lib/emails'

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

async function calculateServerTotals(
  payload: Payload,
  rawItems: any[],
  couponCode?: string,
  shippingState?: string | null,
) {
  let subtotal = 0
  let volumeDiscount = 0
  const validatedItems: Array<{
    product: number | string
    productTitle?: string
    variant?: number | string
    quantity: number
    customizationData?: any
    inventoryTarget?: { collection: 'products' | 'variants'; id: number | string; currentInventory: number }
  }> = []

  for (const item of rawItems) {
    const productId = typeof item.product === 'object' ? item.product?.id : item.product
    const variantId = item.variant
      ? typeof item.variant === 'object'
        ? item.variant?.id
        : item.variant
      : undefined
    const quantity = Math.max(1, Math.floor(Number(item.quantity) || 1))

    if (!productId) continue

    const product = (await payload.findByID({
      collection: 'products',
      id: productId,
      depth: 0,
    })) as any

    if (!product || product._status !== 'published') {
      throw new Error('One or more products in your cart are no longer available.')
    }

    let unitPrice: number | undefined = product.priceInINR
    let inventoryTarget:
      | { collection: 'products' | 'variants'; id: number | string; currentInventory: number }
      | undefined

    if (variantId) {
      const variant = (await payload.findByID({
        collection: 'variants',
        id: variantId,
        depth: 0,
      })) as any

      if (!variant) {
        throw new Error('Selected product variant is no longer available.')
      }

      if (typeof variant.priceInINR === 'number') {
        unitPrice = variant.priceInINR
      }
      if (typeof variant.inventory === 'number') {
        if (variant.inventory < quantity) {
          throw new Error(`Insufficient stock for "${product.title}".`)
        }
        inventoryTarget = {
          collection: 'variants',
          id: variant.id,
          currentInventory: variant.inventory,
        }
      }
    } else if (typeof product.inventory === 'number') {
      if (product.inventory < quantity) {
        throw new Error(`Insufficient stock for "${product.title}".`)
      }
      inventoryTarget = {
        collection: 'products',
        id: product.id,
        currentInventory: product.inventory,
      }
    }

    if (typeof unitPrice !== 'number' || unitPrice < 0) {
      throw new Error(`Invalid pricing configuration for "${product.title}".`)
    }

    const lineSubtotal = unitPrice * quantity
    subtotal += lineSubtotal

    if (product.enableBulkPricing && Array.isArray(product.bulkPricingTiers)) {
      let activeDiscountPct = 0
      for (const tier of product.bulkPricingTiers) {
        if (quantity >= tier.minQuantity && (!tier.maxQuantity || quantity <= tier.maxQuantity)) {
          activeDiscountPct = tier.discountPercentage || 0
        }
      }
      if (activeDiscountPct > 0) {
        volumeDiscount += lineSubtotal * (activeDiscountPct / 100)
      }
    }

    validatedItems.push({
      product: product.id,
      productTitle: product.title,
      ...(variantId ? { variant: variantId } : {}),
      quantity,
      ...(item.customizationData ? { customizationData: item.customizationData } : {}),
      inventoryTarget,
    })
  }

  if (validatedItems.length === 0) {
    throw new Error('Cart contains no valid items.')
  }

  let couponDiscount = 0
  let appliedCouponDoc: any = null

  if (couponCode && typeof couponCode === 'string' && couponCode.trim()) {
    const cleanCode = couponCode.trim().toUpperCase()
    const couponResult = await payload.find({
      collection: 'coupons',
      where: {
        and: [{ code: { equals: cleanCode } }, { isActive: { equals: true } }],
      },
      limit: 1,
    })

    if (couponResult.docs?.length > 0) {
      const coupon = couponResult.docs[0]
      const now = new Date()
      const withinStart = !coupon.startDate || new Date(coupon.startDate) <= now
      const withinEnd = !coupon.endDate || new Date(coupon.endDate) >= now
      const withinUsage =
        !coupon.maxUsageLimit || (coupon.usageCount || 0) < coupon.maxUsageLimit
      const effectiveSubtotal = Math.max(0, subtotal - volumeDiscount)
      const minOrderPaise = Math.round((coupon.minimumOrderValue || 0) * 100)
      const meetsMinOrder = effectiveSubtotal >= minOrderPaise

      if (withinStart && withinEnd && withinUsage && meetsMinOrder) {
        appliedCouponDoc = coupon
        if (coupon.discountType === 'percentage') {
          couponDiscount = (effectiveSubtotal * (coupon.discountValue || 0)) / 100
          const maxDiscountPaise = coupon.maxDiscountAmount
            ? Math.round(coupon.maxDiscountAmount * 100)
            : 0
          if (maxDiscountPaise > 0 && couponDiscount > maxDiscountPaise) {
            couponDiscount = maxDiscountPaise
          }
        } else if (coupon.discountType === 'fixed_amount') {
          const fixedDiscountPaise = Math.round((coupon.discountValue || 0) * 100)
          couponDiscount = Math.min(fixedDiscountPaise, effectiveSubtotal)
        }
      }
    }
  }

  const giftWrapFee = calculateGiftWrapFee(validatedItems)
  const breakdown = calculateOrderBreakdown({
    subtotal,
    volumeDiscount,
    couponDiscount: Math.round(couponDiscount),
    giftWrapFee,
    isFreeShippingCoupon: appliedCouponDoc?.discountType === 'free_shipping',
    shippingState,
  })

  return {
    validatedItems,
    breakdown,
    grandTotal: breakdown.grandTotal,
    appliedCouponDoc,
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

    if (!cart?.items || !Array.isArray(cart.items) || cart.items.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Your cart is empty.' },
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

    // 2. Replay Protection: ensure this Razorpay payment ID has not already created an order
    if (razorpay_payment_id) {
      const existingOrder = await payload.find({
        collection: 'orders' as any,
        where: {
          razorpayPaymentId: { equals: razorpay_payment_id },
        },
        limit: 1,
      })

      if (existingOrder.docs.length > 0) {
        return NextResponse.json(
          { success: false, message: 'This payment has already been processed.' },
          { status: 409 },
        )
      }
    }

    // 3. Server-side authoritative calculation of prices, stock, bulk tiers, coupons, gift wrap, GST, and shipping
    const activeAddress = shippingAddress || billingAddress
    const { validatedItems, breakdown, grandTotal, appliedCouponDoc } = await calculateServerTotals(
      payload,
      cart.items,
      couponCode,
      activeAddress?.state,
    )

    // 4. Verify paid amount against Razorpay order when using live keys
    if (!isDevMock && hasLiveKeys && razorpay_order_id) {
      const authHeader = 'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64')
      const rzpOrderRes = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(razorpay_order_id)}`, {
        headers: { Authorization: authHeader },
      })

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

    // 5. Verify actual Razorpay payment status before creating order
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

    // 6. Resolve authenticated customer only (never link guest orders to existing accounts by email)
    const { user: sessionUser } = await payload.auth({ headers: req.headers })
    const customerId: any = sessionUser?.id || undefined
    const autoLoginToken: string | undefined = undefined
    const autoLoginUser: any = undefined
    const normalizedEmail = customerEmail.trim().toLowerCase()

    const accessToken = crypto.randomUUID()

    // 7. Create Order in Payload CMS
    const createdOrder = await payload.create({
      collection: 'orders' as any,
      data: {
        items: validatedItems.map(({ inventoryTarget: _inv, productTitle: _title, ...item }) => item),
        amount: grandTotal,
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
        shippingAddress: shippingAddress || billingAddress,
        accessToken,
        companyName: companyName || undefined,
        gstin: gstin ? String(gstin).trim().toUpperCase() : undefined,
        fulfillmentStatus: 'confirmed',
        paymentStatus,
        paymentMethod,
        razorpayOrderId: razorpay_order_id || undefined,
        razorpayPaymentId: razorpay_payment_id || undefined,
      } as any,
    })

    // 8. Re-read and decrement inventory & increment coupon usage after order creation
    if (appliedCouponDoc) {
      try {
        const latestCoupon = (await payload.findByID({
          collection: 'coupons',
          id: appliedCouponDoc.id,
          depth: 0,
        })) as any
        await payload.update({
          collection: 'coupons',
          id: appliedCouponDoc.id,
          data: {
            usageCount: (latestCoupon?.usageCount || 0) + 1,
          },
        })
      } catch (couponErr) {
        console.error('Error updating coupon usage count:', couponErr)
      }
    }

    for (const item of validatedItems) {
      if (item.inventoryTarget) {
        try {
          const latestDoc = (await payload.findByID({
            collection: item.inventoryTarget.collection,
            id: item.inventoryTarget.id,
            depth: 0,
          })) as any
          const currentInv =
            typeof latestDoc?.inventory === 'number'
              ? latestDoc.inventory
              : item.inventoryTarget.currentInventory
          const newInventory = Math.max(0, currentInv - item.quantity)

          await payload.update({
            collection: item.inventoryTarget.collection,
            id: item.inventoryTarget.id,
            data: {
              inventory: newInventory,
              ...(item.inventoryTarget.collection === 'products' && newInventory === 0
                ? { listingStatus: 'out_of_stock' }
                : {}),
            } as any,
          })

          if (newInventory === 0) {
            const productId =
              item.inventoryTarget.collection === 'products'
                ? item.inventoryTarget.id
                : item.product
            await payload
              .create({
                collection: 'notifications' as any,
                data: {
                  type: 'out_of_stock',
                  title: `Out of Stock: ${item.productTitle}`,
                  message: `Last unit sold in Order #${createdOrder.id}. Inventory is now 0.`,
                  href: `/admin/collections/products/${productId}`,
                  isRead: false,
                } as any,
                overrideAccess: true,
              })
              .catch(() => undefined)

            const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
            void sendEmailSafe(payload, {
              to: getAdminAlertEmail(),
              subject: `[Alert] Out of Stock: ${item.productTitle}`,
              html: `<p><strong>${item.productTitle}</strong> just reached <strong>0 inventory</strong> after Order #${createdOrder.id}.</p><p><a href="${baseUrl}/admin/collections/products/${productId}">Restock Product in Admin</a></p>`,
            })
          }

          if (latestDoc?.slug) {
            revalidatePath(`/products/${latestDoc.slug}`)
          }
        } catch (invErr) {
          console.error('Error updating inventory:', invErr)
        }
      }
    }

    // Create New Order Admin Notification & revalidate storefront shop
    await payload
      .create({
        collection: 'notifications' as any,
        data: {
          type: 'new_order',
          title: `New Order #${createdOrder.id}`,
          message: `₹${(breakdown.grandTotal / 100).toLocaleString('en-IN')} · ${normalizedEmail}`,
          href: `/admin/collections/orders/${createdOrder.id}`,
          isRead: false,
        } as any,
        overrideAccess: true,
      })
      .catch(() => undefined)

    revalidatePath('/shop')
    revalidatePath('/products/[slug]', 'page')

    // 9. Clear cart in Payload if cart ID is present
    if (cart?.id) {
      try {
        await payload.update({
          collection: 'carts' as any,
          id: cart.id,
          data: { items: [] } as any,
        })
      } catch (cartErr) {
        console.error('Error clearing cart:', cartErr)
      }
    }

    // 10. Send Order Confirmation Email (non-blocking if SMTP not configured)
    const savedAccessToken = (createdOrder as any).accessToken || accessToken
    const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
    const authQs = `email=${encodeURIComponent(normalizedEmail)}&accessToken=${encodeURIComponent(savedAccessToken)}`
    const { subject, html } = buildOrderConfirmationEmail({
      orderId: createdOrder.id,
      amount: breakdown.grandTotal,
      gstAmount: breakdown.gstAmount,
      shippingAmount: breakdown.shippingAmount,
      paymentStatus,
      paymentMethod,
      paymentId: razorpay_payment_id || undefined,
      orderUrl: `${baseUrl}/orders/${createdOrder.id}?${authQs}`,
      invoiceUrl: `${baseUrl}/api/orders/${createdOrder.id}/invoice?${authQs}`,
    })
    void sendEmailSafe(payload, { to: normalizedEmail, subject, html })

    // 11. Notify Admin (info@the9gifts.com) about the new order
    const customerFullName = [activeAddress?.firstName, activeAddress?.lastName]
      .filter(Boolean)
      .join(' ')
    const totalUnits = validatedItems.reduce((sum, item) => sum + (item.quantity || 1), 0)
    const itemsSummary = validatedItems
      .map((item) => `${item.quantity}× ${item.productTitle || 'Item'}`)
      .join(', ')
    const hasCustomization = validatedItems.some((item) => Boolean(item.customizationData))
    const shippingCity = [activeAddress?.city, activeAddress?.state].filter(Boolean).join(', ')

    const adminEmail = buildAdminNewOrderEmail({
      orderId: createdOrder.id,
      customerName: customerFullName || normalizedEmail.split('@')[0],
      customerEmail: normalizedEmail,
      customerPhone: activeAddress?.phone,
      amount: breakdown.grandTotal,
      companyName,
      gstin,
      itemCount: validatedItems.length,
      totalUnits,
      itemsSummary,
      hasCustomization,
      shippingCity,
      paymentStatus,
      paymentMethod,
      paymentId: razorpay_payment_id || undefined,
      adminOrderUrl: `${baseUrl}/admin/collections/orders/${createdOrder.id}`,
    })
    void sendEmailSafe(payload, { to: getAdminAlertEmail(), ...adminEmail })

    const res = NextResponse.json({
      success: true,
      orderId: createdOrder.id,
      accessToken: savedAccessToken,
      ...(autoLoginUser ? { user: autoLoginUser } : {}),
      message: 'Payment verified and order placed successfully!',
    })

    if (autoLoginToken) {
      const cookiePrefix = payload.config.cookiePrefix || 'payload'
      res.cookies.set(`${cookiePrefix}-token`, autoLoginToken, {
        httpOnly: true,
        path: '/',
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 14,
      })
    }

    return res
  } catch (error: any) {
    console.error('Error verifying payment and creating order:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Payment verification failed.' },
      { status: 500 },
    )
  }
}
