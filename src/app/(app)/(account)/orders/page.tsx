import type { Order } from '@/payload-types'
import type { Metadata } from 'next'
import Link from 'next/link'

import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

import { OrderItem } from '@/components/OrderItem'
import { BulkQuotePayButton } from '@/components/BulkQuotePayButton'
import { Button } from '@/components/ui/button'
import { formatDateTime } from '@/utilities/formatDateTime'
import { headers as getHeaders } from 'next/headers'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

const BULK_STATUS_META: Record<string, { label: string; className: string }> = {
  new: {
    label: 'New Inquiry',
    className: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30',
  },
  under_review: {
    label: 'Under Review',
    className: 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30',
  },
  quote_sent: {
    label: 'Quote Sent',
    className: 'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/30',
  },
  approved: {
    label: 'Approved',
    className: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
  },
  closed: {
    label: 'Closed',
    className: 'bg-muted text-muted-foreground border-border',
  },
}

export default async function Orders() {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  let orders: Order[] | null = null
  let bulkInquiries: any[] = []

  if (!user) {
    redirect(`/login?warning=${encodeURIComponent('Please login to access your orders.')}`)
  }

  try {
    const [ordersResult, quotesResult] = await Promise.all([
      payload.find({
        collection: 'orders',
        depth: 2,
        limit: 0,
        sort: '-createdAt',
        pagination: false,
        user,
        overrideAccess: false,
        where: {
          customer: {
            equals: user?.id,
          },
        },
      }),
      payload
        .find({
          collection: 'quotes' as any,
          depth: 1,
          limit: 0,
          sort: '-createdAt',
          pagination: false,
          user,
          overrideAccess: false,
        })
        .catch(() => ({ docs: [] })),
    ])

    orders = ordersResult?.docs || []
    bulkInquiries = quotesResult?.docs || []
  } catch (error) {}

  return (
    <div className="flex flex-col gap-8 w-full">
      <div className="border border-border p-8 rounded-sm bg-card text-card-foreground w-full">
        <h1 className="text-3xl font-serif italic text-foreground mb-8">Orders</h1>
        {(!orders || !Array.isArray(orders) || orders?.length === 0) && (
          <p className="text-muted-foreground">You have no standard orders yet.</p>
        )}

        {orders && orders.length > 0 && (
          <ul className="flex flex-col gap-6">
            {orders?.map((order) => (
              <li key={order.id}>
                <OrderItem order={order} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border border-border p-8 rounded-sm bg-card text-card-foreground w-full">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
          <div>
            <h2 className="text-2xl font-serif italic text-foreground">Bulk Orders &amp; Inquiries</h2>
            <p className="text-xs text-muted-foreground mt-1">
              Track your Personal (B2C) and Corporate (B2B) bulk product requests.
            </p>
          </div>
        </div>

        {bulkInquiries.length === 0 ? (
          <p className="text-muted-foreground text-sm">You have no bulk order inquiries yet.</p>
        ) : (
          <ul className="flex flex-col gap-4">
            {bulkInquiries.map((inquiry) => {
              const statusMeta = BULK_STATUS_META[inquiry.status] || BULK_STATUS_META.new
              const productObj = typeof inquiry.product === 'object' ? inquiry.product : null
              const productTitle = productObj?.title || 'Custom Product'
              const productSlug = productObj?.slug
              const isCorporate = inquiry.customerType === 'corporate'

              return (
                <li
                  key={inquiry.id}
                  className="bg-card border border-border rounded-sm p-5 flex flex-col gap-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-sm font-semibold text-foreground">
                        {inquiry.quoteNumber}
                      </span>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 text-[11px] uppercase tracking-wider font-semibold rounded-sm border ${statusMeta.className}`}
                      >
                        {statusMeta.label}
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 text-[10px] uppercase tracking-wider font-semibold rounded-sm bg-accent text-foreground">
                        {isCorporate ? 'Corporate (B2B)' : 'Personal (B2C)'}
                      </span>
                    </div>
                    {inquiry.createdAt && (
                      <span className="text-xs text-muted-foreground">
                        Submitted on{' '}
                        <time dateTime={inquiry.createdAt}>
                          {formatDateTime({ date: inquiry.createdAt, format: 'MMM dd, yyyy' })}
                        </time>
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-sm border-t border-border/60 pt-4">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-muted-foreground block">
                        Product
                      </span>
                      {productSlug ? (
                        <Link
                          href={`/products/${productSlug}`}
                          className="font-medium text-foreground hover:text-primary underline-offset-4 hover:underline"
                        >
                          {productTitle}
                        </Link>
                      ) : (
                        <span className="font-medium text-foreground">{productTitle}</span>
                      )}
                    </div>

                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-muted-foreground block">
                        Quantity
                      </span>
                      <span className="font-medium text-foreground">
                        {inquiry.finalQuantity || inquiry.quantity} pcs
                      </span>
                      {inquiry.finalQuantity && inquiry.finalQuantity !== inquiry.quantity && (
                        <span className="text-[11px] text-muted-foreground block">
                          (Requested: {inquiry.quantity} pcs)
                        </span>
                      )}
                    </div>

                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-muted-foreground block">
                        Final 100% Amount
                      </span>
                      {inquiry.finalTotalAmount ? (
                        <span className="font-semibold text-foreground">
                          ₹{Number(inquiry.finalTotalAmount).toLocaleString('en-IN')}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">Pending confirmation</span>
                      )}
                    </div>

                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-muted-foreground block">
                        Contact / Billing
                      </span>
                      <span className="font-medium text-foreground block">
                        {isCorporate && inquiry.companyName
                          ? inquiry.companyName
                          : inquiry.customerName}
                      </span>
                      {isCorporate && inquiry.gstin && (
                        <span className="text-xs text-muted-foreground">GSTIN: {inquiry.gstin}</span>
                      )}
                    </div>
                  </div>

                  {inquiry.customizationNotes && (
                    <div className="text-xs text-muted-foreground bg-accent/30 p-3 rounded-sm">
                      <span className="font-semibold text-foreground">Requirements: </span>
                      {inquiry.customizationNotes}
                    </div>
                  )}

                  {(() => {
                    const linkedOrderId =
                      inquiry.linkedOrder && typeof inquiry.linkedOrder === 'object'
                        ? inquiry.linkedOrder.id
                        : inquiry.linkedOrder

                    if (
                      inquiry.status === 'quote_sent' &&
                      inquiry.paymentStatus !== 'paid' &&
                      inquiry.finalTotalAmount > 0
                    ) {
                      return (
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-border/60 pt-4">
                          <p className="text-xs text-muted-foreground">
                            Your quote is finalized. Complete 100% payment to confirm your order and
                            unlock your Tax Invoice.
                          </p>
                          <BulkQuotePayButton
                            quoteId={inquiry.id}
                            quoteNumber={inquiry.quoteNumber}
                            finalTotalAmount={inquiry.finalTotalAmount}
                            customerName={inquiry.customerName}
                            customerEmail={inquiry.email}
                            customerPhone={inquiry.phone}
                          />
                        </div>
                      )
                    }

                    if (inquiry.paymentStatus === 'paid' && linkedOrderId) {
                      return (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
                          <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                            100% Payment Received — Order Confirmed
                          </span>
                          <div className="flex items-center gap-2">
                            <Button asChild variant="outline" size="sm" className="rounded-sm">
                              <a
                                href={`/api/orders/${linkedOrderId}/invoice`}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Download Invoice (PDF)
                              </a>
                            </Button>
                            <Button asChild variant="ghost" size="sm" className="rounded-sm">
                              <Link href={`/orders/${linkedOrderId}`}>View Order</Link>
                            </Button>
                          </div>
                        </div>
                      )
                    }

                    return (
                      <p className="text-xs text-muted-foreground border-t border-border/60 pt-3">
                        <strong className="text-foreground">Note:</strong> For bulk orders, our team
                        will contact you to confirm final quantity &amp; pricing. 100% advance
                        payment is required, and your invoice will be issued once payment is
                        complete.
                      </p>
                    )
                  })()}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}

export const metadata: Metadata = {
  description: 'Your orders and bulk order inquiries.',
  openGraph: mergeOpenGraph({
    title: 'Orders',
    url: '/orders',
  }),
  title: 'Orders',
}
