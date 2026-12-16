import React from 'react'
import type { UIFieldServerProps } from 'payload'

function formatINR(paise?: number | null): string {
  if (typeof paise !== 'number') return '—'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(paise / 100)
}

export const OrderItemsPreview: React.FC<UIFieldServerProps> = async ({ data, id, payload }) => {
  const orderId = id ?? data?.id
  if (!orderId) {
    return (
      <div
        style={{
          padding: '12px 14px',
          borderRadius: '6px',
          border: '1px solid var(--theme-border-color)',
          background: 'var(--theme-elevation-50)',
          fontSize: '12.5px',
          color: 'var(--theme-elevation-500)',
          marginBottom: '16px',
        }}
      >
        Product thumbnails and customization details will appear here once the order is saved.
      </div>
    )
  }

  let items: any[] = Array.isArray(data?.items) ? data.items : []
  try {
    const orderDoc = (await payload.findByID({
      collection: 'orders' as any,
      id: orderId,
      depth: 2,
      overrideAccess: true,
    })) as any
    if (Array.isArray(orderDoc?.items) && orderDoc.items.length > 0) {
      items = orderDoc.items
    }
  } catch {
    // fallback to data?.items
  }

  if (items.length === 0) {
    return null
  }

  return (
    <div
      style={{
        marginBottom: '20px',
        border: '1px solid var(--theme-border-color)',
        borderRadius: '8px',
        background: 'var(--theme-elevation-0)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid var(--theme-border-color)',
          background: 'var(--theme-elevation-50)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span
          style={{
            fontSize: '12px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: 'var(--theme-text)',
          }}
        >
          Production &amp; Item Summary ({items.length})
        </span>
        <span style={{ fontSize: '11.5px', color: 'var(--theme-elevation-500)' }}>
          Product Reference &amp; Customization
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {items.map((item, idx) => {
          const product = typeof item?.product === 'object' ? item.product : null
          const variant = typeof item?.variant === 'object' ? item.variant : null
          const productTitle = product?.title || `Product #${item?.product || 'Unknown'}`
          const productId = product?.id ?? (typeof item?.product !== 'object' ? item?.product : null)

          const rawImg = product?.gallery?.[0]?.image ?? product?.meta?.image
          const imgUrl =
            rawImg && typeof rawImg === 'object' ? rawImg.thumbnailURL || rawImg.url || null : null
          const imgAlt =
            rawImg && typeof rawImg === 'object' && rawImg.alt ? String(rawImg.alt) : productTitle

          const unitPrice =
            typeof variant?.priceInINR === 'number'
              ? variant.priceInINR
              : typeof product?.priceInINR === 'number'
                ? product.priceInINR
                : null

          const custom = item?.customizationData || null
          const customFields =
            custom?.fields && typeof custom.fields === 'object'
              ? Object.entries(custom.fields as Record<string, string>).filter(([, v]) => Boolean(v))
              : []
          const uploadedFiles =
            custom?.uploadedFiles && typeof custom.uploadedFiles === 'object'
              ? Object.entries(
                  custom.uploadedFiles as Record<string, { url?: string; filename?: string }>,
                ).filter(([, v]) => Boolean(v?.url))
              : []

          const variantLabel = Array.isArray(variant?.options)
            ? variant.options
                .map((opt: any) => (typeof opt === 'object' ? opt?.label || opt?.value : opt))
                .filter(Boolean)
                .join(' / ')
            : ''

          return (
            <div
              key={item?.id || idx}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '14px',
                padding: '14px 16px',
                borderBottom:
                  idx < items.length - 1 ? '1px solid var(--theme-elevation-100)' : 'none',
              }}
            >
              {/* Thumbnail */}
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '6px',
                  overflow: 'hidden',
                  border: '1px solid var(--theme-border-color)',
                  background: 'var(--theme-elevation-50)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {imgUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imgUrl}
                    alt={imgAlt}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                ) : (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ color: 'var(--theme-elevation-500)', opacity: 0.7 }}
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                )}
              </div>

              {/* Details */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    {productId ? (
                      <a
                        href={`/admin/collections/products/${productId}`}
                        style={{
                          fontSize: '13.5px',
                          fontWeight: 600,
                          color: 'var(--theme-text)',
                          textDecoration: 'underline',
                          textUnderlineOffset: '3px',
                        }}
                      >
                        {productTitle}
                      </a>
                    ) : (
                      <span style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--theme-text)' }}>
                        {productTitle}
                      </span>
                    )}
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        padding: '2px 8px',
                        borderRadius: '999px',
                        background: 'var(--theme-elevation-100)',
                        color: 'var(--theme-text)',
                      }}
                    >
                      Qty: {item?.quantity || 1}
                    </span>
                  </div>

                  {unitPrice !== null && (
                    <span
                      style={{
                        fontSize: '13px',
                        fontWeight: 600,
                        fontVariantNumeric: 'tabular-nums',
                        color: 'var(--theme-text)',
                      }}
                    >
                      {formatINR(unitPrice * (item?.quantity || 1))}
                    </span>
                  )}
                </div>

                {variantLabel && (
                  <div style={{ fontSize: '12px', color: 'var(--theme-elevation-500)', marginTop: '2px' }}>
                    Variant: {variantLabel}
                  </div>
                )}

                {/* Customization Details */}
                {(customFields.length > 0 || custom?.giftWrap || uploadedFiles.length > 0) && (
                  <div
                    style={{
                      marginTop: '8px',
                      padding: '8px 10px',
                      borderRadius: '6px',
                      background: 'var(--theme-elevation-50)',
                      border: '1px solid var(--theme-elevation-100)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                      fontSize: '12px',
                    }}
                  >
                    {custom?.giftWrap && (
                      <div style={{ color: 'var(--theme-text)' }}>
                        <strong>Gift Wrap:</strong> Yes (Luxury Gift Wrap)
                      </div>
                    )}
                    {customFields.map(([label, val]) => (
                      <div key={label} style={{ color: 'var(--theme-text)' }}>
                        <strong>{label}:</strong> {val}
                      </div>
                    ))}
                    {uploadedFiles.map(([label, file]) => (
                      <div
                        key={label}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}
                      >
                        <strong>{label}:</strong>
                        <a
                          href={file.url}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: 'var(--theme-text)', textDecoration: 'underline' }}
                        >
                          {file.filename || 'View Uploaded Artwork ↗'}
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default OrderItemsPreview
