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

function truncateText(text: string, maxLen = 65): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= maxLen) return clean
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`
}

function wrapEmailLayout(title: string, bodyHtml: string, preheader?: string): string {
  const preheaderHtml = preheader
    ? `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#f7f7f7;">${escapeHtml(preheader)}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>`
    : ''
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background-color:#f7f7f7;font-family:Inter,Helvetica,Arial,sans-serif;color:#1a1a1a;">
  ${preheaderHtml}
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
  paymentStatus,
  paymentMethod,
  paymentId,
  orderUrl,
  invoiceUrl,
}: {
  orderId: string | number
  amount?: number | null
  gstAmount?: number | null
  shippingAmount?: number | null
  paymentStatus?: string
  paymentMethod?: string
  paymentId?: string
  orderUrl: string
  invoiceUrl: string
}) {
  const subject = `Order Confirmed #${orderId} — The9Gifts`
  const statusLabel = paymentStatus || 'Payment Complete (Online)'
  const modeLabel = paymentMethod || 'Online (Razorpay)'
  const html = wrapEmailLayout(
    `Thank you! Your order #${orderId} is confirmed.`,
    `<p style="font-size:14px;line-height:1.6;color:#3f3f46;margin:0 0 16px;">
      We have received your online payment and our atelier team is now preparing your order.
    </p>
    <table width="100%" cellpadding="8" cellspacing="0" style="border:1px solid #eaeaea;font-size:13px;margin:16px 0;">
      <tr><td style="color:#71717a;">Order Number</td><td align="right" style="font-weight:600;">#${escapeHtml(orderId)}</td></tr>
      <tr><td style="color:#71717a;">Payment Status</td><td align="right" style="font-weight:600;color:#15803d;">${escapeHtml(statusLabel)}</td></tr>
      <tr><td style="color:#71717a;">Payment Mode</td><td align="right">${escapeHtml(modeLabel)}</td></tr>
      ${paymentId ? `<tr><td style="color:#71717a;">Payment ID</td><td align="right" style="font-family:monospace;font-size:12px;">${escapeHtml(paymentId)}</td></tr>` : ''}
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
  const subject = `Bulk Order Inquiry Received (${quoteNumber}) — The9Gifts`
  const html = wrapEmailLayout(
    `Bulk Order Inquiry ${quoteNumber} Received`,
    `<p style="font-size:14px;line-height:1.6;color:#3f3f46;margin:0 0 16px;">
      Dear ${escapeHtml(customerName)}, thank you for contacting The9Gifts${companyName ? ` on behalf of <strong>${escapeHtml(companyName)}</strong>` : ''}.
    </p>
    <p style="font-size:14px;line-height:1.6;color:#3f3f46;margin:0 0 16px;">
      We have logged your bulk inquiry for <strong>${escapeHtml(quantity)} units</strong> under reference <strong>${escapeHtml(quoteNumber)}</strong>.
    </p>
    <p style="font-size:14px;line-height:1.6;color:#3f3f46;margin:0 0 16px;">
      <strong>Note:</strong> For bulk orders, our team will contact you to confirm final quantity, pricing, and delivery timelines. 100% payment is required to confirm the order, and your invoice will be issued once payment is complete.
    </p>`,
  )
  return { subject, html }
}

export function buildBulkQuotePaymentEmail({
  quoteNumber,
  customerName,
  finalQuantity,
  finalTotalAmount,
  ordersUrl,
}: {
  quoteNumber: string
  customerName: string
  finalQuantity: number
  finalTotalAmount: number
  ordersUrl: string
}) {
  const formattedAmount = `₹${Number(finalTotalAmount).toLocaleString('en-IN')}`
  const subject = `Final Quote Ready for Payment (${quoteNumber}) — The9Gifts`
  const html = wrapEmailLayout(
    `Your Bulk Quote ${quoteNumber} Is Ready`,
    `<p style="font-size:14px;line-height:1.6;color:#3f3f46;margin:0 0 16px;">
      Dear ${escapeHtml(customerName)}, your bulk order quote <strong>${escapeHtml(quoteNumber)}</strong> has been finalized.
    </p>
    <p style="font-size:14px;line-height:1.6;color:#3f3f46;margin:0 0 16px;">
      <strong>Confirmed Quantity:</strong> ${escapeHtml(finalQuantity)} units<br/>
      <strong>Final 100% Payable Amount:</strong> ${escapeHtml(formattedAmount)}
    </p>
    <p style="font-size:14px;line-height:1.6;color:#3f3f46;margin:0 0 24px;">
      Please complete the 100% advance payment from your <strong>My Orders</strong> dashboard. Once payment is complete, your order will be confirmed and your Tax Invoice (PDF) will be available immediately.
    </p>
    <div style="text-align:center;margin:24px 0;">
      <a href="${escapeHtml(ordersUrl)}" style="display:inline-block;background:#1a1a1a;color:#ffffff;text-decoration:none;padding:12px 28px;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:600;">Pay 100% Now</a>
    </div>`,
  )
  return { subject, html }
}

export function buildLoginOtpEmail({
  otp,
  name,
}: {
  otp: string
  name?: string | null
}) {
  const subject = `${otp} is your The9Gifts login code`
  const greeting = name ? `Hello ${escapeHtml(name)},` : 'Hello,'
  const html = wrapEmailLayout(
    'Your One-Time Login Code',
    `<p style="font-size:14px;line-height:1.6;color:#3f3f46;margin:0 0 16px;">
      ${greeting} use the 6-digit code below to sign in to your The9Gifts account. This code expires in <strong>10 minutes</strong>.
    </p>
    <div style="text-align:center;margin:24px 0;">
      <div style="display:inline-block;padding:14px 32px;background:#f4f4f5;border:1px solid #e4e4e7;font-size:28px;font-weight:700;letter-spacing:8px;color:#18181b;font-family:monospace;">
        ${escapeHtml(otp)}
      </div>
    </div>
    <p style="font-size:12px;line-height:1.5;color:#71717a;margin:16px 0 0;">
      If you did not request this code, you can safely ignore this email.
    </p>`,
    `Your The9Gifts login code is ${otp}.`,
  )
  return { subject, html }
}

export function buildPasswordResetEmail({
  resetUrl,
  name,
}: {
  resetUrl: string
  name?: string | null
}) {
  const subject = 'Reset Your Password — The9Gifts'
  const greeting = name ? `Hello ${escapeHtml(name)},` : 'Hello,'
  const html = wrapEmailLayout(
    'Reset Your Password',
    `<p style="font-size:14px;line-height:1.6;color:#3f3f46;margin:0 0 16px;">
      ${greeting} we received a request to reset the password for your The9Gifts account.
    </p>
    <p style="font-size:14px;line-height:1.6;color:#3f3f46;margin:0 0 24px;">
      Click the button below to choose a new password. If you did not request this, you can safely ignore this email.
    </p>
    <div style="text-align:center;margin:24px 0;">
      <a href="${escapeHtml(resetUrl)}" style="display:inline-block;background:#1a1a1a;color:#ffffff;text-decoration:none;padding:12px 28px;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:600;">Reset Password</a>
    </div>
    <p style="font-size:12px;line-height:1.5;color:#71717a;margin:16px 0 0;word-break:break-all;">
      Or copy and paste this link into your browser:<br/>
      <a href="${escapeHtml(resetUrl)}" style="color:#1a1a1a;">${escapeHtml(resetUrl)}</a>
    </p>`,
    'Reset your The9Gifts account password using the secure link inside.',
  )
  return { subject, html }
}

export function buildWelcomeEmail({
  name,
  accountUrl,
  resetPasswordUrl,
}: {
  name?: string | null
  accountUrl: string
  resetPasswordUrl: string
}) {
  const greetingName = name?.trim() ? ` ${escapeHtml(name.trim())}` : ''
  const subject = 'Welcome to The9Gifts — Your Private Gifting Atelier'
  const html = wrapEmailLayout(
    `Welcome to The9Gifts${greetingName}`,
    `<p style="font-size:14px;line-height:1.6;color:#3f3f46;margin:0 0 16px;">
      Thank you for joining The9Gifts. Your customer account is ready—you can track orders, download GST tax invoices, and manage delivery addresses anytime.
    </p>
    <p style="font-size:13px;line-height:1.6;color:#52525b;margin:0 0 24px;">
      If your account was created during guest checkout, you can set a personal password anytime using the button below.
    </p>
    <div style="text-align:center;">
      <a href="${escapeHtml(accountUrl)}" style="display:inline-block;background:#1a1a1a;color:#ffffff;text-decoration:none;padding:12px 24px;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:600;margin-right:8px;">Visit My Account</a>
      <a href="${escapeHtml(resetPasswordUrl)}" style="display:inline-block;border:1px solid #1a1a1a;color:#1a1a1a;text-decoration:none;padding:11px 24px;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:600;">Set Password</a>
    </div>`,
  )
  return { subject, html }
}

export function buildPaymentFailedEmail({
  orderId,
  checkoutUrl,
}: {
  orderId: string | number
  checkoutUrl: string
}) {
  const subject = `Payment Unsuccessful for Order #${orderId} — The9Gifts`
  const html = wrapEmailLayout(
    `Payment Could Not Be Completed`,
    `<p style="font-size:14px;line-height:1.6;color:#3f3f46;margin:0 0 16px;">
      Unfortunately, your recent payment attempt for order <strong>#${escapeHtml(orderId)}</strong> did not go through. No amount has been captured, or any pending hold will be released automatically by your bank.
    </p>
    <div style="margin-top:24px;text-align:center;">
      <a href="${escapeHtml(checkoutUrl)}" style="display:inline-block;background:#1a1a1a;color:#ffffff;text-decoration:none;padding:12px 24px;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:600;">Retry Checkout</a>
    </div>`,
  )
  return { subject, html }
}

export function buildRefundProcessedEmail({
  orderId,
  amount,
  orderUrl,
}: {
  orderId: string | number
  amount?: number | null
  orderUrl: string
}) {
  const subject = `Refund Processed for Order #${orderId} — The9Gifts`
  const html = wrapEmailLayout(
    `Refund Processed for Order #${orderId}`,
    `<p style="font-size:14px;line-height:1.6;color:#3f3f46;margin:0 0 16px;">
      Your refund${typeof amount === 'number' ? ` of <strong>${formatINR(amount)}</strong>` : ''} for order <strong>#${escapeHtml(orderId)}</strong> has been processed. It typically reflects in your original payment method within 5–7 business days.
    </p>
    <div style="margin-top:24px;text-align:center;">
      <a href="${escapeHtml(orderUrl)}" style="display:inline-block;background:#1a1a1a;color:#ffffff;text-decoration:none;padding:12px 24px;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:600;">View Order</a>
    </div>`,
  )
  return { subject, html }
}

export function buildContactAutoReplyEmail({
  name,
  formTitle,
}: {
  name?: string | null
  formTitle?: string | null
}) {
  const greetingName = name?.trim() ? ` ${escapeHtml(name.trim())}` : ''
  const subject = `We Received Your Message — The9Gifts`
  const html = wrapEmailLayout(
    `Thank You for Reaching Out${greetingName}`,
    `<p style="font-size:14px;line-height:1.6;color:#3f3f46;margin:0 0 16px;">
      We have received your submission${formTitle ? ` (${escapeHtml(formTitle)})` : ''} and our concierge team will respond within 1 business day.
    </p>`,
  )
  return { subject, html }
}

export function buildNewsletterWelcomeEmail({ shopUrl }: { shopUrl: string }) {
  const subject = `Welcome to The9Gifts Insider — Enjoy 10% Off (WELCOME10)`
  const html = wrapEmailLayout(
    `Welcome to The9Gifts`,
    `<p style="font-size:14px;line-height:1.6;color:#3f3f46;margin:0 0 16px;">
      Thank you for subscribing to our atelier updates, seasonal hamper launches, and corporate gifting lookbooks.
    </p>
    <p style="font-size:14px;line-height:1.6;color:#3f3f46;margin:0 0 20px;">
      Use code <strong style="font-family:monospace;background:#f4f4f5;padding:2px 6px;">WELCOME10</strong> at checkout for 10% off your first order.
    </p>
    <div style="text-align:center;">
      <a href="${escapeHtml(shopUrl)}" style="display:inline-block;background:#1a1a1a;color:#ffffff;text-decoration:none;padding:12px 24px;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:600;">Explore Collection</a>
    </div>`,
  )
  return { subject, html }
}

export function buildPromotionalCampaignEmail({
  subject,
  headline,
  message,
  ctaLabel,
  ctaUrl,
}: {
  subject: string
  headline: string
  message: string
  ctaLabel?: string
  ctaUrl?: string
}) {
  const ctaHtml =
    ctaLabel && ctaUrl
      ? `<div style="margin-top:24px;text-align:center;">
          <a href="${escapeHtml(ctaUrl)}" style="display:inline-block;background:#1a1a1a;color:#ffffff;text-decoration:none;padding:12px 24px;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:600;">${escapeHtml(ctaLabel)}</a>
        </div>`
      : ''

  const html = wrapEmailLayout(
    headline,
    `<p style="font-size:14px;line-height:1.7;color:#3f3f46;white-space:pre-line;margin:0 0 16px;">${escapeHtml(message)}</p>${ctaHtml}`,
  )
  return { subject, html }
}

export function getAdminAlertEmail(websiteContactEmail?: string | null): string {
  return (
    process.env.ADMIN_NOTIFICATION_EMAIL ||
    websiteContactEmail ||
    process.env.SMTP_FROM ||
    process.env.SMTP_USER ||
    'info@the9gifts.com'
  )
}

export function buildAdminNewOrderEmail({
  orderId,
  customerName,
  customerEmail,
  customerPhone,
  amount,
  companyName,
  gstin,
  itemCount,
  totalUnits,
  itemsSummary,
  hasCustomization,
  shippingCity,
  paymentStatus,
  paymentMethod,
  paymentId,
  adminOrderUrl,
}: {
  orderId: string | number
  customerName?: string | null
  customerEmail: string
  customerPhone?: string | null
  amount: number
  companyName?: string | null
  gstin?: string | null
  itemCount: number
  totalUnits?: number
  itemsSummary?: string
  hasCustomization?: boolean
  shippingCity?: string | null
  paymentStatus?: string
  paymentMethod?: string
  paymentId?: string
  adminOrderUrl: string
}) {
  const customerLabel = customerName || customerEmail.split('@')[0] || 'Guest'
  const unitsCount = totalUnits ?? itemCount
  const shortItems = itemsSummary ? truncateText(itemsSummary, 40) : ''
  const customTag = hasCustomization ? ' [Custom Print]' : ''
  const modeLabel = paymentMethod || 'Online (Razorpay)'
  const statusLabel = paymentStatus || 'Payment Complete (Online)'
  const subject = `[Order #${orderId}] ${formatINR(amount)} (${modeLabel}) · ${unitsCount} pc · ${customerLabel}${shortItems ? ` — ${shortItems}` : ''}${customTag}`
  const preheader = `${statusLabel} via ${modeLabel} · ${formatINR(amount)} by ${customerLabel}${companyName ? ` (${companyName})` : ''}${shippingCity ? ` · Ship to ${shippingCity}` : ''}${itemsSummary ? ` · ${itemsSummary}` : ''}`

  const html = wrapEmailLayout(
    `New Order Received (#${orderId})`,
    `<div style="background:#faf8f5;border-left:3px solid #1a1a1a;padding:12px 16px;margin:0 0 18px;font-size:13px;line-height:1.5;color:#27272a;">
      <strong>Summary:</strong> ${escapeHtml(customerLabel)}${companyName ? ` (${escapeHtml(companyName)})` : ''} paid <strong>${formatINR(amount)}</strong> online via <strong>${escapeHtml(modeLabel)}</strong> for <strong>${escapeHtml(unitsCount)}</strong> unit(s)${itemsSummary ? `: ${escapeHtml(itemsSummary)}` : ''}${hasCustomization ? ' <span style="color:#92400e;font-weight:600;">(Includes Custom Print)</span>' : ''}.
    </div>
    <table width="100%" cellpadding="8" cellspacing="0" style="border:1px solid #eaeaea;font-size:13px;margin:16px 0;">
      <tr><td style="color:#71717a;">Order ID</td><td align="right" style="font-weight:600;">#${escapeHtml(orderId)}</td></tr>
      <tr><td style="color:#71717a;">Customer</td><td align="right">${escapeHtml(customerLabel)}</td></tr>
      <tr><td style="color:#71717a;">Email</td><td align="right">${escapeHtml(customerEmail)}</td></tr>
      ${customerPhone ? `<tr><td style="color:#71717a;">Phone</td><td align="right">${escapeHtml(customerPhone)}</td></tr>` : ''}
      ${companyName ? `<tr><td style="color:#71717a;">Company</td><td align="right">${escapeHtml(companyName)}${gstin ? ` (${escapeHtml(gstin)})` : ''}</td></tr>` : ''}
      ${shippingCity ? `<tr><td style="color:#71717a;">Destination</td><td align="right">${escapeHtml(shippingCity)}</td></tr>` : ''}
      ${itemsSummary ? `<tr><td style="color:#71717a;">Items</td><td align="right">${escapeHtml(itemsSummary)}</td></tr>` : `<tr><td style="color:#71717a;">Items</td><td align="right">${escapeHtml(itemCount)} line item(s)</td></tr>`}
      ${hasCustomization ? `<tr><td style="color:#71717a;">Customization</td><td align="right" style="font-weight:600;color:#92400e;">Custom Print / Logo Requested</td></tr>` : ''}
      <tr><td style="color:#71717a;">Payment Status</td><td align="right" style="font-weight:600;color:#15803d;">${escapeHtml(statusLabel)}</td></tr>
      <tr><td style="color:#71717a;">Payment Mode</td><td align="right" style="font-weight:600;">${escapeHtml(modeLabel)}</td></tr>
      ${paymentId ? `<tr><td style="color:#71717a;">Payment ID</td><td align="right" style="font-family:monospace;font-size:12px;">${escapeHtml(paymentId)}</td></tr>` : ''}
      <tr style="border-top:1px solid #eaeaea;"><td style="font-weight:600;">Total Paid</td><td align="right" style="font-weight:700;">${formatINR(amount)}</td></tr>
    </table>
    <div style="margin-top:24px;text-align:center;">
      <a href="${escapeHtml(adminOrderUrl)}" style="display:inline-block;background:#1a1a1a;color:#ffffff;text-decoration:none;padding:12px 24px;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:600;">Open Order in Admin</a>
    </div>`,
    preheader,
  )
  return { subject, html }
}

export function buildAdminNewQuoteEmail({
  quoteId: _quoteId,
  quoteNumber,
  customerName,
  companyName,
  email,
  phone,
  productTitle,
  quantity,
  budgetPerUnit,
  targetDeliveryDate,
  customizationNotes,
  adminQuoteUrl,
}: {
  quoteId: string | number
  quoteNumber: string
  customerName: string
  companyName?: string | null
  email: string
  phone: string
  productTitle?: string | null
  quantity: number
  budgetPerUnit?: number | null
  targetDeliveryDate?: string | null
  customizationNotes?: string | null
  adminQuoteUrl: string
}) {
  const who = companyName ? `${companyName} (${customerName})` : customerName
  const itemPart = productTitle ? truncateText(productTitle, 35) : 'Custom Product'
  const notesSnippet = customizationNotes ? truncateText(customizationNotes, 55) : ''
  const subject = `[Quote ${quoteNumber}] ${quantity}× ${itemPart} — ${who}`
  const preheader = `${quantity} units of ${productTitle || 'product'} requested by ${who} (${phone})${notesSnippet ? ` · "${notesSnippet}"` : ''}`

  const html = wrapEmailLayout(
    `New B2B / Quick Quote (${quoteNumber})`,
    `<div style="background:#faf8f5;border-left:3px solid #1a1a1a;padding:12px 16px;margin:0 0 18px;font-size:13px;line-height:1.5;color:#27272a;">
      <strong>Summary:</strong> ${escapeHtml(who)} requested a quote for <strong>${escapeHtml(quantity)}</strong> unit(s)${productTitle ? ` of <strong>${escapeHtml(productTitle)}</strong>` : ''}${budgetPerUnit ? ` at ~₹${escapeHtml(budgetPerUnit)}/unit` : ''}.
    </div>
    <table width="100%" cellpadding="8" cellspacing="0" style="border:1px solid #eaeaea;font-size:13px;margin:16px 0;">
      <tr><td style="color:#71717a;">Quote Ref</td><td align="right" style="font-weight:600;">${escapeHtml(quoteNumber)}</td></tr>
      ${productTitle ? `<tr><td style="color:#71717a;">Product</td><td align="right" style="font-weight:600;">${escapeHtml(productTitle)}</td></tr>` : ''}
      <tr><td style="color:#71717a;">Customer</td><td align="right">${escapeHtml(customerName)}</td></tr>
      ${companyName ? `<tr><td style="color:#71717a;">Company</td><td align="right">${escapeHtml(companyName)}</td></tr>` : ''}
      <tr><td style="color:#71717a;">Email</td><td align="right">${escapeHtml(email)}</td></tr>
      <tr><td style="color:#71717a;">Phone</td><td align="right">${escapeHtml(phone)}</td></tr>
      <tr><td style="color:#71717a;">Quantity</td><td align="right" style="font-weight:600;">${escapeHtml(quantity)}</td></tr>
      ${budgetPerUnit ? `<tr><td style="color:#71717a;">Budget / Unit</td><td align="right">₹${escapeHtml(budgetPerUnit)}</td></tr>` : ''}
      ${targetDeliveryDate ? `<tr><td style="color:#71717a;">Target Delivery</td><td align="right">${escapeHtml(targetDeliveryDate)}</td></tr>` : ''}
    </table>
    ${customizationNotes ? `<p style="font-size:13px;color:#3f3f46;margin:12px 0;"><strong>Notes:</strong> ${escapeHtml(customizationNotes)}</p>` : ''}
    <div style="margin-top:24px;text-align:center;">
      <a href="${escapeHtml(adminQuoteUrl)}" style="display:inline-block;background:#1a1a1a;color:#ffffff;text-decoration:none;padding:12px 24px;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:600;">View Quote in Admin</a>
    </div>`,
    preheader,
  )
  return { subject, html }
}

export function buildAdminFormSubmissionEmail({
  formTitle,
  fields,
}: {
  formTitle?: string | null
  fields: Array<{ field?: string; value?: string }>
}) {
  const findField = (keywords: string[]) =>
    fields.find((f) => {
      const name = (f.field || '').toLowerCase()
      return keywords.some((kw) => name.includes(kw)) && Boolean(f.value?.trim())
    })?.value?.trim()

  const senderName = findField(['name', 'full name', 'first'])
  const senderEmail = findField(['email', 'mail']) || fields.find((f) => f.value?.includes('@'))?.value?.trim()
  const senderPhone = findField(['phone', 'mobile', 'tel', 'contact'])
  const senderSubject = findField(['subject', 'topic', 'reason', 'occasion', 'company'])
  const senderMessage = findField(['message', 'inquiry', 'enquiry', 'details', 'note', 'comment', 'query'])

  const senderLabel = senderName || senderEmail || 'Visitor'
  const previewRaw = senderSubject || senderMessage || ''
  const previewShort = previewRaw ? truncateText(previewRaw, 50) : ''
  const formLabel = formTitle || 'Contact Inquiry'

  const subject = `[${formLabel}] ${senderLabel}${previewShort ? ` — "${previewShort}"` : ''}`
  const preheader = `From ${senderLabel}${senderEmail && senderEmail !== senderLabel ? ` (${senderEmail})` : ''}${senderPhone ? ` · ${senderPhone}` : ''}${senderMessage ? ` · ${truncateText(senderMessage, 90)}` : ''}`

  const rows = fields
    .map(
      (f) =>
        `<tr><td style="color:#71717a;font-weight:600;">${escapeHtml(f.field || 'Field')}</td><td align="right">${escapeHtml(f.value || '')}</td></tr>`,
    )
    .join('')

  const html = wrapEmailLayout(
    `New Form Submission${formTitle ? `: ${formTitle}` : ''}`,
    `<div style="background:#faf8f5;border-left:3px solid #1a1a1a;padding:12px 16px;margin:0 0 18px;font-size:13px;line-height:1.5;color:#27272a;">
      <strong>From:</strong> ${escapeHtml(senderLabel)}${senderEmail && senderEmail !== senderLabel ? ` (${escapeHtml(senderEmail)})` : ''}${senderPhone ? ` · ${escapeHtml(senderPhone)}` : ''}${senderMessage ? `<br/><strong>Message:</strong> ${escapeHtml(truncateText(senderMessage, 140))}` : ''}
    </div>
    <table width="100%" cellpadding="8" cellspacing="0" style="border:1px solid #eaeaea;font-size:13px;margin:16px 0;">${rows}</table>`,
    preheader,
  )
  return { subject, html }
}
