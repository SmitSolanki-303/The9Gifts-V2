import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { checkRole } from '@/access/utilities'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const payload = await getPayload({ config: configPromise })
    const { user } = await payload.auth({ headers: req.headers })

    if (!user || !checkRole(['admin'], user)) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 403 })
    }

    const [notifRes, outOfStockRes, lowStockRes, openQuotesRes] = await Promise.all([
      payload.find({
        collection: 'notifications' as any,
        limit: 50,
        sort: '-createdAt',
        depth: 0,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'products' as any,
        where: { inventory: { less_than_equal: 0 } },
        limit: 10,
        sort: '-updatedAt',
        depth: 0,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'products' as any,
        where: {
          and: [{ inventory: { greater_than: 0 } }, { inventory: { less_than_equal: 10 } }],
        },
        limit: 10,
        sort: 'inventory',
        depth: 0,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'quotes' as any,
        where: {
          or: [{ status: { equals: 'new' } }, { status: { equals: 'under_review' } }],
        },
        limit: 5,
        sort: '-createdAt',
        depth: 0,
        overrideAccess: true,
      }),
    ])

    const persisted = (notifRes.docs || []).map((doc: any) => ({
      id: `n-${doc.id}`,
      docId: doc.id,
      type: doc.type || 'system',
      title: doc.title,
      message: doc.message || '',
      href: doc.href || '/admin',
      isRead: Boolean(doc.isRead),
      createdAt: doc.createdAt,
      persisted: true,
    }))

    const seenHrefs = new Set(persisted.map((n) => n.href))
    const liveAlerts: any[] = []

    for (const p of outOfStockRes.docs || []) {
      const href = `/admin/collections/products/${p.id}`
      if (!seenHrefs.has(href)) {
        liveAlerts.push({
          id: `oos-${p.id}`,
          type: 'out_of_stock',
          title: `Out of Stock: ${p.title}`,
          message: 'Inventory is 0. Restock to make available on storefront.',
          href,
          isRead: false,
          createdAt: p.updatedAt || p.createdAt,
          persisted: false,
        })
      }
    }

    for (const p of lowStockRes.docs || []) {
      const href = `/admin/collections/products/${p.id}`
      if (!seenHrefs.has(href)) {
        liveAlerts.push({
          id: `low-${p.id}`,
          type: 'low_stock',
          title: `Low Stock (${p.inventory} left): ${p.title}`,
          message: 'Running low on inventory.',
          href,
          isRead: false,
          createdAt: p.updatedAt || p.createdAt,
          persisted: false,
        })
      }
    }

    for (const q of openQuotesRes.docs || []) {
      const href = `/admin/collections/quotes/${q.id}`
      if (!seenHrefs.has(href)) {
        liveAlerts.push({
          id: `quote-${q.id}`,
          type: 'new_quote',
          title: `Pending B2B Quote: ${q.companyName || q.customerName || q.quoteNumber}`,
          message: `Qty: ${q.quantity || '—'} · Awaiting review`,
          href,
          isRead: false,
          createdAt: q.createdAt,
          persisted: false,
        })
      }
    }

    const items = [...persisted, ...liveAlerts]
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .slice(0, 50)

    const unreadCount = items.filter((i) => !i.isRead).length

    return NextResponse.json({ items, unreadCount })
  } catch (err: any) {
    console.error('[GET /api/admin/notifications] Error:', err)
    return NextResponse.json({ items: [], unreadCount: 0 }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const payload = await getPayload({ config: configPromise })
    const { user } = await payload.auth({ headers: req.headers })

    if (!user || !checkRole(['admin'], user)) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 403 })
    }

    const body = await req.json().catch(() => ({}))
    const { docId, markAll } = body

    if (markAll) {
      const unread = await payload.find({
        collection: 'notifications' as any,
        where: { isRead: { equals: false } },
        limit: 100,
        depth: 0,
        overrideAccess: true,
      })
      await Promise.all(
        (unread.docs || []).map((doc: any) =>
          payload.update({
            collection: 'notifications' as any,
            id: doc.id,
            data: { isRead: true } as any,
            overrideAccess: true,
          }),
        ),
      )
    } else if (docId) {
      await payload.update({
        collection: 'notifications' as any,
        id: docId,
        data: { isRead: true } as any,
        overrideAccess: true,
      })
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('[PATCH /api/admin/notifications] Error:', err)
    return NextResponse.json({ success: false }, { status: 500 })
  }
}
