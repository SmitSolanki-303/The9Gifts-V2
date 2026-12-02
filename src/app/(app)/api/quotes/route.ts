import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { buildQuoteConfirmationEmail, sendEmailSafe } from '@/lib/emails'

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
    if (!phoneRegex.test(phone.replace(/\s+/g, ''))) {
      return NextResponse.json(
        { success: false, message: 'Please provide a valid 10-digit phone number.' },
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
        phone,
        product,
        quantity: parseInt(quantity, 10),
        budgetPerUnit: budgetPerUnit ? parseFloat(budgetPerUnit) : undefined,
        targetDeliveryDate: targetDeliveryDate || undefined,
        customizationNotes,
      },
    } as any)

    const quoteNumber = (createdQuote as any).quoteNumber || `QT-${createdQuote.id}`
    const { subject, html } = buildQuoteConfirmationEmail({
      quoteNumber,
      customerName,
      companyName,
      quantity: parseInt(quantity, 10),
    })
    await sendEmailSafe(payload, { to: email, subject, html })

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
