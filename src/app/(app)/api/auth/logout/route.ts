import { NextResponse } from 'next/server'
import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

export const dynamic = 'force-dynamic'

export async function POST() {
  let cookieName = 'payload-token'

  try {
    const payload = await getPayload({ config: configPromise })
    cookieName = `${payload.config.cookiePrefix || 'payload'}-token`
    const headers = await getHeaders()
    const { user } = await payload.auth({ headers })

    if (user?.id) {
      // Revoke only the current session if present, preserving other devices
      const currentSid = (user as any)._sid as string | undefined
      const existingSessions = Array.isArray((user as any).sessions) ? (user as any).sessions : null
      if (currentSid && existingSessions) {
        const remainingSessions = existingSessions.filter((s: any) => s?.id !== currentSid)
        await payload.update({
          collection: 'users',
          id: user.id,
          data: { sessions: remainingSessions } as any,
          overrideAccess: true,
        }).catch(() => undefined)
      }
    }
  } catch {
    // Even if auth check fails or user is already logged out, always clear cookie
  }

  const res = NextResponse.json({ success: true })
  res.cookies.set(cookieName, '', {
    httpOnly: true,
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 0,
    expires: new Date(0),
  })
  return res
}
