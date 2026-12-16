import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { Plugin } from 'payload'
import { GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'
import { FixedToolbarFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { ecommercePlugin } from '@payloadcms/plugin-ecommerce'

import { stripeAdapter } from '@payloadcms/plugin-ecommerce/payments/stripe'
import { s3Storage } from '@payloadcms/storage-s3'
import { Page, Product } from '@/payload-types'
import { getServerSideURL } from '@/utilities/getURL'
import { ProductsCollection } from '@/collections/Products'
import { adminOrPublishedStatus } from '@/access/adminOrPublishedStatus'
import { adminOnlyFieldAccess } from '@/access/adminOnlyFieldAccess'
import { customerOnlyFieldAccess } from '@/access/customerOnlyFieldAccess'
import { isAdmin } from '@/access/isAdmin'
import { isDocumentOwner } from '@/access/isDocumentOwner'
import {
  buildAdminFormSubmissionEmail,
  buildContactAutoReplyEmail,
  buildOrderStatusEmail,
  getAdminAlertEmail,
  sendEmailSafe,
} from '@/lib/emails'

const generateTitle: GenerateTitle<Product | Page> = ({ doc }) => {
  return doc?.title ? `${doc.title} | The9Gifts` : 'The9Gifts | Luxury Corporate & Bespoke Gifting'
}

const generateURL: GenerateURL<Product | Page> = ({ doc }) => {
  const url = getServerSideURL()

  return doc?.slug ? `${url}/${doc.slug}` : url
}

export const plugins: Plugin[] = [
  seoPlugin({
    generateTitle,
    generateURL,
  }),
  formBuilderPlugin({
    fields: {
      payment: false,
    },
    formSubmissionOverrides: {
      access: {
        delete: isAdmin,
        read: isAdmin,
        update: isAdmin,
      },
      admin: {
        group: 'Customers & Marketing',
      },
      hooks: {
        afterChange: [
          async ({ doc, operation, req }) => {
            if (operation !== 'create' || !Array.isArray(doc?.submissionData)) return doc
            const fields = doc.submissionData as Array<{ field?: string; value?: string }>
            const emailEntry = fields.find(
              (f) => f.field?.toLowerCase().includes('email') || (f.value && f.value.includes('@')),
            )
            const nameEntry = fields.find((f) => f.field?.toLowerCase().includes('name'))
            const formTitle =
              doc.form && typeof doc.form === 'object' ? doc.form.title : undefined

            if (emailEntry?.value) {
              const { subject, html } = buildContactAutoReplyEmail({
                name: nameEntry?.value,
                formTitle,
              })
              void sendEmailSafe(req.payload, { to: emailEntry.value.trim(), subject, html })
            }

            const adminFormEmail = buildAdminFormSubmissionEmail({ formTitle, fields })
            void sendEmailSafe(req.payload, { to: getAdminAlertEmail(), ...adminFormEmail })
            return doc
          },
        ],
      },
    },
    formOverrides: {
      access: {
        delete: isAdmin,
        read: () => true,
        update: isAdmin,
        create: isAdmin,
      },
      admin: {
        group: 'Customers & Marketing',
      },
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'confirmationMessage') {
            return {
              ...field,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    FixedToolbarFeature(),
                    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
                  ]
                },
              }),
            }
          }
          return field
        })
      },
    },
  }),
  ecommercePlugin({
    access: {
      adminOnlyFieldAccess,
      adminOrPublishedStatus,
      customerOnlyFieldAccess,
      isAdmin,
      isAuthenticated: ({ req }) => Boolean(req?.user),
      isDocumentOwner,
    },
    customers: {
      slug: 'users',
    },
    carts: {
      allowGuestCarts: true,
      cartItemMatcher: ({ existingItem, newItem }) => {
        const productMatch = existingItem.product === newItem.product
        const variantMatch = (existingItem.variant ?? null) === (newItem.variant ?? null)
        const existingCustom = JSON.stringify((existingItem as any).customizationData ?? null)
        const newCustom = JSON.stringify((newItem as any).customizationData ?? null)
        return productMatch && variantMatch && existingCustom === newCustom
      },
      cartsCollectionOverride: ({ defaultCollection }) => ({
        ...defaultCollection,
        admin: {
          ...defaultCollection?.admin,
          hidden: true,
        },
        fields: defaultCollection.fields.map((field) => {
          if ('name' in field && field.name === 'items' && field.type === 'array') {
            return {
              ...field,
              fields: [
                ...field.fields,
                {
                  name: 'customizationData',
                  type: 'json' as const,
                  admin: {
                    description: 'Custom text, uploaded logo, font, placement, and gift wrap options.',
                  },
                },
              ],
            }
          }
          return field
        }),
      }),
    },
    orders: {
      ordersCollectionOverride: ({ defaultCollection }) => ({
        ...defaultCollection,
        admin: {
          ...defaultCollection?.admin,
          group: 'Store & Orders',
          defaultColumns: ['id', 'customerEmail', 'amount', 'fulfillmentStatus', 'paymentStatus', 'createdAt'],
        },
        hooks: {
          ...defaultCollection.hooks,
          afterChange: [
            ...(defaultCollection.hooks?.afterChange || []),
            async ({ doc, previousDoc, req }) => {
              if (doc.fulfillmentStatus && previousDoc?.fulfillmentStatus && doc.fulfillmentStatus !== previousDoc.fulfillmentStatus) {
                let email = doc.customerEmail
                if (!email && doc.orderedBy) {
                  email = typeof doc.orderedBy === 'object' ? doc.orderedBy.email : ''
                }
                if (email) {
                  const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
                  const qs = doc.accessToken
                    ? `?email=${encodeURIComponent(email)}&accessToken=${encodeURIComponent(doc.accessToken)}`
                    : ''
                  const { subject, html } = buildOrderStatusEmail({
                    orderId: doc.id,
                    fulfillmentStatus: doc.fulfillmentStatus,
                    awbNumber: doc.awbNumber,
                    trackingUrl: doc.trackingUrl,
                    orderUrl: `${baseUrl}/orders/${doc.id}${qs}`,
                  })
                  await sendEmailSafe(req.payload, { to: email, subject, html })
                }
              }
              return doc
            }
          ]
        },
        fields: [
          ...defaultCollection.fields.map((field) => {
            if (field.type === 'tabs' && Array.isArray(field.tabs)) {
              return {
                ...field,
                tabs: field.tabs.map((tab, tabIdx) => {
                  if (tabIdx === 0 && Array.isArray(tab.fields)) {
                    const updatedTabFields = tab.fields.map((tf: any) => {
                      if ('name' in tf && tf.name === 'items' && tf.type === 'array') {
                        return {
                          ...tf,
                          fields: [
                            ...tf.fields,
                            {
                              name: 'customizationData',
                              type: 'json' as const,
                              admin: {
                                hidden: true,
                                description:
                                  'Custom text, uploaded logo, font, placement, and gift wrap options.',
                              },
                            },
                          ],
                        }
                      }
                      return tf
                    })
                    return {
                      ...tab,
                      fields: [
                        {
                          name: 'orderItemsPreview',
                          type: 'ui' as const,
                          admin: {
                            disableListColumn: true,
                            components: {
                              Field: '@/components/OrderItemsPreview#OrderItemsPreview',
                            },
                          },
                        },
                        ...updatedTabFields,
                      ],
                    }
                  }
                  return tab
                }),
              }
            }
            return field
          }),
          {
            name: 'orderAmountSummary',
            type: 'ui' as const,
            admin: {
              disableListColumn: true,
              components: {
                Field: '@/components/OrderAmountSummary#OrderAmountSummary',
              },
            },
          },
          {
            type: 'collapsible',
            label: 'Raw Accounting Breakdown (Paise)',
            admin: {
              initCollapsed: true,
            },
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'subtotalAmount', type: 'number', label: 'Subtotal (Paise)', admin: { readOnly: true } },
                  { name: 'discountAmount', type: 'number', label: 'Total Discount (Paise)', admin: { readOnly: true } },
                  { name: 'giftWrapAmount', type: 'number', label: 'Gift Wrap Fee (Paise)', admin: { readOnly: true } },
                  { name: 'shippingAmount', type: 'number', label: 'Shipping Fee (Paise)', admin: { readOnly: true } },
                  { name: 'gstAmount', type: 'number', label: 'GST 18% (Paise)', admin: { readOnly: true } },
                ],
              },
            ],
          },
          {
            name: 'couponCode',
            type: 'text',
            label: 'Applied Coupon Code',
            admin: { position: 'sidebar', readOnly: true },
          },
          {
            name: 'fulfillmentStatus',
            type: 'select',
            options: [
              { label: 'Order Confirmed', value: 'confirmed' },
              { label: 'Artwork / Customization Approved', value: 'artwork_approved' },
              { label: 'In Production & Engraving', value: 'in_production' },
              { label: 'Quality Check & Luxury Packaging', value: 'quality_check' },
              { label: 'Dispatched with Courier', value: 'dispatched' },
              { label: 'Delivered', value: 'delivered' }
            ],
            defaultValue: 'confirmed',
            admin: { position: 'sidebar' }
          },
          {
            type: 'row',
            fields: [
              { name: 'companyName', type: 'text', label: 'B2B Company Name' },
              { name: 'gstin', type: 'text', label: 'GSTIN' },
            ]
          },
          {
            type: 'row',
            fields: [
              { name: 'awbNumber', type: 'text', label: 'Tracking AWB Number' },
              { name: 'trackingUrl', type: 'text', label: 'Courier Tracking URL' },
            ]
          },
          {
            type: 'row',
            fields: [
              {
                name: 'paymentStatus',
                type: 'text',
                label: 'Payment Status',
                admin: { readOnly: true },
              },
              {
                name: 'paymentMethod',
                type: 'text',
                label: 'Payment Mode',
                admin: { readOnly: true },
              },
            ],
          },
          {
            type: 'collapsible',
            label: 'Payment Gateway & Technical IDs',
            admin: {
              position: 'sidebar',
              initCollapsed: true,
            },
            fields: [
              {
                name: 'razorpayOrderId',
                type: 'text',
                index: true,
                admin: { readOnly: true },
              },
              {
                name: 'razorpayPaymentId',
                type: 'text',
                index: true,
                admin: { readOnly: true },
              },
              {
                name: 'accessToken',
                type: 'text',
                unique: true,
                index: true,
                admin: {
                  readOnly: true,
                },
                hooks: {
                  beforeValidate: [
                    ({ value }) => {
                      if (!value) {
                        return crypto.randomUUID()
                      }
                      return value
                    },
                  ],
                },
              },
            ],
          },
        ],
      }),
    },
    payments: {
      paymentMethods: [
        stripeAdapter({
          secretKey: process.env.STRIPE_SECRET_KEY!,
          publishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!,
          webhookSecret: process.env.STRIPE_WEBHOOKS_SIGNING_SECRET!,
        }),
      ],
    },
    addresses: {
      addressesCollectionOverride: ({ defaultCollection }) => ({
        ...defaultCollection,
        admin: {
          ...defaultCollection?.admin,
          hidden: true,
        },
      }),
    },
    transactions: {
      transactionsCollectionOverride: ({ defaultCollection }) => ({
        ...defaultCollection,
        admin: {
          ...defaultCollection?.admin,
          hidden: true,
        },
      }),
    },
    products: {
      productsCollectionOverride: ProductsCollection,
      variants: {
        variantsCollectionOverride: ({ defaultCollection }) => ({
          ...defaultCollection,
          admin: {
            ...defaultCollection?.admin,
            hidden: true,
          },
        }),
        variantTypesCollectionOverride: ({ defaultCollection }) => ({
          ...defaultCollection,
          admin: {
            ...defaultCollection?.admin,
            hidden: true,
          },
        }),
        variantOptionsCollectionOverride: ({ defaultCollection }) => ({
          ...defaultCollection,
          admin: {
            ...defaultCollection?.admin,
            hidden: true,
          },
        }),
      },
    },
    currencies: {
      defaultCurrency: 'INR',
      supportedCurrencies: [
        {
          code: 'INR',
          decimals: 2,
          label: 'Indian Rupee',
          symbol: '₹',
        },
      ],
    },
  }),
  s3Storage({
    collections: {
      media: true,
    },
    bucket: process.env.S3_BUCKET!,
    config: {
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID!,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
      },
      region: process.env.S3_REGION,
      endpoint: process.env.S3_ENDPOINT,
      forcePathStyle: true,
    },
  }),
]
