import { NextResponse, type NextRequest } from 'next/server'
import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { checkRole } from '@/access/utilities'
import { buildPromotionalCampaignEmail, sendEmailSafe } from '@/lib/emails'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const headers = await getHeaders()
    const payload = await getPayload({ config: configPromise })
    const { user } = await payload.auth({ headers })

    if (!user || !checkRole(['admin'], user)) {
      return NextResponse.json({ success: false, message: 'Admin access required.' }, { status: 403 })
    }

    const body = await req.json()
    const { subject, headline, message, ctaLabel, ctaUrl } = body

    if (!subject || !headline || !message) {
      return NextResponse.json(
        { success: false, message: 'Subject, headline, and message are required.' },
        { status: 400 },
      )
    }

    const subscribersRes = await payload.find({
      collection: 'subscribers' as any,
      where: { status: { equals: 'subscribed' } },
      limit: 1000,
    })

    const recipients = (subscribersRes.docs || [])
      .map((s: any) => s.email)
      .filter(Boolean) as string[]

    const emailContent = buildPromotionalCampaignEmail({
      subject,
      headline,
      message,
      ctaLabel,
      ctaUrl,
    })

    for (const to of recipients) {
      await sendEmailSafe(payload, { to, ...emailContent })
    }

    return NextResponse.json({
      success: true,
      sentCount: recipients.length,
      message: `Campaign sent to ${recipients.length} subscriber(s).`,
    })
  } catch (error: any) {
    console.error('Newsletter campaign send error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to send campaign.' },
      { status: 500 },
    )
  }
}
