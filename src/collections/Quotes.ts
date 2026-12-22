import type { CollectionConfig, Where } from 'payload'
import { adminOnly } from '@/access/adminOnly'
import { adminOnlyFieldAccess } from '@/access/adminOnlyFieldAccess'
import { checkRole } from '@/access/utilities'
import { buildBulkQuotePaymentEmail, sendEmailSafe } from '@/lib/emails'

export const Quotes: CollectionConfig = {
  slug: 'quotes',
  labels: {
    singular: 'Bulk Inquiry',
    plural: 'Bulk Inquiries',
  },
  admin: {
    group: 'Store & Orders',
    useAsTitle: 'quoteNumber',
    defaultColumns: ['quoteNumber', 'customerType', 'customerName', 'companyName', 'status', 'createdAt'],
  },
  access: {
    read: ({ req: { user } }) => {
      if (!user) return false
      if (checkRole(['admin'], user)) return true
      const where: Where = {
        or: [
          {
            customer: {
              equals: user.id,
            },
          },
          {
            email: {
              equals: user.email,
            },
          },
        ],
      }
      return where
    },
    create: adminOnly, // Public submissions go through /api/b2b-quotes (validated + rate-limited)
    update: adminOnly,
    delete: adminOnly,
  },
  fields: [
    {
      name: 'quoteNumber',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'New Inquiry', value: 'new' },
        { label: 'Under Review', value: 'under_review' },
        { label: 'Quote Sent', value: 'quote_sent' },
        { label: 'Approved', value: 'approved' },
        { label: 'Closed / Lost', value: 'closed' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'statusGuide',
      type: 'ui',
      admin: {
        position: 'sidebar',
        components: {
          Field: '@/components/Admin/QuoteStatusGuide#QuoteStatusGuide',
        },
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Inquiry Details',
          fields: [
            {
              name: 'customer',
              label: 'Customer Account (Optional)',
              type: 'relationship',
              relationTo: 'users',
              admin: {
                position: 'sidebar',
              },
            },
            {
              name: 'customerType',
              label: 'Order Category',
              type: 'select',
              defaultValue: 'personal',
              options: [
                { label: 'Personal / Individual (B2C)', value: 'personal' },
                { label: 'Corporate / Business (B2B)', value: 'corporate' },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'customerName',
                  type: 'text',
                  required: true,
                  admin: { width: '50%' },
                },
                {
                  name: 'companyName',
                  type: 'text',
                  admin: {
                    width: '50%',
                    condition: (data) => data?.customerType === 'corporate',
                  },
                },
              ],
            },
            {
              name: 'gstin',
              label: 'GSTIN (Optional)',
              type: 'text',
              admin: {
                condition: (data) => data?.customerType === 'corporate',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'email',
                  type: 'email',
                  required: true,
                  admin: { width: '50%' },
                },
                {
                  name: 'phone',
                  type: 'text',
                  required: true,
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'product',
                  type: 'relationship',
                  relationTo: 'products',
                  required: true,
                  admin: { width: '50%' },
                },
                {
                  name: 'quantity',
                  type: 'number',
                  required: true,
                  min: 1,
                  admin: { width: '25%' },
                },
                {
                  name: 'budgetPerUnit',
                  type: 'number',
                  admin: {
                    width: '25%',
                    description: 'Est. budget/unit (INR)',
                  },
                },
              ],
            },
            {
              name: 'targetDeliveryDate',
              type: 'date',
            },
          ],
        },
        {
          label: 'Artwork & Requirements',
          fields: [
            {
              name: 'customizationNotes',
              type: 'textarea',
              admin: {
                description: 'Logo placement, colors, and specific requirements from the customer.',
              },
            },
            {
              name: 'logoAttachment',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description: 'Optional logo or artwork file uploaded by the customer.',
              },
            },
          ],
        },
        {
          label: 'Final Quote & Payment',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'finalQuantity',
                  label: 'Final Confirmed Quantity',
                  type: 'number',
                  min: 1,
                  admin: {
                    width: '33%',
                    description: 'Confirmed quantity agreed with the customer.',
                  },
                },
                {
                  name: 'finalUnitPrice',
                  label: 'Final Price / Unit (INR)',
                  type: 'number',
                  min: 0,
                  admin: {
                    width: '33%',
                    description: 'Price per 1 pc in ₹. Auto-calculates Total = Qty × Price.',
                  },
                },
                {
                  name: 'finalTotalAmount',
                  label: 'Final 100% Total Amount (INR)',
                  type: 'number',
                  min: 1,
                  admin: {
                    width: '34%',
                    description:
                      'Auto-calculated from Qty × Unit Price (or enter directly) before setting status to Quote Sent.',
                  },
                },
              ],
            },
            {
              name: 'bulkTotalAutoCalculator',
              type: 'ui',
              admin: {
                components: {
                  Field: '@/components/Admin/BulkTotalAutoCalculator#BulkTotalAutoCalculator',
                },
              },
            },
          ],
        },
      ],
    },
    {
      name: 'paymentStatus',
      label: 'Payment Status',
      type: 'select',
      defaultValue: 'unpaid',
      options: [
        { label: 'Unpaid', value: 'unpaid' },
        { label: 'Paid (100%)', value: 'paid' },
      ],
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'razorpayPaymentId',
      label: 'Razorpay Payment ID',
      type: 'text',
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'linkedOrder',
      label: 'Linked Order & Invoice',
      type: 'relationship',
      relationTo: 'orders',
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'internalNotes',
      label: 'Sales Team Notes',
      type: 'textarea',
      access: {
        read: adminOnlyFieldAccess,
        update: adminOnlyFieldAccess,
      },
      admin: {
        position: 'sidebar',
        description: 'Private notes for the sales team. Customer will not see this.',
      },
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data, req, operation }) => {
        if (operation === 'create' && data) {
          // Auto-generate a quote number if not provided
          if (!data.quoteNumber) {
            const timestamp = new Date().getTime().toString().slice(-6)
            const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
            data.quoteNumber = `QT-${timestamp}-${random}`
          }
        }
        if (data && typeof data.finalUnitPrice === 'number' && data.finalUnitPrice > 0) {
          const qty = Number(data.finalQuantity || data.quantity || 1)
          data.finalTotalAmount = Math.round(data.finalUnitPrice * qty * 100) / 100
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, req }) => {
        const becameQuoteSent = doc?.status === 'quote_sent' && previousDoc?.status !== 'quote_sent'
        const amountUpdatedWhileQuoteSent =
          doc?.status === 'quote_sent' &&
          doc?.finalTotalAmount !== previousDoc?.finalTotalAmount

        if (
          (becameQuoteSent || amountUpdatedWhileQuoteSent) &&
          typeof doc.finalTotalAmount === 'number' &&
          doc.finalTotalAmount > 0 &&
          doc.email
        ) {
          const baseUrl = (
            process.env.NEXT_PUBLIC_SERVER_URL ||
            process.env.PAYLOAD_PUBLIC_SERVER_URL ||
            'http://localhost:3000'
          ).replace(/\/+$/, '')
          const { subject, html } = buildBulkQuotePaymentEmail({
            quoteNumber: doc.quoteNumber,
            customerName: doc.customerName || 'Customer',
            finalQuantity: doc.finalQuantity || doc.quantity,
            finalTotalAmount: doc.finalTotalAmount,
            ordersUrl: `${baseUrl}/orders`,
          })
          void sendEmailSafe(req.payload, { to: doc.email, subject, html })
        }
        return doc
      },
    ],
  },
}
