import { CallToAction } from '@/blocks/CallToAction/config'
import { Content } from '@/blocks/Content/config'
import { MediaBlock } from '@/blocks/MediaBlock/config'
import { slugField } from 'payload'
import { generatePreviewPath } from '@/utilities/generatePreviewPath'
import { CollectionOverride } from '@payloadcms/plugin-ecommerce/types'
import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'
import {
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import { DefaultDocumentIDType, Where, Field } from 'payload'

export const ProductsCollection: CollectionOverride = ({ defaultCollection }) => ({
  ...defaultCollection,
  admin: {
    ...defaultCollection?.admin,
    group: 'Store & Orders',
    defaultColumns: ['title', 'gallery', 'categories', 'primaryCta', 'listingStatus', '_status'],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'products',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'products',
        req,
      }),
    useAsTitle: 'title',
  },
  defaultPopulate: {
    ...defaultCollection?.defaultPopulate,
    title: true,
    slug: true,
    variantOptions: true,
    variants: true,
    enableVariants: true,
    gallery: true,
    priceInINR: true,
    inventory: true,
    shortDescription: true,
    primaryCta: true,
    listingStatus: true,
    moqNote: true,
    categories: true,
    meta: true,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'shortDescription',
      type: 'textarea',
      admin: {
        description: 'Concise catalogue summary shown on product cards, search results, and PDP.',
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [
            {
              name: 'description',
              type: 'richText',
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
                    FixedToolbarFeature(),
                    InlineToolbarFeature(),
                    HorizontalRuleFeature(),
                  ]
                },
              }),
              label: false,
              required: false,
            },
            {
              name: 'gallery',
              label: 'Image',
              type: 'array',
              minRows: 1,
              admin: {
                components: {
                  Cell: '@/components/ProductThumbnailCell#ProductThumbnailCell',
                },
              },
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  required: true,
                },
                {
                  name: 'variantOption',
                  type: 'relationship',
                  relationTo: 'variantOptions',
                  admin: {
                    condition: (data) => {
                      return data?.enableVariants === true && data?.variantTypes?.length > 0
                    },
                  },
                  filterOptions: ({ data }) => {
                    if (data?.enableVariants && data?.variantTypes?.length) {
                      const variantTypeIDs = data.variantTypes.map((item: any) => {
                        if (typeof item === 'object' && item?.id) {
                          return item.id
                        }
                        return item
                      }) as DefaultDocumentIDType[]

                      if (variantTypeIDs.length === 0)
                        return {
                          variantType: {
                            in: [],
                          },
                        }

                      const query: Where = {
                        variantType: {
                          in: variantTypeIDs,
                        },
                      }

                      return query
                    }

                    return {
                      variantType: {
                        in: [],
                      },
                    }
                  },
                },
              ],
            },

            {
              name: 'layout',
              type: 'blocks',
              blocks: [CallToAction, Content, MediaBlock],
            },
          ],
          label: 'Content',
        },
        {
          fields: [
            ...(defaultCollection.fields.map((field) => {
              if ('name' in field && field.name === 'enableVariants') {
                return {
                  ...field,
                  admin: {
                    ...(field.admin || {}),
                    description:
                      'Enable this for products with standard options like Size (S, M, L) or Color. Do NOT use this for custom name printing or file uploads (use the Customization tab instead).',
                  },
                } as any
              }
              return field
            }) as Field[]),
            {
              name: 'enableBulkPricing',
              type: 'checkbox',
              defaultValue: false,
              admin: {
                description: 'Enable tiered discounts based on order quantity.',
              }
            },
            {
              name: 'bulkPricingTiers',
              type: 'array',
              admin: {
                condition: (data) => Boolean(data?.enableBulkPricing),
              },
              fields: [
                {
                  name: 'minQuantity',
                  type: 'number',
                  required: true,
                  admin: {
                    description: 'Minimum quantity to trigger this discount (e.g. 11)',
                  }
                },
                {
                  name: 'maxQuantity',
                  type: 'number',
                  admin: {
                    description: 'Maximum quantity for this tier (leave blank for unlimited)',
                  }
                },
                {
                  name: 'discountPercentage',
                  type: 'number',
                  required: true,
                  admin: {
                    description: 'Percentage discount (e.g. 13 for 13%)',
                  }
                }
              ]
            },
            {
              name: 'relatedProducts',
              type: 'relationship',
              filterOptions: ({ id }) => {
                if (id) {
                  return {
                    id: {
                      not_in: [id],
                    },
                  }
                }

                // ID comes back as undefined during seeding so we need to handle that case
                return {
                  id: {
                    exists: true,
                  },
                }
              },
              hasMany: true,
              relationTo: 'products',
            },
          ],
          label: 'Product Details',
        },
        {
          label: 'Customization',
          fields: [
            {
              name: 'enableCustomization',
              type: 'checkbox',
              defaultValue: false,
              admin: {
                description:
                  'Enable custom printing, engraving, or logo upload options on this product page.',
              },
            },
            {
              name: 'enableNameInput',
              type: 'checkbox',
              defaultValue: false,
              admin: {
                condition: (data) => Boolean(data?.enableCustomization),
                description: 'Allow customers to enter a single custom name or engraving text.',
              },
            },
            {
              type: 'row',
              admin: {
                condition: (data) => Boolean(data?.enableCustomization && data?.enableNameInput),
              },
              fields: [
                {
                  name: 'nameInputLabel',
                  type: 'text',
                  defaultValue: 'Enter Name / Custom Text',
                  admin: { width: '50%' },
                },
                {
                  name: 'nameInputMaxLength',
                  type: 'number',
                  defaultValue: 50,
                  admin: { width: '25%' },
                },
                {
                  name: 'nameInputRequired',
                  type: 'checkbox',
                  defaultValue: false,
                  admin: { width: '25%' },
                },
              ],
            },
            {
              name: 'enableLogoUpload',
              type: 'checkbox',
              defaultValue: false,
              admin: {
                condition: (data) => Boolean(data?.enableCustomization),
                description: 'Allow customers to upload a single logo or artwork file.',
              },
            },
            {
              type: 'row',
              admin: {
                condition: (data) => Boolean(data?.enableCustomization && data?.enableLogoUpload),
              },
              fields: [
                {
                  name: 'logoUploadLabel',
                  type: 'text',
                  defaultValue: 'Upload Logo / Artwork',
                  admin: { width: '75%' },
                },
                {
                  name: 'logoUploadRequired',
                  type: 'checkbox',
                  defaultValue: false,
                  admin: { width: '25%' },
                },
              ],
            },
            {
              name: 'enableFontAndPlacement',
              type: 'checkbox',
              defaultValue: false,
              admin: {
                condition: (data) => Boolean(data?.enableCustomization),
                description:
                  'Show Font Style and Logo/Text Placement selectors on the product page.',
              },
            },
            {
              name: 'enableGiftWrap',
              type: 'checkbox',
              defaultValue: false,
              admin: {
                description:
                  'Allow customers to add Luxury Gift Packaging & Wax-Sealed Note (+₹199) for this product.',
              },
            },
          ],
        },
        {
          name: 'meta',
          label: 'SEO',
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({
              hasGenerateFn: true,
            }),
            MetaImageField({
              relationTo: 'media',
            }),

            MetaDescriptionField({}),
            PreviewField({
              // if the `generateUrl` function is configured
              hasGenerateFn: true,

              // field paths to match the target field for data
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    {
      name: 'categories',
      type: 'relationship',
      admin: {
        position: 'sidebar',
        sortOptions: 'title',
      },
      hasMany: true,
      relationTo: 'categories',
    },
    {
      name: 'occasions',
      type: 'relationship',
      admin: {
        position: 'sidebar',
        sortOptions: 'title',
      },
      hasMany: true,
      relationTo: 'occasions',
    },
    {
      name: 'primaryCta',
      type: 'select',
      defaultValue: 'add_to_cart',
      options: [
        { label: 'Enquiry / Quote', value: 'enquiry_quote' },
        { label: 'Add to Cart', value: 'add_to_cart' },
        { label: 'Both (Add to Cart + Quote)', value: 'both' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Controls whether this product shows Enquiry/Quote or Add to Cart on the storefront.',
      },
    },
    {
      name: 'listingStatus',
      type: 'select',
      defaultValue: 'active',
      options: [
        { label: 'Proposed – confirm availability', value: 'proposed' },
        { label: 'Active / Available', value: 'active' },
        { label: 'Out of Stock', value: 'out_of_stock' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'moqNote',
      type: 'text',
      admin: {
        position: 'sidebar',
        description: 'e.g. "Confirm with supplier" or "Min. 25 units"',
      },
    },
    {
      name: 'customisationSummary',
      type: 'text',
      admin: {
        position: 'sidebar',
        description: 'Summary of customisation options (e.g. "Logo printing; name engraving").',
      },
    },
    {
      name: 'searchTags',
      type: 'text',
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Comma-separated search keywords (e.g. "executive, pen, client gift").',
      },
    },
    slugField(),
  ],
})
