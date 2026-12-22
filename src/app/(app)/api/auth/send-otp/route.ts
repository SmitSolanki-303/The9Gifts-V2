import { after, NextResponse, type NextRequest } from 'next/server'
import crypto from 'crypto'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { buildLoginOtpEmail, sendEmailSafe } from '@/lib/emails'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const rawEmail = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
    const purpose = body?.purpose === 'reset_password' ? 'reset_password' : 'login'

    if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid email address.' },
        { status: 400 },
      )
    }

    const payload = await getPayload({ config: configPromise })

    const [existingOtps, existingUser] = await Promise.all([
      payload.find({
        collection: 'otp-codes' as any,
        where: {
          and: [{ email: { equals: rawEmail } }, { purpose: { equals: purpose } }],
        },
        sort: '-createdAt',
        limit: 20,
        depth: 0,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'users',
        where: { email: { equals: rawEmail } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      }),
    ])

    // Rate-limit / cooldown: 45s between OTP requests per email + purpose
    const latestOtp = existingOtps.docs[0] as any
    if (latestOtp?.createdAt) {
      const elapsedMs = Date.now() - new Date(latestOtp.createdAt).getTime()
      if (elapsedMs < 45_000) {
        const waitSec = Math.ceil((45_000 - elapsedMs) / 1000)
        return NextResponse.json(
          {
            success: false,
            message: `Please wait ${waitSec}s before requesting another verification code.`,
          },
          { status: 429 },
        )
      }
    }

    const otp = String(crypto.randomInt(100000, 1000000))
    const codeHash = crypto.createHash('sha256').update(otp).digest('hex')
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString()

    // Create new OTP and clean up old ones in parallel
    await Promise.all([
      payload.create({
        collection: 'otp-codes' as any,
        data: {
          email: rawEmail,
          purpose,
          codeHash,
          expiresAt,
          attempts: 0,
        } as any,
        overrideAccess: true,
      }),
      ...existingOtps.docs.map((doc) =>
        payload.delete({
          collection: 'otp-codes' as any,
          id: doc.id,
          overrideAccess: true,
        }),
      ),
    ])

    const name = (existingUser.docs[0] as any)?.name || null
    const { subject, html } = buildLoginOtpEmail({ otp, name })

    // Send email after returning the response so the user doesn't wait on SMTP
    after(async () => {
      await sendEmailSafe(payload, { to: rawEmail, subject, html })
    })

    return NextResponse.json({
      success: true,
      message: 'A 6-digit login code has been sent to your email.',
    })
  } catch (error: any) {
    console.error('Error sending login OTP:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to send login code.' },
      { status: 500 },
    )
  }
}
