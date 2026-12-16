import type { CollectionConfig } from 'payload'
import { adminOnly } from '@/access/adminOnly'
import { adminOnlyFieldAccess } from '@/access/adminOnlyFieldAccess'

export const Quotes: CollectionConfig = {
  slug: 'quotes',
  labels: {
    singular: 'B2B Quote',
    plural: 'B2B Quotes',
  },
  admin: {
    group: 'Store & Orders',
    useAsTitle: 'quoteNumber',
    defaultColumns: ['quoteNumber', 'customerName', 'companyName', 'status', 'createdAt'],
  },
  access: {
    read: adminOnly,
    create: () => true, // Allows public submission from the storefront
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
      type: 'tabs',
      tabs: [
        {
          label: 'Inquiry Details',
          fields: [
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
                  admin: { width: '50%' },
                },
              ],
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
      ],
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
        return data
      },
    ],
  },
}
