import type { GlobalConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { revalidateGlobal } from './hooks/revalidateGlobal'

export const WebsiteSettings: GlobalConfig = {
  slug: 'website-settings',
  label: 'Website Settings',
  access: {
    read: () => true,
    update: adminOnly,
  },
  hooks: {
    afterChange: [revalidateGlobal('website-settings')],
  },
  admin: {
    group: 'Website & Content',
    description:
      'Centralized store identity, theme mode, contact details, and Seller GST / Invoice configuration.',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Brand & Theme',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'brandName',
                  type: 'text',
                  label: 'Business / Brand Name',
                  defaultValue: 'The9Gifts',
                  required: true,
                },
                {
                  name: 'brandTagline',
                  type: 'text',
                  label: 'Brand Tagline',
                  defaultValue: 'Bespoke Brilliance',
                },
              ],
            },
            {
              name: 'brandDescription',
              type: 'textarea',
              label: 'Brand Description',
              defaultValue:
                'A private atelier of curated gifts — crafted for presence, ceremony, and lasting memory.',
            },
            {
              name: 'brandLogo',
              type: 'upload',
              relationTo: 'media',
              label: 'Business / Brand Logo',
              admin: {
                description:
                  'Optional custom logo shown in Header, Footer, and Invoices. Falls back to the default monogram if empty.',
              },
            },
            {
              name: 'themeMode',
              type: 'select',
              label: 'Website Theme Mode',
              defaultValue: 'light',
              required: true,
              options: [
                { label: 'Light Mode Only', value: 'light' },
                { label: 'Dark Mode Only', value: 'dark' },
                { label: 'Both (Allow Visitor Toggle)', value: 'both' },
              ],
              admin: {
                description:
                  'Control whether visitors see Light mode, Dark mode, or can switch between both.',
              },
            },
          ],
        },
        {
          label: 'Contact & Address',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'contactEmail',
                  type: 'email',
                  label: 'Primary Contact Email',
                  defaultValue: 'info@the9gifts.com',
                  admin: {
                    description:
                      'Used centrally across Footer, Legal pages, and Admin/Customer references.',
                  },
                },
                {
                  name: 'contactPhone',
                  type: 'text',
                  label: 'Primary Phone Number',
                  admin: {
                    placeholder: '+91 98765 43210',
                  },
                },
                {
                  name: 'whatsappNumber',
                  type: 'text',
                  label: 'WhatsApp Number (Optional)',
                  admin: {
                    placeholder: '+91 98765 43210',
                  },
                },
              ],
            },
            {
              name: 'businessAddress',
              type: 'textarea',
              label: 'Business / Studio Address',
              defaultValue: 'Mumbai, Maharashtra, India',
            },
          ],
        },
        {
          label: 'Seller GST & Invoice',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'sellerLegalName',
                  type: 'text',
                  label: 'Seller Legal Business Name',
                  defaultValue: 'The9Gifts Private Atelier',
                  admin: {
                    description: 'Printed as the supplier name on Tax & Proforma PDF Invoices.',
                  },
                },
                {
                  name: 'sellerGstin',
                  type: 'text',
                  label: 'Seller GSTIN (15-digit)',
                  defaultValue: '27AABCT0000A1Z5',
                  admin: {
                    description: 'Printed on Tax & Proforma PDF Invoices.',
                  },
                },
              ],
            },
            {
              name: 'sellerAddress',
              type: 'textarea',
              label: 'Registered Seller GST Address',
              defaultValue: 'Mumbai, Maharashtra, India',
              admin: {
                description: 'Printed on Tax & Proforma PDF Invoices.',
              },
            },
            {
              name: 'sellerHomeState',
              type: 'select',
              label: 'Seller Home State (for CGST/SGST vs IGST)',
              defaultValue: 'Maharashtra',
              options: [
                'Andhra Pradesh',
                'Arunachal Pradesh',
                'Assam',
                'Bihar',
                'Chhattisgarh',
                'Delhi',
                'Goa',
                'Gujarat',
                'Haryana',
                'Himachal Pradesh',
                'Jammu and Kashmir',
                'Jharkhand',
                'Karnataka',
                'Kerala',
                'Madhya Pradesh',
                'Maharashtra',
                'Manipur',
                'Meghalaya',
                'Mizoram',
                'Nagaland',
                'Odisha',
                'Punjab',
                'Rajasthan',
                'Sikkim',
                'Tamil Nadu',
                'Telangana',
                'Tripura',
                'Uttar Pradesh',
                'Uttarakhand',
                'West Bengal',
              ].map((s) => ({ label: s, value: s })),
              admin: {
                description:
                  'Orders shipped to this state use CGST (9%) + SGST (9%); other states use IGST (18%).',
              },
            },
          ],
        },
      ],
    },
  ],
}
