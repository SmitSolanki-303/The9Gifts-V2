import React from 'react'
import type { DefaultServerCellComponentProps } from 'payload'

export const ProductThumbnailCell: React.FC<DefaultServerCellComponentProps> = async ({
  cellData,
  payload,
  rowData,
}) => {
  let imageUrl: string | null = null
  let imageAlt = rowData?.title ? String(rowData.title) : 'Product'

  const gallery = Array.isArray(cellData)
    ? cellData
    : Array.isArray(rowData?.gallery)
      ? rowData.gallery
      : []

  const rawImage = gallery?.[0]?.image ?? rowData?.meta?.image

  if (rawImage && typeof rawImage === 'object') {
    imageUrl = rawImage.thumbnailURL || rawImage.url || null
    if (rawImage.alt) imageAlt = String(rawImage.alt)
  } else if (rawImage && (typeof rawImage === 'string' || typeof rawImage === 'number')) {
    try {
      const mediaDoc = (await payload.findByID({
        collection: 'media',
        id: rawImage,
        depth: 0,
        overrideAccess: true,
      })) as any
      imageUrl = mediaDoc?.thumbnailURL || mediaDoc?.url || null
      if (mediaDoc?.alt) imageAlt = String(mediaDoc.alt)
    } catch {
      imageUrl = null
    }
  }

  const box = (
    <div
      style={{
        width: '44px',
        height: '44px',
        borderRadius: '6px',
        overflow: 'hidden',
        border: '1px solid var(--theme-border-color)',
        backgroundColor: 'var(--theme-elevation-50)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt={imageAlt}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      ) : (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-label="No product image"
          style={{ color: 'var(--theme-elevation-500)', opacity: 0.7 }}
        >
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      )}
    </div>
  )

  if (rowData?.id) {
    return (
      <a
        href={`/admin/collections/products/${rowData.id}`}
        style={{ display: 'inline-flex', textDecoration: 'none' }}
        aria-label={`Edit ${imageAlt}`}
      >
        {box}
      </a>
    )
  }

  return box
}

export default ProductThumbnailCell
