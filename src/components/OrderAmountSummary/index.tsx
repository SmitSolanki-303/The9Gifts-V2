import React from 'react'
import type { UIFieldServerProps } from 'payload'

function formatINR(paise?: number | null): string {
  if (typeof paise !== 'number') return '₹0.00'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(paise / 100)
}

export const OrderAmountSummary: React.FC<UIFieldServerProps> = async ({ data, id, payload }) => {
  const orderId = id ?? data?.id
  let order: any = data || {}

  if (orderId) {
    try {
      const fetched = await payload.findByID({
        collection: 'orders' as any,
        id: orderId,
        depth: 0,
        overrideAccess: true,
      })
      if (fetched) order = fetched
    } catch {
      // fallback to form data
    }
  }

  const rows = [
    { label: 'Subtotal', value: formatINR(order.subtotalAmount), show: typeof order.subtotalAmount === 'number' },
    {
      label: order.couponCode ? `Discount (${order.couponCode})` : 'Discount',
      value: `-${formatINR(order.discountAmount)}`,
      show: typeof order.discountAmount === 'number' && order.discountAmount > 0,
    },
    {
      label: 'Gift Wrap',
      value: formatINR(order.giftWrapAmount),
      show: typeof order.giftWrapAmount === 'number' && order.giftWrapAmount > 0,
    },
    {
      label: 'Shipping',
      value: order.shippingAmount === 0 ? 'FREE' : formatINR(order.shippingAmount),
      show: typeof order.shippingAmount === 'number',
    },
    {
      label: 'GST (18%)',
      value: formatINR(order.gstAmount),
      show: typeof order.gstAmount === 'number',
    },
  ].filter((r) => r.show)

  return (
    <div
      style={{
        marginTop: '8px',
        marginBottom: '16px',
        border: '1px solid var(--theme-border-color)',
        borderRadius: '8px',
        background: 'var(--theme-elevation-0)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          padding: '10px 14px',
          background: 'var(--theme-elevation-50)',
          borderBottom: '1px solid var(--theme-border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '12px',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          color: 'var(--theme-text)',
        }}
      >
        <span>Invoice &amp; Payment Breakdown (INR)</span>
        {order.paymentStatus && (
          <span style={{ fontSize: '11px', fontWeight: 500, textTransform: 'none', color: 'var(--theme-elevation-500)' }}>
            {order.paymentStatus}
          </span>
        )}
      </div>

      <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
        {rows.map((row) => (
          <div
            key={row.label}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              color: 'var(--theme-elevation-800)',
            }}
          >
            <span>{row.label}</span>
            <span style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>{row.value}</span>
          </div>
        ))}

        <div
          style={{
            marginTop: '4px',
            paddingTop: '10px',
            borderTop: '1px solid var(--theme-border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '14px',
            fontWeight: 700,
            color: 'var(--theme-text)',
          }}
        >
          <span>Grand Total</span>
          <span style={{ fontVariantNumeric: 'tabular-nums' }}>{formatINR(order.amount)}</span>
        </div>
      </div>
    </div>
  )
}

export default OrderAmountSummary
