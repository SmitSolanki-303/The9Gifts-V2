import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { checkRateLimit, getClientIp } from '@/lib/rate-limit'
import { buildNewsletterWelcomeEmail, sendEmailSafe } from '@/lib/emails'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req)
    const limit = checkRateLimit(`newsletter:${ip}`, 5, 10 * 60 * 1000)
    if (!limit.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: `Too many requests. Please wait ${limit.retryAfterSec}s before trying again.`,
        },
        { status: 429 },
      )
    }

    const body = await req.json()
    const rawEmail = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''

    if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid email address.' },
        { status: 400 },
      )
    }

    const payload = await getPayload({ config: configPromise })

    const existing = await payload.find({
      collection: 'subscribers' as any,
      where: { email: { equals: rawEmail } },
      limit: 1,
    })

    if (existing.docs.length > 0) {
      const sub = existing.docs[0] as any
      if (sub.status === 'subscribed') {
        return NextResponse.json({
          success: true,
          message: 'You are already subscribed to The9Gifts updates.',
        })
      }
      await payload.update({
        collection: 'subscribers' as any,
        id: sub.id,
        data: { status: 'subscribed' } as any,
      })
    } else {
      await payload.create({
        collection: 'subscribers' as any,
        data: {
          email: rawEmail,
          status: 'subscribed',
          source: 'footer',
        } as any,
      })
    }

    const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
    const { subject, html } = buildNewsletterWelcomeEmail({ shopUrl: `${baseUrl}/shop` })
    void sendEmailSafe(payload, { to: rawEmail, subject, html })

    return NextResponse.json({
      success: true,
      message: 'Subscribed! Check your inbox for your WELCOME10 offer.',
    })
  } catch (error: any) {
    console.error('Newsletter subscribe error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Subscription failed.' },
      { status: 500 },
    )
  }
}
