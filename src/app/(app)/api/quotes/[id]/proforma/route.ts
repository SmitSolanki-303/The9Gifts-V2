import { NextResponse, type NextRequest } from 'next/server'
import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { checkRole } from '@/access/utilities'
import { generateQuoteProformaPDF } from '@/lib/invoice-pdf'

export const dynamic = 'force-dynamic'

type RouteProps = {
  params: Promise<{ id: string }>
}

export async function GET(_req: NextRequest, { params }: RouteProps) {
  try {
    const { id } = await params
    const headers = await getHeaders()
    const payload = await getPayload({ config: configPromise })
    const { user } = await payload.auth({ headers })

    if (!user || !checkRole(['admin'], user)) {
      return NextResponse.json({ message: 'Admin access required' }, { status: 403 })
    }

    const quote = (await payload.findByID({
      collection: 'quotes',
      id,
      depth: 1,
      overrideAccess: true,
    })) as any

    if (!quote) {
      return NextResponse.json({ message: 'Quote not found' }, { status: 404 })
    }

    const pdfBytes = generateQuoteProformaPDF(quote)
    const fileLabel = quote.quoteNumber || quote.id
    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="The9Gifts-Proforma-${fileLabel}.pdf"`,
        'Cache-Control': 'no-store',
      },
    })
  } catch (error: any) {
    console.error('Error generating quote proforma PDF:', error)
    return NextResponse.json(
      { message: error.message || 'Failed to generate proforma invoice' },
      { status: 500 },
    )
  }
}
