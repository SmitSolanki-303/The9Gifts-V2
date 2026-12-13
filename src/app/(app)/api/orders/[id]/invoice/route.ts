import { NextResponse, type NextRequest } from 'next/server'
import crypto from 'crypto'
import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { checkRole } from '@/access/utilities'
import { generateOrderInvoicePDF } from '@/lib/invoice-pdf'
import { getWebsiteSettings } from '@/lib/website-settings'

export const dynamic = 'force-dynamic'

type RouteProps = {
  params: Promise<{ id: string }>
}

export async function GET(req: NextRequest, { params }: RouteProps) {
  try {
    const { id } = await params
    const email = req.nextUrl.searchParams.get('email') || ''
    const accessToken = req.nextUrl.searchParams.get('accessToken') || ''

    const headers = await getHeaders()
    const payload = await getPayload({ config: configPromise })
    const { user } = await payload.auth({ headers })

    let order: any = null
    try {
      order = (await payload.findByID({
        collection: 'orders',
        id,
        depth: 2,
        overrideAccess: true,
      })) as any
    } catch {
      order = null
    }

    if (!order) {
      return NextResponse.json({ message: 'Order not found' }, { status: 404 })
    }

    const orderCustomerId =
      order.customer && typeof order.customer === 'object' ? order.customer.id : order.customer
    const isAdmin = Boolean(user && checkRole(['admin'], user))
    const isOwner = Boolean(user && orderCustomerId && orderCustomerId === user.id)
    const tokenMatch = (() => {
      if (!accessToken || !order.accessToken) return false
      const a = Buffer.from(String(order.accessToken), 'utf8')
      const b = Buffer.from(String(accessToken), 'utf8')
      return a.length === b.length && crypto.timingSafeEqual(a, b)
    })()
    const isGuestAuthorized = Boolean(
      email &&
        accessToken &&
        order.customerEmail &&
        order.accessToken &&
        order.customerEmail.toLowerCase() === email.trim().toLowerCase() &&
        tokenMatch,
    )

    if (!isAdmin && !isOwner && !isGuestAuthorized) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 403 })
    }

    const settings = await getWebsiteSettings(payload)
    const pdfBytes = generateOrderInvoicePDF(order, settings)
    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="The9Gifts-Invoice-${order.id}.pdf"`,
        'Cache-Control': 'no-store',
      },
    })
  } catch (error: any) {
    console.error('Error generating order invoice PDF:', error)
    return NextResponse.json(
      { message: error.message || 'Failed to generate invoice' },
      { status: 500 },
    )
  }
}
