import { NextResponse, type NextRequest } from 'next/server'

export const dynamic = 'force-dynamic'

type Args = {
  params: Promise<{
    pincode: string
  }>
}

export async function GET(req: NextRequest, { params }: Args) {
  try {
    const { pincode } = await params
    const cleanPincode = (pincode || '').trim()

    // Validate 6-digit Indian PIN code format
    if (!/^\d{6}$/.test(cleanPincode)) {
      return NextResponse.json(
        { success: false, message: 'Invalid PIN code. Must be 6 digits.' },
        { status: 400 },
      )
    }

    // Fetch from India Post API with timeout
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 4000)

    try {
      const response = await fetch(`https://api.postalpincode.in/pincode/${cleanPincode}`, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'The9Gifts-ECommerce/1.0',
        },
        next: { revalidate: 86400 }, // Cache for 24 hours
      })
      clearTimeout(timeoutId)

      if (!response.ok) {
        throw new Error('Postal service unavailable')
      }

      const data = await response.json()
      if (Array.isArray(data) && data[0]?.Status === 'Success' && data[0]?.PostOffice?.length > 0) {
        const postOffice = data[0].PostOffice[0]
        const city = postOffice.District || postOffice.Block || postOffice.Name
        const state = postOffice.State
        const district = postOffice.District || city

        return NextResponse.json({
          success: true,
          pincode: cleanPincode,
          city,
          district,
          state,
          country: 'India',
        })
      }
    } catch (apiErr) {
      clearTimeout(timeoutId)
      // Fallback: If external API fails or is slow, return graceful error
    }

    return NextResponse.json(
      { success: false, message: 'Could not resolve city/state for this PIN code.' },
      { status: 404 },
    )
  } catch (error: any) {
    console.error('Error fetching pincode info:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error while resolving PIN code.' },
      { status: 500 },
    )
  }
}
