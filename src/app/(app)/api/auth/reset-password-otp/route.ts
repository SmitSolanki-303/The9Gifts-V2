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
    const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : ''

    if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid email address.' },
        { status: 400 },
      )
    }

    if (!/^[0-9]{6}$/.test(rawOtp)) {
      return NextResponse.json(
        { success: false, message: 'Please enter the 6-digit verification code.' },
        { status: 400 },
      )
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { success: false, message: 'Password must be at least 6 characters.' },
        { status: 400 },
      )
    }

    const payload = await getPayload({ config: configPromise })

    const [{ user: sessionUser }, otpResult, existingUsers] = await Promise.all([
      payload.auth({ headers: req.headers }).catch(() => ({ user: null })),
      payload.find({
        collection: 'otp-codes' as any,
        where: {
          and: [{ email: { equals: rawEmail } }, { purpose: { equals: 'reset_password' } }],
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
        { success: false, message: 'No active verification code found. Please request a new code.' },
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
        { success: false, message: 'This verification code has expired. Please request a new one.' },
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
        { success: false, message: 'Invalid verification code. Please check and try again.' },
        { status: 400 },
      )
    }

    // Consume OTP synchronously to prevent concurrent double-use
    await payload.delete({
      collection: 'otp-codes' as any,
      id: otpDoc.id,
      overrideAccess: true,
    })

    const targetUser = existingUsers.docs[0] as any
    if (!targetUser) {
      return NextResponse.json(
        { success: false, message: 'Unable to reset password for this email address.' },
        { status: 400 },
      )
    }

    // Update password (Users beforeChange hook clears old sessions)
    await payload.update({
      collection: 'users',
      id: targetUser.id,
      data: { password: newPassword } as any,
      overrideAccess: true,
    })

    // Clean up used OTP in background
    after(async () => {
      await payload
        .delete({
          collection: 'otp-codes' as any,
          id: otpDoc.id,
          overrideAccess: true,
        })
        .catch(() => undefined)
    })

    const response = NextResponse.json({
      success: true,
      message: 'Password updated successfully.',
    })

    // If user was already logged in on /account, keep their current session active
    if (sessionUser?.email && sessionUser.email.toLowerCase() === rawEmail) {
      const sid = crypto.randomUUID()
      const now = new Date()
      const expires = new Date(now.getTime() + TOKEN_EXPIRATION_SECONDS * 1000)

      await payload.update({
        collection: 'users',
        id: targetUser.id,
        data: {
          sessions: [
            {
              id: sid,
              createdAt: now.toISOString(),
              expiresAt: expires.toISOString(),
            },
          ],
        } as any,
        overrideAccess: true,
      })

      const token = jwt.sign(
        {
          id: targetUser.id,
          collection: 'users',
          email: targetUser.email,
          sid,
        },
        payload.secret,
        { expiresIn: TOKEN_EXPIRATION_SECONDS },
      )

      response.cookies.set('payload-token', token, {
        httpOnly: true,
        path: '/',
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: TOKEN_EXPIRATION_SECONDS,
      })
    }

    return response
  } catch (error: any) {
    console.error('Error resetting password via OTP:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update password.' },
      { status: 500 },
    )
  }
}
