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
      type: 'row',
      fields: [
        {
          name: 'customerName',
          type: 'text',
          required: true,
        },
        {
          name: 'companyName',
          type: 'text',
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
        },
        {
          name: 'phone',
          type: 'text',
          required: true,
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
        },
        {
          name: 'quantity',
          type: 'number',
          required: true,
          min: 1,
        },
      ],
    },
    {
      name: 'budgetPerUnit',
      type: 'number',
      admin: {
        description: 'Estimated budget per unit in INR (optional)',
      },
    },
    {
      name: 'targetDeliveryDate',
      type: 'date',
    },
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
    {
      name: 'internalNotes',
      type: 'textarea',
      access: {
        read: adminOnlyFieldAccess,
        update: adminOnlyFieldAccess,
      },
      admin: {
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
