import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import {
  buildAdminNewQuoteEmail,
  buildQuoteConfirmationEmail,
  getAdminAlertEmail,
  sendEmailSafe,
} from '@/lib/emails'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      customerName,
      companyName,
      email,
      phone,
      product,
      quantity,
      budgetPerUnit,
      targetDeliveryDate,
      customizationNotes,
    } = body

    if (!customerName || !email || !phone || !product || !quantity) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields (Name, Email, Phone, Product, Quantity)' },
        { status: 400 },
      )
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Please provide a valid email address.' },
        { status: 400 },
      )
    }

    const phoneRegex = /^[0-9]{10}$/
    if (typeof phone !== 'string' || !phoneRegex.test(phone.replace(/\s+/g, ''))) {
      return NextResponse.json(
        { success: false, message: 'Please provide a valid 10-digit phone number.' },
        { status: 400 },
      )
    }

    const parsedQuantity = parseInt(String(quantity), 10)
    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
      return NextResponse.json(
        { success: false, message: 'Please provide a valid positive quantity.' },
        { status: 400 },
      )
    }

    const payload = await getPayload({ config: configPromise })

    const createdQuote = await payload.create({
      collection: 'quotes',
      data: {
        status: 'new',
        customerName,
        companyName,
        email,
        phone: phone.replace(/\s+/g, ''),
        product,
        quantity: parsedQuantity,
        budgetPerUnit: budgetPerUnit ? parseFloat(budgetPerUnit) : undefined,
        targetDeliveryDate: targetDeliveryDate || undefined,
        customizationNotes,
      },
    } as any)

    const quoteNumber = (createdQuote as any).quoteNumber || `QT-${createdQuote.id}`
    await payload
      .create({
        collection: 'notifications' as any,
        data: {
          type: 'new_quote',
          title: `New B2B Quote: ${companyName || customerName || quoteNumber}`,
          message: `${quoteNumber} · Qty ${parsedQuantity}`,
          href: `/admin/collections/quotes/${createdQuote.id}`,
          isRead: false,
        } as any,
        overrideAccess: true,
      })
      .catch(() => undefined)

    const { subject, html } = buildQuoteConfirmationEmail({
      quoteNumber,
      customerName,
      companyName,
      quantity: parsedQuantity,
    })
    void sendEmailSafe(payload, { to: email, subject, html })

    const productTitle =
      typeof (createdQuote as any).product === 'object'
        ? (createdQuote as any).product?.title
        : typeof product === 'string' && !/^\d+$/.test(product)
          ? product
          : undefined

    const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
    const adminQuoteEmail = buildAdminNewQuoteEmail({
      quoteId: createdQuote.id,
      quoteNumber,
      customerName,
      companyName,
      email,
      phone,
      productTitle,
      quantity: parseInt(quantity, 10),
      budgetPerUnit: budgetPerUnit ? parseFloat(budgetPerUnit) : undefined,
      targetDeliveryDate: targetDeliveryDate || undefined,
      customizationNotes,
      adminQuoteUrl: `${baseUrl}/admin/collections/quotes/${createdQuote.id}`,
    })
    void sendEmailSafe(payload, { to: getAdminAlertEmail(), ...adminQuoteEmail })

    return NextResponse.json({
      success: true,
      quoteId: createdQuote.id,
      quoteNumber,
      message: 'Quote request submitted successfully!',
    })
  } catch (error: any) {
    console.error('Error submitting quote request:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to submit quote request.' },
      { status: 500 },
    )
  }
}
