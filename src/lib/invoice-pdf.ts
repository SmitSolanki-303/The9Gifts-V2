import { jsPDF } from 'jspdf'
import { BUSINESS_HOME_STATE } from '@/lib/pricing'
import type { ResolvedWebsiteSettings } from '@/lib/website-settings'

function formatINRPlain(amountInPaise?: number | null): string {
  const rupees = ((amountInPaise || 0) / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  return `INR ${rupees}`
}

function formatDate(iso?: string | null): string {
  if (!iso) return new Date().toLocaleDateString('en-IN')
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function generateOrderInvoicePDF(
  order: any,
  settings?: ResolvedWebsiteSettings,
): Uint8Array {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 40
  let y = 48

  const brandName = settings?.brandName || 'The9Gifts'
  const sellerName =
    settings?.sellerLegalName || process.env.SELLER_LEGAL_NAME || 'The9Gifts Private Atelier'
  const sellerGstin = settings?.sellerGstin || process.env.SELLER_GSTIN || '27AABCT0000A1Z5'
  const sellerAddress =
    settings?.sellerAddress || process.env.SELLER_ADDRESS || 'Mumbai, Maharashtra, India'

  // Header
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.text(brandName, margin, y)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(100)
  doc.text(sellerName, margin, y + 15)
  doc.text(`GSTIN: ${sellerGstin}`, margin, y + 28)
  doc.text(sellerAddress, margin, y + 41)

  doc.setTextColor(20)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.text('TAX INVOICE', pageWidth - margin, y, { align: 'right' })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text(`Invoice No: INV-T9G-${order.id}`, pageWidth - margin, y + 16, { align: 'right' })
  doc.text(`Order ID: #${order.id}`, pageWidth - margin, y + 29, { align: 'right' })
  doc.text(`Date: ${formatDate(order.createdAt)}`, pageWidth - margin, y + 42, { align: 'right' })

  y += 62
  doc.setDrawColor(220)
  doc.line(margin, y, pageWidth - margin, y)
  y += 20

  // Buyer Details
  const addr = order.shippingAddress || {}
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.text('Billed & Shipped To:', margin, y)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  y += 14

  const buyerName =
    [addr.firstName, addr.lastName].filter(Boolean).join(' ') ||
    order.companyName ||
    order.customerEmail ||
    'Valued Customer'
  doc.text(buyerName, margin, y)
  y += 13

  if (order.companyName) {
    doc.text(`Company: ${order.companyName}`, margin, y)
    y += 13
  }
  if (order.gstin) {
    doc.text(`Buyer GSTIN: ${order.gstin}`, margin, y)
    y += 13
  }
  const addressLine = [addr.addressLine1, addr.addressLine2, addr.city, addr.state, addr.postalCode]
    .filter(Boolean)
    .join(', ')
  if (addressLine) {
    const wrapped = doc.splitTextToSize(addressLine, pageWidth - margin * 2)
    doc.text(wrapped, margin, y)
    y += wrapped.length * 12 + 2
  }
  if (order.customerEmail) {
    doc.text(`Email: ${order.customerEmail}`, margin, y)
    y += 13
  }

  y += 14

  // Table Header
  doc.setFillColor(245, 245, 245)
  doc.rect(margin, y, pageWidth - margin * 2, 22, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.text('#', margin + 6, y + 14)
  doc.text('Item Description', margin + 28, y + 14)
  doc.text('HSN', pageWidth - 190, y + 14)
  doc.text('Qty', pageWidth - 135, y + 14, { align: 'right' })
  doc.text('Amount', pageWidth - margin - 6, y + 14, { align: 'right' })
  y += 30

  // Items
  doc.setFont('helvetica', 'normal')
  const items = Array.isArray(order.items) ? order.items : []
  items.forEach((item: any, index: number) => {
    const product = typeof item.product === 'object' ? item.product : null
    const variant = typeof item.variant === 'object' ? item.variant : null
    const title = product?.title || `Product #${item.product || index + 1}`
    const unitPrice = variant?.priceInINR ?? product?.priceInINR ?? 0
    const defaultLineTotal = unitPrice * (item.quantity || 1)
    const lineTotal =
      items.length === 1 && typeof order.subtotalAmount === 'number' && order.subtotalAmount > 0
        ? order.subtotalAmount
        : defaultLineTotal

    doc.text(String(index + 1), margin + 6, y)
    const titleLines = doc.splitTextToSize(title, 260)
    doc.text(titleLines, margin + 28, y)
    doc.text('9983', pageWidth - 190, y)
    doc.text(String(item.quantity || 1), pageWidth - 135, y, { align: 'right' })
    doc.text(formatINRPlain(lineTotal), pageWidth - margin - 6, y, { align: 'right' })

    y += titleLines.length * 12

    if (item.customizationData?.giftWrap) {
      doc.setFontSize(8)
      doc.setTextColor(100)
      doc.text('+ Luxury Gift Packaging & Wax-Sealed Note', margin + 28, y)
      doc.setTextColor(20)
      doc.setFontSize(9)
      y += 12
    }

    y += 8
  })

  y += 10
  doc.setDrawColor(220)
  doc.line(margin, y, pageWidth - margin, y)
  y += 18

  // Totals Breakdown
  const summaryXLabel = pageWidth - 220
  const summaryXValue = pageWidth - margin - 6

  const addSummaryRow = (label: string, value: string, bold = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal')
    doc.setFontSize(bold ? 10 : 9)
    doc.text(label, summaryXLabel, y)
    doc.text(value, summaryXValue, y, { align: 'right' })
    y += 15
  }

  const subtotal = order.subtotalAmount ?? order.amount ?? 0
  const discount = order.discountAmount ?? 0
  const giftWrap = order.giftWrapAmount ?? 0
  const shipping = order.shippingAmount ?? 0
  const gst = order.gstAmount ?? 0
  const homeState = (settings?.sellerHomeState || BUSINESS_HOME_STATE).trim().toLowerCase()
  const isIntraState =
    Boolean(addr.state) && String(addr.state).trim().toLowerCase() === homeState

  addSummaryRow('Subtotal:', formatINRPlain(subtotal))
  if (discount > 0) {
    addSummaryRow('Discounts:', `-${formatINRPlain(discount)}`)
  }
  if (giftWrap > 0) {
    addSummaryRow('Luxury Gift Packaging:', formatINRPlain(giftWrap))
  }
  addSummaryRow('Shipping:', shipping === 0 ? 'FREE' : formatINRPlain(shipping))

  if (gst > 0) {
    if (isIntraState) {
      const cgst = Math.round(gst / 2)
      const sgst = gst - cgst
      addSummaryRow('CGST (9%):', formatINRPlain(cgst))
      addSummaryRow('SGST (9%):', formatINRPlain(sgst))
    } else {
      addSummaryRow('IGST (18%):', formatINRPlain(gst))
    }
  }

  y += 4
  doc.line(summaryXLabel, y - 8, summaryXValue, y - 8)
  addSummaryRow('Grand Total:', formatINRPlain(order.amount), true)

  // Online Payment Confirmation Details
  y += 14
  doc.setFillColor(246, 251, 248)
  doc.setDrawColor(209, 235, 220)
  const paymentBoxHeight = order.razorpayPaymentId ? 56 : 42
  doc.rect(margin, y, pageWidth - margin * 2, paymentBoxHeight, 'FD')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(21, 128, 61)
  doc.text(`Payment Status: ${order.paymentStatus || 'Payment Complete (Online)'}`, margin + 12, y + 16)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(40)
  doc.text(`Payment Mode: ${order.paymentMethod || 'Online (Razorpay)'}`, margin + 12, y + 31)
  if (order.razorpayPaymentId) {
    doc.text(`Transaction Ref: ${order.razorpayPaymentId}`, margin + 12, y + 46)
  }
  doc.setTextColor(20)

  // Footer
  y = doc.internal.pageSize.getHeight() - 40
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(120)
  doc.text('This is a computer-generated GST Tax Invoice and does not require a physical signature.', margin, y)

  return new Uint8Array(doc.output('arraybuffer'))
}

export function generateQuoteProformaPDF(
  quote: any,
  settings?: ResolvedWebsiteSettings,
): Uint8Array {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 40
  let y = 48

  const brandName = settings?.brandName || 'The9Gifts'
  const sellerName =
    settings?.sellerLegalName || process.env.SELLER_LEGAL_NAME || 'The9Gifts Private Atelier'
  const sellerGstin = settings?.sellerGstin || process.env.SELLER_GSTIN || '27AABCT0000A1Z5'

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.text(brandName, margin, y)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(100)
  doc.text(`${sellerName} | GSTIN: ${sellerGstin}`, margin, y + 15)

  doc.setTextColor(20)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(15)
  doc.text('PROFORMA INVOICE', pageWidth - margin, y, { align: 'right' })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text(`Ref: PI-${quote.quoteNumber || quote.id}`, pageWidth - margin, y + 16, { align: 'right' })
  doc.text(`Date: ${formatDate(quote.createdAt)}`, pageWidth - margin, y + 29, { align: 'right' })

  y += 50
  doc.setDrawColor(220)
  doc.line(margin, y, pageWidth - margin, y)
  y += 22

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.text('Prepared For:', margin, y)
  y += 15
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text(`${quote.customerName}${quote.companyName ? ` — ${quote.companyName}` : ''}`, margin, y)
  y += 13
  doc.text(`Email: ${quote.email} | Phone: ${quote.phone}`, margin, y)
  if (quote.targetDeliveryDate) {
    y += 13
    doc.text(`Target Delivery: ${formatDate(quote.targetDeliveryDate)}`, margin, y)
  }

  y += 28
  const productTitle =
    typeof quote.product === 'object' ? quote.product?.title : `Product #${quote.product}`
  const unitInr = quote.budgetPerUnit || (typeof quote.product === 'object' ? (quote.product?.priceInINR || 0) / 100 : 0)
  const qty = Number(quote.quantity) || 1
  const estSubtotalPaise = Math.round(unitInr * qty * 100)
  const estGstPaise = Math.round(estSubtotalPaise * 0.18)
  const estTotalPaise = estSubtotalPaise + estGstPaise

  doc.setFillColor(245, 245, 245)
  doc.rect(margin, y, pageWidth - margin * 2, 22, 'F')
  doc.setFont('helvetica', 'bold')
  doc.text('Product / Item', margin + 8, y + 14)
  doc.text('Qty', pageWidth - 150, y + 14, { align: 'right' })
  doc.text('Est. Total', pageWidth - margin - 8, y + 14, { align: 'right' })
  y += 32

  doc.setFont('helvetica', 'normal')
  doc.text(String(productTitle), margin + 8, y)
  doc.text(String(qty), pageWidth - 150, y, { align: 'right' })
  doc.text(formatINRPlain(estSubtotalPaise), pageWidth - margin - 8, y, { align: 'right' })
  y += 24

  if (quote.customizationNotes) {
    doc.setFontSize(8)
    doc.setTextColor(90)
    const notes = doc.splitTextToSize(`Customization Notes: ${quote.customizationNotes}`, pageWidth - margin * 2)
    doc.text(notes, margin + 8, y)
    y += notes.length * 12 + 12
    doc.setTextColor(20)
    doc.setFontSize(9)
  }

  doc.line(margin, y, pageWidth - margin, y)
  y += 18
  doc.text('Estimated Subtotal:', pageWidth - 200, y)
  doc.text(formatINRPlain(estSubtotalPaise), pageWidth - margin - 8, y, { align: 'right' })
  y += 15
  doc.text('Estimated GST (18%):', pageWidth - 200, y)
  doc.text(formatINRPlain(estGstPaise), pageWidth - margin - 8, y, { align: 'right' })
  y += 16
  doc.setFont('helvetica', 'bold')
  doc.text('Estimated Total:', pageWidth - 200, y)
  doc.text(formatINRPlain(estTotalPaise), pageWidth - margin - 8, y, { align: 'right' })

  return new Uint8Array(doc.output('arraybuffer'))
}
