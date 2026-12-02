import type { Payload } from 'payload'

function formatINR(amountInPaise?: number | null): string {
  const rupees = ((amountInPaise || 0) / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  return `₹${rupees}`
}

function escapeHtml(text: unknown): string {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function wrapEmailLayout(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background-color:#f7f7f7;font-family:Inter,Helvetica,Arial,sans-serif;color:#1a1a1a;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border:1px solid #eaeaea;">
          <tr>
            <td style="padding:28px 32px;border-bottom:1px solid #eaeaea;text-align:center;">
              <div style="font-family:Georgia,serif;font-style:italic;font-size:26px;color:#1a1a1a;">The9Gifts</div>
              <div style="font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#71717a;margin-top:4px;">Bespoke Corporate &amp; Luxury Gifting</div>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <h1 style="font-family:Georgia,serif;font-style:italic;font-size:22px;margin:0 0 16px;color:#1a1a1a;">${escapeHtml(title)}</h1>
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;background:#f7f7f7;border-top:1px solid #eaeaea;font-size:12px;color:#71717a;text-align:center;">
              &copy; ${new Date().getFullYear()} The9Gifts. All rights reserved.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

export async function sendEmailSafe(
  payload: Payload,
  { to, subject, html }: { to: string; subject: string; html: string },
) {
  if (!to || !process.env.SMTP_HOST || !process.env.SMTP_USER) return
  try {
    await payload.sendEmail({ to, subject, html })
  } catch (err) {
    payload.logger.error(`Failed to send email to ${to} (${subject}): ${String(err)}`)
  }
}

export function buildOrderConfirmationEmail({
  orderId,
  amount,
  gstAmount,
  shippingAmount,
  orderUrl,
  invoiceUrl,
}: {
  orderId: string | number
  amount?: number | null
  gstAmount?: number | null
  shippingAmount?: number | null
  orderUrl: string
  invoiceUrl: string
}) {
  const subject = `Order Confirmed #${orderId} — The9Gifts`
  const html = wrapEmailLayout(
    `Thank you! Your order #${orderId} is confirmed.`,
    `<p style="font-size:14px;line-height:1.6;color:#3f3f46;margin:0 0 16px;">
      We have received your payment and our atelier team is now preparing your order.
    </p>
    <table width="100%" cellpadding="8" cellspacing="0" style="border:1px solid #eaeaea;font-size:13px;margin:16px 0;">
      <tr><td style="color:#71717a;">Order Number</td><td align="right" style="font-weight:600;">#${escapeHtml(orderId)}</td></tr>
      <tr><td style="color:#71717a;">Shipping</td><td align="right">${shippingAmount === 0 ? 'FREE' : formatINR(shippingAmount)}</td></tr>
      <tr><td style="color:#71717a;">GST (18%)</td><td align="right">${formatINR(gstAmount)}</td></tr>
      <tr style="border-top:1px solid #eaeaea;"><td style="font-weight:600;">Total Paid</td><td align="right" style="font-weight:700;">${formatINR(amount)}</td></tr>
    </table>
    <div style="margin-top:24px;text-align:center;">
      <a href="${escapeHtml(orderUrl)}" style="display:inline-block;background:#1a1a1a;color:#ffffff;text-decoration:none;padding:12px 24px;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:600;margin-right:8px;">Track Order</a>
      <a href="${escapeHtml(invoiceUrl)}" style="display:inline-block;border:1px solid #1a1a1a;color:#1a1a1a;text-decoration:none;padding:11px 24px;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:600;">Download GST Invoice</a>
    </div>`,
  )
  return { subject, html }
}

const STATUS_LABELS: Record<string, string> = {
  confirmed: 'Order Confirmed',
  artwork_approved: 'Artwork / Customization Approved',
  in_production: 'In Production & Engraving',
  quality_check: 'Quality Check & Luxury Packaging',
  dispatched: 'Dispatched with Courier',
  delivered: 'Delivered',
}

export function buildOrderStatusEmail({
  orderId,
  fulfillmentStatus,
  awbNumber,
  trackingUrl,
  orderUrl,
}: {
  orderId: string | number
  fulfillmentStatus: string
  awbNumber?: string | null
  trackingUrl?: string | null
  orderUrl: string
}) {
  const statusLabel = STATUS_LABELS[fulfillmentStatus] || fulfillmentStatus
  const subject = `Order #${orderId} Update: ${statusLabel} — The9Gifts`
  const trackingHtml =
    trackingUrl || awbNumber
      ? `<p style="font-size:13px;color:#3f3f46;margin:12px 0;">
          ${awbNumber ? `<strong>AWB Number:</strong> ${escapeHtml(awbNumber)}<br/>` : ''}
          ${trackingUrl ? `<a href="${escapeHtml(trackingUrl)}" style="color:#1a1a1a;text-decoration:underline;">Track Courier Shipment</a>` : ''}
        </p>`
      : ''

  const html = wrapEmailLayout(
    `Order #${orderId} — ${statusLabel}`,
    `<p style="font-size:14px;line-height:1.6;color:#3f3f46;margin:0 0 16px;">
      Your order status has been updated to <strong>${escapeHtml(statusLabel)}</strong>.
    </p>
    ${trackingHtml}
    <div style="margin-top:24px;text-align:center;">
      <a href="${escapeHtml(orderUrl)}" style="display:inline-block;background:#1a1a1a;color:#ffffff;text-decoration:none;padding:12px 24px;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:600;">View Order Progress</a>
    </div>`,
  )
  return { subject, html }
}

export function buildQuoteConfirmationEmail({
  quoteNumber,
  customerName,
  companyName,
  quantity,
}: {
  quoteNumber: string
  customerName: string
  companyName?: string | null
  quantity: number
}) {
  const subject = `Corporate Quote Request Received (${quoteNumber}) — The9Gifts`
  const html = wrapEmailLayout(
    `Quote Request ${quoteNumber} Received`,
    `<p style="font-size:14px;line-height:1.6;color:#3f3f46;margin:0 0 16px;">
      Dear ${escapeHtml(customerName)}, thank you for contacting The9Gifts Corporate Concierge${companyName ? ` on behalf of <strong>${escapeHtml(companyName)}</strong>` : ''}.
    </p>
    <p style="font-size:14px;line-height:1.6;color:#3f3f46;margin:0 0 16px;">
      We have logged your bulk inquiry for <strong>${escapeHtml(quantity)} units</strong> under reference <strong>${escapeHtml(quoteNumber)}</strong>. Our corporate gifting specialist will send you a tailored quotation and Proforma Invoice within 24 business hours.
    </p>`,
  )
  return { subject, html }
}
