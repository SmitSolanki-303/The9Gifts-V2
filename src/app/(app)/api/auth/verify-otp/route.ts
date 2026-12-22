import { after, NextResponse, type NextRequest } from 'next/server'
import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

export const dynamic = 'force-dynamic'

const TOKEN_EXPIRATION_SECONDS = 1209600 // 14 days

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const rawEmail = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
    const rawOtp = typeof body?.otp === 'string' ? body.otp.replace(/\s+/g, '') : ''

    if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid email address.' },
        { status: 400 },
      )
    }

    if (!/^[0-9]{6}$/.test(rawOtp)) {
      return NextResponse.json(
        { success: false, message: 'Please enter the 6-digit code sent to your email.' },
        { status: 400 },
      )
    }

    const payload = await getPayload({ config: configPromise })

    // Fetch OTP (scoped to login purpose) and existing user in parallel
    const [otpResult, existingUsers] = await Promise.all([
      payload.find({
        collection: 'otp-codes' as any,
        where: {
          and: [{ email: { equals: rawEmail } }, { purpose: { equals: 'login' } }],
        },
        sort: '-createdAt',
        limit: 1,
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

    const otpDoc = otpResult.docs[0] as any
    if (!otpDoc) {
      return NextResponse.json(
        { success: false, message: 'No active login code found. Please request a new code.' },
        { status: 400 },
      )
    }

    if ((otpDoc.attempts || 0) >= 5) {
      return NextResponse.json(
        { success: false, message: 'Too many incorrect attempts. Please request a new code.' },
        { status: 429 },
      )
    }

    if (!otpDoc.expiresAt || new Date(otpDoc.expiresAt).getTime() < Date.now()) {
      return NextResponse.json(
        { success: false, message: 'This login code has expired. Please request a new one.' },
        { status: 400 },
      )
    }

    const submittedHash = crypto.createHash('sha256').update(rawOtp).digest('hex')
    const expectedBuf = Buffer.from(String(otpDoc.codeHash), 'hex')
    const submittedBuf = Buffer.from(submittedHash, 'hex')

    const isMatch =
      expectedBuf.length === submittedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, submittedBuf)

    if (!isMatch) {
      await payload.update({
        collection: 'otp-codes' as any,
        id: otpDoc.id,
        data: { attempts: (otpDoc.attempts || 0) + 1 } as any,
        overrideAccess: true,
      })
      return NextResponse.json(
        { success: false, message: 'Invalid login code. Please check and try again.' },
        { status: 400 },
      )
    }

    // Consume OTP synchronously to prevent concurrent double-use
    await payload.delete({
      collection: 'otp-codes' as any,
      id: otpDoc.id,
      overrideAccess: true,
    })

    let user = existingUsers.docs[0] as any

    if (!user) {
      const guestOrders = await payload.find({
        collection: 'orders',
        where: { customerEmail: { equals: rawEmail } },
        sort: '-createdAt',
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
      const shippingAddr = (guestOrders.docs[0] as any)?.shippingAddress
      const derivedName =
        [shippingAddr?.firstName, shippingAddr?.lastName].filter(Boolean).join(' ').trim() ||
        rawEmail.split('@')[0]

      const randomPassword = crypto.randomBytes(24).toString('hex')
      user = await payload.create({
        collection: 'users',
        data: {
          email: rawEmail,
          name: derivedName,
          password: randomPassword,
          roles: ['customer'],
        } as any,
        overrideAccess: true,
      })
    }

    // Create Payload session + JWT cookie immediately
    const sid = crypto.randomUUID()
    const now = new Date()
    const expires = new Date(now.getTime() + TOKEN_EXPIRATION_SECONDS * 1000)
    const existingSessions = Array.isArray(user.sessions) ? user.sessions : []
    const validSessions = existingSessions
      .filter((s: any) => s?.expiresAt && new Date(s.expiresAt).getTime() > now.getTime())
      .slice(-9)

    // Link any past guest orders & bulk inquiries in parallel with saving session
    const [, unlinkedOrders, unlinkedQuotes] = await Promise.all([
      payload.update({
        collection: 'users',
        id: user.id,
        data: {
          sessions: [
            ...validSessions,
            {
              id: sid,
              createdAt: now.toISOString(),
              expiresAt: expires.toISOString(),
            },
          ],
        } as any,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'orders',
        where: {
          and: [{ customerEmail: { equals: rawEmail } }, { customer: { exists: false } }],
        },
        limit: 100,
        depth: 0,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'quotes' as any,
        where: {
          and: [{ email: { equals: rawEmail } }, { customer: { exists: false } }],
        },
        limit: 100,
        depth: 0,
        overrideAccess: true,
      }),
    ])

    // Link found guest orders/quotes in parallel before responding so /orders shows them immediately
    await Promise.all([
      ...unlinkedOrders.docs.map((ord) =>
        payload
          .update({
            collection: 'orders',
            id: ord.id,
            data: { customer: user.id } as any,
            overrideAccess: true,
          })
          .catch(() => undefined),
      ),
      ...unlinkedQuotes.docs.map((qt) =>
        payload
          .update({
            collection: 'quotes' as any,
            id: qt.id,
            data: { customer: user.id } as any,
            overrideAccess: true,
          })
          .catch(() => undefined),
      ),
    ])

    // Clean up used OTP in background after response
    after(async () => {
      await payload
        .delete({
          collection: 'otp-codes' as any,
          id: otpDoc.id,
          overrideAccess: true,
        })
        .catch(() => undefined)
    })

    const token = jwt.sign(
      {
        id: user.id,
        collection: 'users',
        email: user.email,
        sid,
      },
      payload.secret,
      { expiresIn: TOKEN_EXPIRATION_SECONDS },
    )

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        roles: user.roles,
      },
    })

    response.cookies.set('payload-token', token, {
      httpOnly: true,
      path: '/',
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: TOKEN_EXPIRATION_SECONDS,
    })

    return response
  } catch (error: any) {
    console.error('Error verifying login OTP:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to verify login code.' },
      { status: 500 },
    )
  }
}
