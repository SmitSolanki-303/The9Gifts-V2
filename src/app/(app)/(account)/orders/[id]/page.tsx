import type { Order } from '@/payload-types'
import type { Metadata } from 'next'

import { Price } from '@/components/Price'
import { Button } from '@/components/ui/button'
import { formatDateTime } from '@/utilities/formatDateTime'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronLeftIcon, Check } from 'lucide-react'
import { ProductItem } from '@/components/ProductItem'
import { headers as getHeaders } from 'next/headers.js'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { OrderStatus } from '@/components/OrderStatus'
import { AddressItem } from '@/components/addresses/AddressItem'

export const dynamic = 'force-dynamic'

type PageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ email?: string; accessToken?: string; confirmed?: string }>
}

export default async function Order({ params, searchParams }: PageProps) {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  const { id } = await params
  const { email = '', accessToken = '', confirmed } = await searchParams

  let order: Order | null = null

  try {
    const {
      docs: [orderResult],
    } = await payload.find({
      collection: 'orders',
      user,
      overrideAccess: !Boolean(user),
      depth: 2,
      where: {
        and: [
          {
            id: {
              equals: id,
            },
          },
          ...(user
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
                ...(email
                  ? [
                      {
                        customerEmail: {
                          equals: email,
                        },
                      },
                    ]
                  : []),
              ]),
        ],
      },
      select: {
        amount: true,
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
      },
    })

    const canAccessAsGuest =
      !user &&
      email &&
      accessToken &&
      orderResult &&
      orderResult.customerEmail &&
      orderResult.customerEmail === email
    const canAccessAsUser =
      user &&
      orderResult &&
      orderResult.customer &&
      (typeof orderResult.customer === 'object'
        ? orderResult.customer.id
        : orderResult.customer) === user.id

    if (orderResult && (canAccessAsGuest || canAccessAsUser)) {
      order = orderResult
    }
  } catch (error) {
    console.error(error)
  }

  if (!order) {
    notFound()
  }

  return (
    <div className="">
      {confirmed === 'true' && (
        <div className="mb-8 p-6 bg-emerald-500/10 border border-emerald-500/30 rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
              <Check className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-serif italic text-2xl text-foreground">
                Thank you! Your order is confirmed.
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Order <span className="font-mono font-semibold text-foreground">#{order.id}</span> has been received and is now being prepared.
              </p>
            </div>
          </div>
          <Button asChild variant="outline" className="uppercase tracking-widest text-xs shrink-0 rounded-none">
            <Link href="/shop">Continue Shopping</Link>
          </Button>
        </div>
      )}

      <div className="flex gap-8 justify-between items-center mb-6">
        {user ? (
          <div className="flex gap-4">
            <Button asChild variant="ghost">
              <Link href="/orders">
                <ChevronLeftIcon />
                All orders
              </Link>
            </Button>
          </div>
        ) : (
          <div></div>
        )}

        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="sm" className="uppercase tracking-widest text-xs rounded-none">
            <a
              href={`/api/orders/${order.id}/invoice${email && accessToken ? `?email=${encodeURIComponent(email)}&accessToken=${encodeURIComponent(accessToken)}` : ''}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Download GST Invoice
            </a>
          </Button>
          <h1 className="text-sm uppercase font-mono px-2 bg-primary/10 rounded tracking-[0.07em]">
            <span className="">{`Order #${order.id}`}</span>
          </h1>
        </div>
      </div>

      <div className="bg-card border rounded-lg px-6 py-4 flex flex-col gap-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:justify-between">
          <div className="">
            <p className="font-mono uppercase text-primary/50 mb-1 text-sm">Order Date</p>
            <p className="text-lg">
              <time dateTime={order.createdAt}>
                {formatDateTime({ date: order.createdAt, format: 'MMMM dd, yyyy' })}
              </time>
            </p>
          </div>

          <div className="">
            <p className="font-mono uppercase text-primary/50 mb-1 text-sm">Total</p>
            {order.amount && <Price className="text-lg" amount={order.amount} />}
          </div>

          {order.status && (
            <div className="grow max-w-1/3">
              <p className="font-mono uppercase text-primary/50 mb-1 text-sm">Payment</p>
              <OrderStatus className="text-sm" status={order.status} />
            </div>
          )}

          {/* B2B Details */}
          {(order.companyName || order.gstin) && (
            <div className="grow max-w-1/3">
              <p className="font-mono uppercase text-primary/50 mb-1 text-sm">B2B Details</p>
              <div className="text-sm">
                {order.companyName && <div className="font-semibold">{order.companyName}</div>}
                {order.gstin && <div className="text-muted-foreground uppercase">{order.gstin}</div>}
              </div>
            </div>
          )}
        </div>

        {/* Order Tracking Stepper */}
        {order.fulfillmentStatus && (
          <div>
            <h2 className="font-mono text-primary/50 mb-4 uppercase text-sm">Order Progress</h2>
            <div className="bg-accent/10 border border-border/60 rounded-md p-6 lg:p-8">
              <div className="relative">
                <div className="absolute left-4 lg:left-1/2 top-0 bottom-0 w-0.5 bg-border/50 lg:-translate-x-1/2" />
                <div className="flex flex-col gap-8">
                  {[
                    { value: 'confirmed', label: 'Order Confirmed' },
                    { value: 'artwork_approved', label: 'Artwork / Customization Approved' },
                    { value: 'in_production', label: 'In Production & Engraving' },
                    { value: 'quality_check', label: 'Quality Check & Luxury Packaging' },
                    { value: 'dispatched', label: 'Dispatched with Courier' },
                    { value: 'delivered', label: 'Delivered' }
                  ].map((s, idx) => {
                    const statusList = ['confirmed', 'artwork_approved', 'in_production', 'quality_check', 'dispatched', 'delivered']
                    const currentIdx = statusList.indexOf(order.fulfillmentStatus as string)
                    const isActive = idx === currentIdx
                    const isCompleted = idx < currentIdx
                    return (
                      <div key={s.value} className="relative flex items-center lg:justify-center gap-6 lg:w-full">
                        <div className={`hidden lg:block w-1/2 text-right text-sm ${isActive ? 'font-bold text-primary' : isCompleted ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                          {idx % 2 === 0 ? s.label : ''}
                        </div>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 shrink-0 z-10 bg-background transition-all ${isCompleted ? 'border-primary bg-primary text-primary-foreground' : isActive ? 'border-primary ring-4 ring-primary/20 scale-110' : 'border-border text-muted-foreground'}`}>
                          {isCompleted ? <Check className="w-4 h-4" /> : <span className="text-xs font-bold">{idx + 1}</span>}
                        </div>
                        <div className={`lg:w-1/2 text-sm ${isActive ? 'font-bold text-primary' : isCompleted ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                          <span className="lg:hidden">{s.label}</span>
                          <span className="hidden lg:inline">{idx % 2 !== 0 ? s.label : ''}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
              {order.trackingUrl && (order.fulfillmentStatus === 'dispatched' || order.fulfillmentStatus === 'delivered') && (
                <div className="mt-10 flex justify-center relative z-20">
                  <Button asChild className="uppercase tracking-widest text-xs h-12 px-8 font-semibold shadow-xl">
                    <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer">
                      Track Courier {order.awbNumber ? `(AWB: ${order.awbNumber})` : ''}
                    </a>
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}

        {order.items && (
          <div>
            <h2 className="font-mono text-primary/50 mb-4 uppercase text-sm">Items</h2>
            <ul className="flex flex-col gap-6">
              {order.items?.map((item, index) => {
                if (typeof item.product === 'string') {
                  return null
                }

                if (!item.product || typeof item.product !== 'object') {
                  return <div key={index}>This item is no longer available.</div>
                }

                const variant =
                  item.variant && typeof item.variant === 'object' ? item.variant : undefined

                return (
                  <li key={item.id}>
                    <ProductItem
                      product={item.product}
                      quantity={item.quantity}
                      variant={variant}
                      customizationData={(item as any).customizationData}
                    />
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {order.shippingAddress && (
          <div>
            <h2 className="font-mono text-primary/50 mb-4 uppercase text-sm">Shipping Address</h2>

            {/* @ts-expect-error - some kind of type hell */}
            <AddressItem address={order.shippingAddress} hideActions />
          </div>
        )}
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
