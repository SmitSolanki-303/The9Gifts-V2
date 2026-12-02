import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

export const dynamic = 'force-dynamic'

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB
const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
  'application/pdf',
])

export async function POST(req: NextRequest) {
  try {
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
          message: 'Unsupported file format. Allowed: PNG, JPG, WEBP, SVG, PDF.',
        },
        { status: 400 },
      )
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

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
