import type { Metadata } from 'next'

import { Button } from '@/components/ui/button'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import Link from 'next/link'
import { headers as getHeaders } from 'next/headers.js'
import configPromise from '@payload-config'
import { AccountForm } from '@/components/forms/AccountForm'
import { Order } from '@/payload-types'
import { OrderItem } from '@/components/OrderItem'
import { getPayload } from 'payload'
import { redirect } from 'next/navigation'
import { ArrowRight, MapPin, Package, ShieldCheck } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function AccountPage() {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  if (!user) {
    redirect(
      `/login?warning=${encodeURIComponent('Please login to access your account settings.')}`,
    )
  }

  let orders: Order[] = []
  let totalOrders = 0
  let totalAddresses = 0

  try {
    const [ordersResult, addressesResult] = await Promise.all([
      payload.find({
        collection: 'orders',
        depth: 2,
        limit: 5,
        sort: '-createdAt',
        user,
        overrideAccess: false,
        where: {
          customer: {
            equals: user.id,
          },
        },
      }),
      payload.find({
        collection: 'addresses',
        limit: 1,
        user,
        overrideAccess: false,
        where: {
          customer: {
            equals: user.id,
          },
        },
      }),
    ])

    orders = ordersResult?.docs || []
    totalOrders = ordersResult?.totalDocs ?? orders.length
    totalAddresses = addressesResult?.totalDocs ?? 0
  } catch {
    // Fallback to empty overview counts if query fails
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Quick Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/orders"
          className="group border border-border bg-card p-6 rounded-none hover:border-foreground/40 transition-colors flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-muted-foreground">
              My Orders
            </span>
            <Package className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
          </div>
          <div>
            <p className="font-serif italic text-3xl text-foreground">{totalOrders}</p>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1 group-hover:text-foreground transition-colors">
              <span>Track orders &amp; GST invoices</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </p>
          </div>
        </Link>

        <Link
          href="/account/addresses"
          className="group border border-border bg-card p-6 rounded-none hover:border-foreground/40 transition-colors flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-muted-foreground">
              Saved Addresses
            </span>
            <MapPin className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
          </div>
          <div>
            <p className="font-serif italic text-3xl text-foreground">{totalAddresses}</p>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1 group-hover:text-foreground transition-colors">
              <span>Manage delivery locations</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </p>
          </div>
        </Link>

        <a
          href="#profile-settings"
          className="group border border-border bg-card p-6 rounded-none hover:border-foreground/40 transition-colors flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-muted-foreground">
              Profile &amp; Security
            </span>
            <ShieldCheck className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
          </div>
          <div>
            <p className="font-serif italic text-xl text-foreground truncate">
              {user.name || 'Client Profile'}
            </p>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1 group-hover:text-foreground transition-colors">
              <span>Update details or password</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </p>
          </div>
        </a>
      </div>

      {/* Profile & Password Settings */}
      <section
        id="profile-settings"
        className="border border-border p-6 md:p-8 rounded-none bg-card text-card-foreground"
      >
        <div className="pb-6 mb-6 border-b border-border">
          <p className="text-[10px] uppercase tracking-[0.22em] font-semibold text-muted-foreground">
            Profile &amp; Security
          </p>
          <h2 className="text-2xl md:text-3xl font-serif italic text-foreground mt-1">
            Account Settings
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Keep your contact name, email address, and account password up to date.
          </p>
        </div>

        <AccountForm />
      </section>

      {/* Recent Orders */}
      <section className="border border-border p-6 md:p-8 rounded-none bg-card text-card-foreground">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-6 border-b border-border">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] font-semibold text-muted-foreground">
              Order History
            </p>
            <h2 className="text-2xl md:text-3xl font-serif italic text-foreground mt-1">
              Recent Orders
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Track fulfillment progress, payment status, and download your GST invoices.
            </p>
          </div>

          {orders.length > 0 && (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="rounded-none uppercase tracking-widest text-xs font-semibold shrink-0"
            >
              <Link href="/orders">View All Orders</Link>
            </Button>
          )}
        </div>

        {orders.length === 0 ? (
          <div className="py-10 text-center bg-muted/40 border border-border/60 rounded-none px-4">
            <Package className="w-8 h-8 text-muted-foreground mx-auto mb-3" strokeWidth={1.5} />
            <p className="font-serif italic text-xl text-foreground">No orders placed yet</p>
            <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
              Once you place an order, you can track production, engraving, and download GST
              invoices right here.
            </p>
            <Button
              asChild
              className="mt-5 rounded-none uppercase tracking-widest text-xs font-semibold"
            >
              <Link href="/shop">Explore Collection</Link>
            </Button>
          </div>
        ) : (
          <ul className="flex flex-col gap-4">
            {orders.map((order) => (
              <li key={order.id}>
                <OrderItem order={order} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export const metadata: Metadata = {
  description: 'Manage your profile, saved addresses, orders, and GST invoices.',
  openGraph: mergeOpenGraph({
    title: 'Account',
    url: '/account',
  }),
  title: 'Account',
}
