import type { Order } from '@/payload-types'
import type { Metadata } from 'next'

import { Price } from '@/components/Price'
import { Button } from '@/components/ui/button'
import { formatDateTime } from '@/utilities/formatDateTime'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ChevronLeftIcon,
  Check,
  Download,
  Truck,
  Package,
  MapPin,
  Receipt,
  Building2,
} from 'lucide-react'
import { ProductItem } from '@/components/ProductItem'
import { headers as getHeaders } from 'next/headers.js'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { OrderStatus } from '@/components/OrderStatus'
import { AddressItem } from '@/components/addresses/AddressItem'
import { getWebsiteSettings } from '@/lib/website-settings'
import clsx from 'clsx'

export const dynamic = 'force-dynamic'

type PageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ email?: string; accessToken?: string; confirmed?: string }>
}

const FULFILLMENT_STEPS = [
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'artwork_approved', label: 'Artwork Approved' },
  { value: 'in_production', label: 'In Production' },
  { value: 'quality_check', label: 'Quality Check' },
  { value: 'dispatched', label: 'Dispatched' },
  { value: 'delivered', label: 'Delivered' },
]

export default async function OrderPage({ params, searchParams }: PageProps) {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  const { id } = await params
  const { email = '', accessToken = '', confirmed } = await searchParams
  const normalizedEmail = email.trim().toLowerCase()

  let order: any = null

  try {
    const useTokenAccess = Boolean(normalizedEmail && accessToken)
    const {
      docs: [orderResult],
    } = await payload.find({
      collection: 'orders',
      user,
      overrideAccess: !Boolean(user) || useTokenAccess,
      depth: 2,
      where: {
        and: [
          {
            id: {
              equals: id,
            },
          },
          ...(useTokenAccess
            ? [
                {
                  accessToken: {
                    equals: accessToken,
                  },
                },
                {
                  customerEmail: {
                    equals: normalizedEmail,
                  },
                },
              ]
            : user
              ? [
                  {
                    customer: {
                      equals: user.id,
                    },
                  },
                ]
              : [
                  {
                    accessToken: {
                      equals: accessToken,
                    },
                  },
                ]),
        ],
      },
      select: {
        amount: true,
        subtotalAmount: true,
        discountAmount: true,
        giftWrapAmount: true,
        shippingAmount: true,
        gstAmount: true,
        couponCode: true,
        razorpayPaymentId: true,
        razorpayOrderId: true,
        accessToken: true,
        currency: true,
        items: true,
        customerEmail: true,
        customer: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        shippingAddress: true,
        fulfillmentStatus: true,
        awbNumber: true,
        trackingUrl: true,
        companyName: true,
        gstin: true,
      } as any,
    })

    const canAccessAsGuest = Boolean(
      normalizedEmail &&
        accessToken &&
        orderResult &&
        orderResult.accessToken === accessToken &&
        orderResult.customerEmail &&
        String(orderResult.customerEmail).trim().toLowerCase() === normalizedEmail,
    )
    const canAccessAsUser = Boolean(
      user &&
        orderResult &&
        orderResult.customer &&
        (typeof orderResult.customer === 'object'
          ? orderResult.customer.id
          : orderResult.customer) === user.id,
    )

    if (orderResult && (canAccessAsGuest || canAccessAsUser)) {
      order = orderResult
    }
  } catch (error) {
    console.error(error)
  }

  if (!order) {
    notFound()
  }

  const invoiceUrl = `/api/orders/${order.id}/invoice${
    email && accessToken
      ? `?email=${encodeURIComponent(email)}&accessToken=${encodeURIComponent(accessToken)}`
      : ''
  }`

  const statusList = FULFILLMENT_STEPS.map((s) => s.value)
  const currentStepIdx = Math.max(0, statusList.indexOf(order.fulfillmentStatus || 'confirmed'))

  const settings = await getWebsiteSettings(payload)
  const subtotal = order.subtotalAmount ?? order.amount ?? 0
  const discount = order.discountAmount ?? 0
  const giftWrap = order.giftWrapAmount ?? 0
  const shipping = order.shippingAmount ?? 0
  const gst = order.gstAmount ?? 0
  const shippingState = order.shippingAddress?.state || ''
  const isIntraState =
    Boolean(shippingState) &&
    String(shippingState).trim().toLowerCase() === settings.sellerHomeState
  const cgst = isIntraState ? Math.round(gst / 2) : 0
  const sgst = isIntraState ? gst - cgst : 0

  return (
    <div className="flex flex-col gap-6 pb-12">
      {confirmed === 'true' && (
        <div className="p-6 bg-emerald-500/10 border border-emerald-500/30 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
              <Check className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-serif italic text-2xl text-foreground">
                Thank you! Your order is confirmed.
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Order <span className="font-mono font-semibold text-foreground">#{order.id}</span>{' '}
                has been received and is now being prepared.
              </p>
            </div>
          </div>
          <Button
            asChild
            variant="outline"
            className="uppercase tracking-widest text-xs shrink-0 rounded-none"
          >
            <Link href="/shop">Continue Shopping</Link>
          </Button>
        </div>
      )}

      {/* Top Navigation & Invoice CTA */}
      <div className="flex flex-wrap gap-4 justify-between items-center">
        {user ? (
          <Button
            asChild
            variant="ghost"
            className="pl-0 text-muted-foreground hover:text-foreground"
          >
            <Link href="/orders" className="flex items-center gap-1.5">
              <ChevronLeftIcon className="w-4 h-4" />
              All Orders
            </Link>
          </Button>
        ) : (
          <div />
        )}

        <Button
          asChild
          variant="outline"
          size="sm"
          className="uppercase tracking-widest text-xs rounded-none font-semibold"
        >
          <a href={invoiceUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
            <Download className="w-3.5 h-3.5" />
            Download GST Invoice
          </a>
        </Button>
      </div>

      {/* Order Header & Horizontal Progress */}
      <div className="bg-card border border-border rounded-sm p-6 md:p-8 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="font-serif italic text-3xl text-foreground">{`Order #${order.id}`}</h1>
              {order.status && <OrderStatus className="text-xs" status={order.status} />}
              <span className="inline-flex items-center px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 rounded-sm">
                {order.paymentStatus || 'Payment Complete (Online)'}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>
                Placed on{' '}
                <time dateTime={order.createdAt} className="text-foreground font-medium">
                  {formatDateTime({ date: order.createdAt, format: 'MMMM dd, yyyy' })}
                </time>
              </span>
              <span>
                Mode: <span className="text-foreground font-medium">{order.paymentMethod || 'Online (Razorpay)'}</span>
              </span>
              {order.razorpayPaymentId && (
                <span className="font-mono">
                  Payment Ref: <span className="text-foreground">{order.razorpayPaymentId}</span>
                </span>
              )}
            </p>
          </div>

          <div className="text-left md:text-right">
            <span className="text-[11px] uppercase tracking-widest text-muted-foreground block">
              Total Paid
            </span>
            {typeof order.amount === 'number' && (
              <Price
                className="text-2xl font-serif font-bold text-foreground"
                amount={order.amount}
                currencyCode={order.currency ?? undefined}
              />
            )}
          </div>
        </div>

        {/* Horizontal 6-Step Progress Bar */}
        {order.fulfillmentStatus && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-[0.2em] font-semibold text-muted-foreground">
                Fulfillment Progress
              </span>
              {order.trackingUrl &&
                (order.fulfillmentStatus === 'dispatched' ||
                  order.fulfillmentStatus === 'delivered') && (
                  <a
                    href={order.trackingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest font-semibold text-primary hover:underline"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    Track Courier {order.awbNumber ? `(${order.awbNumber})` : ''}
                  </a>
                )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 pt-2">
              {FULFILLMENT_STEPS.map((step, idx) => {
                const isCompleted = idx < currentStepIdx
                const isActive = idx === currentStepIdx
                return (
                  <div key={step.value} className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <div
                        className={clsx(
                          'w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-semibold border shrink-0 transition-colors',
                          isCompleted
                            ? 'bg-foreground text-background border-foreground'
                            : isActive
                              ? 'bg-primary text-primary-foreground border-primary ring-4 ring-primary/15'
                              : 'bg-background text-muted-foreground border-border',
                        )}
                      >
                        {isCompleted ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                      </div>
                      <div
                        className={clsx(
                          'h-[2px] flex-1 hidden md:block',
                          idx === FULFILLMENT_STEPS.length - 1
                            ? 'bg-transparent'
                            : isCompleted
                              ? 'bg-foreground'
                              : 'bg-border',
                        )}
                      />
                    </div>
                    <span
                      className={clsx(
                        'text-xs leading-snug',
                        isActive
                          ? 'font-semibold text-foreground'
                          : isCompleted
                            ? 'font-medium text-foreground/80'
                            : 'text-muted-foreground',
                      )}
                    >
                      {step.label}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Main 2-Column Grid: Items + Summary/Address */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Items Ordered */}
        <div className="lg:col-span-8 bg-card border border-border rounded-sm p-6 md:p-8">
          <div className="flex items-center gap-2 pb-4 mb-6 border-b border-border">
            <Package className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-[11px] uppercase tracking-[0.2em] font-semibold text-muted-foreground">
              Items Ordered ({order.items?.length || 0})
            </h2>
          </div>

          {order.items && order.items.length > 0 ? (
            <ul className="flex flex-col divide-y divide-border/70">
              {order.items.map((item: any, index: number) => {
                if (typeof item.product === 'string' || !item.product || typeof item.product !== 'object') {
                  return (
                    <li key={index} className="py-4 text-sm text-muted-foreground">
                      This item is no longer available.
                    </li>
                  )
                }

                const variant =
                  item.variant && typeof item.variant === 'object' ? item.variant : undefined

                return (
                  <li key={item.id || index} className="py-5 first:pt-0 last:pb-0">
                    <ProductItem
                      product={item.product}
                      quantity={item.quantity}
                      variant={variant}
                      customizationData={item.customizationData}
                    />
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No items found in this order.</p>
          )}
        </div>

        {/* Right: Payment Breakdown & Shipping Address */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Payment & Tax Summary */}
          <div className="bg-card border border-border rounded-sm p-6">
            <div className="flex items-center gap-2 pb-3 mb-4 border-b border-border">
              <Receipt className="w-4 h-4 text-muted-foreground" />
              <h2 className="text-[11px] uppercase tracking-[0.2em] font-semibold text-muted-foreground">
                Payment Summary
              </h2>
            </div>

            <div className="flex flex-col gap-2.5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <Price as="span" amount={subtotal} currencyCode={order.currency ?? undefined} />
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>
                    Discount{order.couponCode ? ` (${order.couponCode})` : ''}
                  </span>
                  <span>
                    -<Price as="span" amount={discount} currencyCode={order.currency ?? undefined} />
                  </span>
                </div>
              )}

              {giftWrap > 0 && (
                <div className="flex justify-between text-muted-foreground">
                  <span>Luxury Gift Wrap</span>
                  <Price as="span" amount={giftWrap} currencyCode={order.currency ?? undefined} />
                </div>
              )}

              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                {shipping === 0 ? (
                  <span className="text-emerald-600 font-medium">FREE</span>
                ) : (
                  <Price as="span" amount={shipping} currencyCode={order.currency ?? undefined} />
                )}
              </div>

              {gst > 0 && (
                isIntraState ? (
                  <>
                    <div className="flex justify-between text-muted-foreground text-xs">
                      <span>CGST (9%)</span>
                      <Price as="span" amount={cgst} currencyCode={order.currency ?? undefined} />
                    </div>
                    <div className="flex justify-between text-muted-foreground text-xs">
                      <span>SGST (9%)</span>
                      <Price as="span" amount={sgst} currencyCode={order.currency ?? undefined} />
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between text-muted-foreground text-xs">
                    <span>IGST (18%)</span>
                    <Price as="span" amount={gst} currencyCode={order.currency ?? undefined} />
                  </div>
                )
              )}

              <div className="flex justify-between items-baseline pt-3 mt-2 border-t border-border font-serif">
                <span className="text-base font-semibold text-foreground">Total</span>
                {typeof order.amount === 'number' && (
                  <Price
                    as="span"
                    className="text-xl font-bold text-foreground"
                    amount={order.amount}
                    currencyCode={order.currency ?? undefined}
                  />
                )}
              </div>

              <div className="pt-3 mt-2 border-t border-border/60 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Payment Status</span>
                  <span className="font-semibold text-emerald-700">
                    {order.paymentStatus || 'Payment Complete (Online)'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Payment Mode</span>
                  <span className="text-foreground font-medium">
                    {order.paymentMethod || 'Online (Razorpay)'}
                  </span>
                </div>
                {order.razorpayPaymentId && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Transaction ID</span>
                    <span className="font-mono text-foreground">{order.razorpayPaymentId}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          {order.shippingAddress && (
            <div className="bg-card border border-border rounded-sm p-6">
              <div className="flex items-center gap-2 pb-3 mb-4 border-b border-border">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <h2 className="text-[11px] uppercase tracking-[0.2em] font-semibold text-muted-foreground">
                  Shipping Address
                </h2>
              </div>
              <AddressItem address={order.shippingAddress} hideActions />
              {order.customerEmail && (
                <p className="text-xs text-muted-foreground mt-3 pt-3 border-t border-border/60">
                  Contact: <span className="text-foreground">{order.customerEmail}</span>
                </p>
              )}
            </div>
          )}

          {/* B2B Details */}
          {(order.companyName || order.gstin) && (
            <div className="bg-card border border-border rounded-sm p-6">
              <div className="flex items-center gap-2 pb-3 mb-4 border-b border-border">
                <Building2 className="w-4 h-4 text-muted-foreground" />
                <h2 className="text-[11px] uppercase tracking-[0.2em] font-semibold text-muted-foreground">
                  B2B Tax Details
                </h2>
              </div>
              <div className="text-sm flex flex-col gap-1">
                {order.companyName && <p className="font-semibold text-foreground">{order.companyName}</p>}
                {order.gstin && (
                  <p className="font-mono text-xs text-muted-foreground uppercase">
                    GSTIN: {order.gstin}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params

  return {
    description: `Order details for order ${id}.`,
    openGraph: mergeOpenGraph({
      title: `Order ${id}`,
      url: `/orders/${id}`,
    }),
    title: `Order ${id}`,
  }
}
