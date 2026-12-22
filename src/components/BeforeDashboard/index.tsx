import React from 'react'
import Link from 'next/link'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

import './index.scss'

const baseClass = 'exec-dashboard'

function formatINR(paise: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format((paise || 0) / 100)
}

function formatDateShort(iso?: string): string {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
    })
  } catch {
    return '—'
  }
}

const FULFILLMENT_STAGES = [
  { key: 'confirmed', label: 'Confirmed', color: '#18181b' },
  { key: 'artwork_approved', label: 'Artwork Approved', color: '#52525b' },
  { key: 'in_production', label: 'In Production', color: '#71717a' },
  { key: 'quality_check', label: 'Quality Check', color: '#d97706' },
  { key: 'dispatched', label: 'Dispatched', color: '#3f3f46' },
  { key: 'delivered', label: 'Delivered', color: '#059669' },
] as const

export const BeforeDashboard: React.FC = async () => {
  let orders: any[] = []
  let quotes: any[] = []
  let lowStockProducts: any[] = []
  let totalProducts = 0
  let totalCustomers = 0
  let totalSubscribers = 0
  let activeCoupons = 0

  try {
    const payload = await getPayload({ config: configPromise })

    const [ordersRes, quotesRes, productsRes, usersRes, subscribersRes, couponsRes] =
      await Promise.all([
        payload.find({
          collection: 'orders' as any,
          limit: 500,
          sort: '-createdAt',
          depth: 1,
          overrideAccess: true,
        }),
        payload.find({
          collection: 'quotes' as any,
          limit: 100,
          sort: '-createdAt',
          depth: 0,
          overrideAccess: true,
        }),
        payload.find({
          collection: 'products' as any,
          limit: 200,
          sort: 'inventory',
          depth: 0,
          overrideAccess: true,
        }),
        payload.count({
          collection: 'users',
          overrideAccess: true,
        }),
        payload.count({
          collection: 'subscribers' as any,
          where: { status: { equals: 'subscribed' } },
          overrideAccess: true,
        }),
        payload.count({
          collection: 'coupons' as any,
          where: { isActive: { equals: true } },
          overrideAccess: true,
        }),
      ])

    orders = ordersRes.docs || []
    quotes = quotesRes.docs || []
    const allProducts = productsRes.docs || []
    totalProducts = productsRes.totalDocs || allProducts.length
    lowStockProducts = allProducts
      .filter((p: any) => typeof p.inventory === 'number' && p.inventory <= 10)
      .slice(0, 5)
    totalCustomers = usersRes.totalDocs || 0
    totalSubscribers = subscribersRes.totalDocs || 0
    activeCoupons = couponsRes.totalDocs || 0
  } catch (err) {
    console.error('[BeforeDashboard] Failed to load admin metrics:', err)
  }

  const validOrders = orders.filter(
    (o) => o.status !== 'pending' && o.status !== 'cancelled' && o.status !== 'refunded',
  )
  const totalRevenuePaise = validOrders.reduce((sum, o) => sum + (Number(o.amount) || 0), 0)
  const avgOrderValuePaise =
    validOrders.length > 0 ? Math.round(totalRevenuePaise / validOrders.length) : 0

  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000
  const recent30dOrders = validOrders.filter(
    (o) => o.createdAt && new Date(o.createdAt).getTime() >= thirtyDaysAgo,
  )
  const revenue30dPaise = recent30dOrders.reduce((sum, o) => sum + (Number(o.amount) || 0), 0)

  const pendingFulfillmentCount = validOrders.filter(
    (o) => o.fulfillmentStatus !== 'delivered',
  ).length

  const openQuotes = quotes.filter(
    (q) => q.status === 'new' || q.status === 'under_review',
  )

  // Build last 7 days revenue series (IST)
  const today = new Date()
  const dailySeries = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(today)
    d.setDate(today.getDate() - (6 - idx))
    const key = d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
    const label = d.toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'Asia/Kolkata' })
    const dayOrders = validOrders.filter((o) => {
      if (!o.createdAt) return false
      const orderDay = new Date(o.createdAt).toLocaleDateString('en-CA', {
        timeZone: 'Asia/Kolkata',
      })
      return orderDay === key
    })
    const revenuePaise = dayOrders.reduce((sum, o) => sum + (Number(o.amount) || 0), 0)
    return { key, label, count: dayOrders.length, revenuePaise }
  })
  const maxDailyRevenue = Math.max(...dailySeries.map((d) => d.revenuePaise), 10000)

  // Fulfillment pipeline counts
  const stageCounts = FULFILLMENT_STAGES.map((stage) => {
    const count = validOrders.filter(
      (o) => (o.fulfillmentStatus || 'confirmed') === stage.key,
    ).length
    const pct = validOrders.length > 0 ? Math.round((count / validOrders.length) * 100) : 0
    return { ...stage, count, pct }
  })

  const recentOrders = orders.slice(0, 6)

  return (
    <div className={baseClass}>
      {/* Top Executive Header */}
      <div className={`${baseClass}__header`}>
        <div>
          <div className={`${baseClass}__eyebrow`}>The9Gifts Operations Console</div>
          <h1 className={`${baseClass}__title`}>Store Overview</h1>
          <p className={`${baseClass}__subtitle`}>
            Real-time revenue, order fulfillment, B2B quote pipeline, and inventory health.
          </p>
        </div>
        <div className={`${baseClass}__actions`}>
          <a href="/admin/collections/orders" className={`${baseClass}__btn ${baseClass}__btn--ghost`}>
            All Orders
          </a>
          <a
            href="/admin/collections/products/create"
            className={`${baseClass}__btn ${baseClass}__btn--primary`}
          >
            + New Product
          </a>
          <Link
            href="/"
            target="_blank"
            className={`${baseClass}__btn ${baseClass}__btn--ghost`}
          >
            Storefront ↗
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className={`${baseClass}__kpi-grid`}>
        <div className={`${baseClass}__kpi-card`}>
          <div className={`${baseClass}__kpi-top`}>
            <span className={`${baseClass}__kpi-label`}>Total Revenue</span>
            <span className={`${baseClass}__kpi-badge ${baseClass}__kpi-badge--indigo`}>INR</span>
          </div>
          <div className={`${baseClass}__kpi-value`}>{formatINR(totalRevenuePaise)}</div>
          <div className={`${baseClass}__kpi-meta`}>
            <span>30d: {formatINR(revenue30dPaise)}</span>
            <span>AOV: {formatINR(avgOrderValuePaise)}</span>
          </div>
        </div>

        <div className={`${baseClass}__kpi-card`}>
          <div className={`${baseClass}__kpi-top`}>
            <span className={`${baseClass}__kpi-label`}>Orders</span>
            <span className={`${baseClass}__kpi-badge ${baseClass}__kpi-badge--emerald`}>
              {pendingFulfillmentCount} Active
            </span>
          </div>
          <div className={`${baseClass}__kpi-value`}>{orders.length}</div>
          <div className={`${baseClass}__kpi-meta`}>
            <span>{validOrders.length} paid / processing</span>
            <span>{recent30dOrders.length} in last 30d</span>
          </div>
        </div>

        <div className={`${baseClass}__kpi-card`}>
          <div className={`${baseClass}__kpi-top`}>
            <span className={`${baseClass}__kpi-label`}>B2B Quote Requests</span>
            <span
              className={`${baseClass}__kpi-badge ${
                openQuotes.length > 0
                  ? `${baseClass}__kpi-badge--amber`
                  : `${baseClass}__kpi-badge--slate`
              }`}
            >
              {openQuotes.length} Pending
            </span>
          </div>
          <div className={`${baseClass}__kpi-value`}>{quotes.length}</div>
          <div className={`${baseClass}__kpi-meta`}>
            <span>{openQuotes.length} awaiting review</span>
            <span>{activeCoupons} active coupons</span>
          </div>
        </div>

        <div className={`${baseClass}__kpi-card`}>
          <div className={`${baseClass}__kpi-top`}>
            <span className={`${baseClass}__kpi-label`}>Registered Users</span>
            <span className={`${baseClass}__kpi-badge ${baseClass}__kpi-badge--slate`}>Live</span>
          </div>
          <div className={`${baseClass}__kpi-value`}>{totalCustomers}</div>
          <div className={`${baseClass}__kpi-meta`}>
            <span>{totalSubscribers} subscribers</span>
            <span>{totalProducts} products</span>
          </div>
        </div>
      </div>

      {/* Analytics Row: 7-Day Revenue Chart + Fulfillment Pipeline */}
      <div className={`${baseClass}__analytics-grid`}>
        <div className={`${baseClass}__panel`}>
          <div className={`${baseClass}__panel-header`}>
            <div>
              <h2 className={`${baseClass}__panel-title`}>7-Day Revenue Trend</h2>
              <p className={`${baseClass}__panel-sub`}>Daily gross order volume (INR)</p>
            </div>
            <span className={`${baseClass}__panel-stat`}>
              {formatINR(dailySeries.reduce((s, d) => s + d.revenuePaise, 0))}
            </span>
          </div>

          <div className={`${baseClass}__chart`}>
            {dailySeries.map((day) => {
              const heightPct = Math.max(
                day.revenuePaise > 0 ? Math.round((day.revenuePaise / maxDailyRevenue) * 100) : 4,
                4,
              )
              return (
                <div key={day.key} className={`${baseClass}__bar-col`}>
                  <div className={`${baseClass}__bar-amount`}>
                    {day.revenuePaise > 0 ? formatINR(day.revenuePaise) : '—'}
                  </div>
                  <div className={`${baseClass}__bar-track`}>
                    <div
                      className={`${baseClass}__bar-fill ${
                        day.revenuePaise === 0 ? `${baseClass}__bar-fill--empty` : ''
                      }`}
                      style={{ height: `${heightPct}%` }}
                      title={`${day.label}: ${formatINR(day.revenuePaise)} (${day.count} orders)`}
                    />
                  </div>
                  <div className={`${baseClass}__bar-label`}>{day.label}</div>
                </div>
              )
            })}
          </div>
        </div>

        <div className={`${baseClass}__panel`}>
          <div className={`${baseClass}__panel-header`}>
            <div>
              <h2 className={`${baseClass}__panel-title`}>Fulfillment Pipeline</h2>
              <p className={`${baseClass}__panel-sub`}>Order progress across stages</p>
            </div>
            <a href="/admin/collections/orders" className={`${baseClass}__panel-link`}>
              Manage →
            </a>
          </div>

          <div className={`${baseClass}__pipeline`}>
            {stageCounts.map((stage) => (
              <div key={stage.key} className={`${baseClass}__stage`}>
                <div className={`${baseClass}__stage-row`}>
                  <span className={`${baseClass}__stage-name`}>
                    <span
                      className={`${baseClass}__stage-dot`}
                      style={{ backgroundColor: stage.color }}
                    />
                    {stage.label}
                  </span>
                  <span className={`${baseClass}__stage-count`}>
                    {stage.count} ({stage.pct}%)
                  </span>
                </div>
                <div className={`${baseClass}__stage-track`}>
                  <div
                    className={`${baseClass}__stage-fill`}
                    style={{ width: `${stage.pct}%`, backgroundColor: stage.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Operations Row: Recent Orders + Action Center */}
      <div className={`${baseClass}__ops-grid`}>
        <div className={`${baseClass}__panel`}>
          <div className={`${baseClass}__panel-header`}>
            <div>
              <h2 className={`${baseClass}__panel-title`}>Recent Orders</h2>
              <p className={`${baseClass}__panel-sub`}>Latest customer & guest checkouts</p>
            </div>
            <a href="/admin/collections/orders" className={`${baseClass}__panel-link`}>
              View all →
            </a>
          </div>

          {recentOrders.length === 0 ? (
            <div className={`${baseClass}__empty`}>No orders placed yet.</div>
          ) : (
            <div className={`${baseClass}__table-wrap`}>
              <table className={`${baseClass}__table`}>
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th className="is-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => {
                    const email =
                      order.customerEmail ||
                      (typeof order.customer === 'object' ? order.customer?.email : '') ||
                      'Guest'
                    const statusText = String(order.fulfillmentStatus || order.status || 'confirmed')
                    return (
                      <tr key={order.id}>
                        <td>
                          <a
                            href={`/admin/collections/orders/${order.id}`}
                            className={`${baseClass}__row-link`}
                          >
                            #{order.id}
                          </a>
                        </td>
                        <td className={`${baseClass}__cell-truncate`}>{email}</td>
                        <td>
                          <span
                            className={`${baseClass}__status ${baseClass}__status--${statusText}`}
                          >
                            {statusText.replace('_', ' ')}
                          </span>
                        </td>
                        <td className={`${baseClass}__cell-muted`}>
                          {formatDateShort(order.createdAt)}
                        </td>
                        <td className="is-right is-tabular">
                          {formatINR(Number(order.amount) || 0)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className={`${baseClass}__panel`}>
          <div className={`${baseClass}__panel-header`}>
            <div>
              <h2 className={`${baseClass}__panel-title`}>Action Required</h2>
              <p className={`${baseClass}__panel-sub`}>Open B2B quotes & low stock alerts</p>
            </div>
            <a href="/admin/collections/quotes" className={`${baseClass}__panel-link`}>
              Quotes →
            </a>
          </div>

          <div className={`${baseClass}__alerts`}>
            <div className={`${baseClass}__alert-section`}>
              <div className={`${baseClass}__alert-heading`}>
                Pending B2B Inquiries ({openQuotes.length})
              </div>
              {openQuotes.length === 0 ? (
                <div className={`${baseClass}__empty-inline`}>All B2B quotes are handled.</div>
              ) : (
                openQuotes.slice(0, 3).map((q) => (
                  <a
                    key={q.id}
                    href={`/admin/collections/quotes/${q.id}`}
                    className={`${baseClass}__alert-item`}
                  >
                    <div>
                      <div className={`${baseClass}__alert-title`}>
                        {q.companyName || q.customerName || q.quoteNumber}
                      </div>
                      <div className={`${baseClass}__alert-meta`}>
                        {q.quoteNumber} · Qty {q.quantity || '—'}
                      </div>
                    </div>
                    <span className={`${baseClass}__status ${baseClass}__status--amber`}>
                      {String(q.status || 'new').replace('_', ' ')}
                    </span>
                  </a>
                ))
              )}
            </div>

            <div className={`${baseClass}__alert-section`}>
              <div className={`${baseClass}__alert-heading`}>
                Low Stock Products ({lowStockProducts.length})
              </div>
              {lowStockProducts.length === 0 ? (
                <div className={`${baseClass}__empty-inline`}>All products have healthy stock.</div>
              ) : (
                lowStockProducts.slice(0, 4).map((p) => (
                  <a
                    key={p.id}
                    href={`/admin/collections/products/${p.id}`}
                    className={`${baseClass}__alert-item`}
                  >
                    <div className={`${baseClass}__alert-title`}>{p.title}</div>
                    <span
                      className={`${baseClass}__status ${
                        p.inventory <= 2
                          ? `${baseClass}__status--danger`
                          : `${baseClass}__status--amber`
                      }`}
                    >
                      {p.inventory} left
                    </span>
                  </a>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Workspace Directory */}
      <div className={`${baseClass}__shortcuts`}>
        <span className={`${baseClass}__shortcuts-label`}>Quick Access</span>
        <div className={`${baseClass}__shortcuts-links`}>
          <a href="/admin/collections/orders">Orders</a>
          <a href="/admin/collections/quotes">B2B Quotes</a>
          <a href="/admin/collections/products">Products</a>
          <a href="/admin/collections/coupons">Coupons</a>
          <a href="/admin/collections/users">Customers</a>
          <a href="/admin/collections/pages">Pages</a>
          <a href="/admin/globals/website-settings">Store & GST Settings</a>
        </div>
      </div>
    </div>
  )
}
