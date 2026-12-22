import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { checkRateLimit, getClientIp } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB
const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/pdf',
])

function matchesMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 12) return false
  if (mimeType === 'image/png') {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47
  }
  if (mimeType === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff
  }
  if (mimeType === 'image/webp') {
    return (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    )
  }
  if (mimeType === 'application/pdf') {
    return buf.subarray(0, 5).toString('ascii') === '%PDF-'
  }
  return false
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req)
    const limit = checkRateLimit(`upload:${ip}`, 15, 10 * 60 * 1000)
    if (!limit.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: `Too many uploads. Please wait ${limit.retryAfterSec}s before trying again.`,
        },
        { status: 429 },
      )
    }

    const formData = await req.formData()
    const file = formData.get('file')

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: 'No file provided.' },
        { status: 400 },
      )
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, message: 'File size must be under 5 MB.' },
        { status: 400 },
      )
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Unsupported file format. Allowed: PNG, JPG, WEBP, PDF.',
        },
        { status: 400 },
      )
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    if (!matchesMagicBytes(buffer, file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: 'File content does not match the declared format.',
        },
        { status: 400 },
      )
    }

    const payload = await getPayload({ config: configPromise })

    const createdMedia = await payload.create({
      collection: 'media',
      data: {
        alt: `Customer customization upload: ${file.name}`,
      },
      file: {
        data: buffer,
        mimetype: file.type,
        name: file.name,
        size: file.size,
      },
    })

    return NextResponse.json({
      success: true,
      mediaId: createdMedia.id,
      url: createdMedia.url || '',
      filename: createdMedia.filename || file.name,
    })
  } catch (error: any) {
    console.error('Error uploading customization file:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to upload file.' },
      { status: 500 },
    )
  }
}
