import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

async function handleKeepAlive(req: NextRequest) {
  const startTime = Date.now()

  // 1. Authentication Check
  const expectedSecret = process.env.CRON_SECRET
  if (expectedSecret) {
    const authHeader = req.headers.get('authorization')
    const customHeader = req.headers.get('x-cron-secret')
    const secretQuery = req.nextUrl.searchParams.get('secret')

    const isAuthorized =
      authHeader === `Bearer ${expectedSecret}` ||
      customHeader === expectedSecret ||
      secretQuery === expectedSecret

    if (!isAuthorized) {
      return NextResponse.json(
        {
          success: false,
          error: 'Unauthorized. Missing or invalid cron secret.',
        },
        { status: 401 },
      )
    }
  }

  // 2. Determine Trigger Source and Client Details
  const userAgent = req.headers.get('user-agent') || 'Unknown'
  const isVercelCron = req.headers.get('x-vercel-cron') === '1'
  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'unknown'

  let source = req.nextUrl.searchParams.get('source') || 'api'
  if (isVercelCron) {
    source = 'vercel-cron'
  } else if (
    userAgent.toLowerCase().includes('github') ||
    userAgent.toLowerCase().includes('actions')
  ) {
    source = 'github-actions'
  } else if (userAgent.toLowerCase().includes('curl')) {
    source = 'curl'
  }

  let payload: any = null

  try {
    // 3. Initialize Payload CMS Instance
    payload = await getPayload({ config })

    // 4. Perform Active Database Read Query (Keeps Connection Warm)
    const [pagesCount, usersCount] = await Promise.all([
      payload.count({
        collection: 'pages',
        overrideAccess: true,
      }),
      payload.count({
        collection: 'users',
        overrideAccess: true,
      }),
    ])

    const durationMs = Date.now() - startTime

    // 5. Perform Active Database Write Query (Records Log in Supabase)
    const logDoc = await payload.create({
      collection: 'cron-logs',
      overrideAccess: true,
      data: {
        executedAt: new Date().toISOString(),
        status: 'success',
        source,
        message: `Supabase keep-alive ping successful. Active DB connection verified (${pagesCount.totalDocs} pages, ${usersCount.totalDocs} users).`,
        durationMs,
        ip: clientIp,
        metadata: {
          userAgent,
          isVercelCron,
          authProtected: Boolean(expectedSecret),
          pagesCount: pagesCount.totalDocs,
          usersCount: usersCount.totalDocs,
          executedAt: new Date().toISOString(),
        },
      },
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Supabase keep-alive executed successfully. Database log created.',
        data: {
          logId: logDoc.id,
          executedAt: logDoc.executedAt,
          durationMs,
          source,
          status: 'success',
        },
      },
      { status: 200 },
    )
  } catch (error: any) {
    const durationMs = Date.now() - startTime
    console.error('Supabase keep-alive cron job error:', error)

    // Attempt to log failure into database if payload is initialized
    if (payload) {
      try {
        await payload.create({
          collection: 'cron-logs',
          overrideAccess: true,
          data: {
            executedAt: new Date().toISOString(),
            status: 'failed',
            source,
            message: `Keep-alive failed: ${error?.message || 'Unknown database error'}`,
            durationMs,
            ip: clientIp,
            metadata: {
              error: error?.message,
              stack: error?.stack,
              userAgent,
            },
          },
        })
      } catch (logErr) {
        console.error('Failed to write failure log to database:', logErr)
      }
    }

    return NextResponse.json(
      {
        success: false,
        error: error?.message || 'Failed to execute keep-alive cron job',
        durationMs,
      },
      { status: 500 },
    )
  }
}

export async function GET(req: NextRequest) {
  return handleKeepAlive(req)
}

export async function POST(req: NextRequest) {
  return handleKeepAlive(req)
}
