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
import { revalidateProduct, revalidateProductDelete } from './hooks/revalidateProduct'

export const ProductsCollection: CollectionOverride = ({ defaultCollection }) => {
  const defaultFields = defaultCollection.fields as Field[]
  const isVariantField = (f: Field) =>
    'name' in f && ['enableVariants', 'variantTypes', 'variants'].includes(String(f.name))

  const corePricingFields = defaultFields.filter((f) => !isVariantField(f))
  const variantFields = defaultFields.filter(isVariantField).map((field) => {
      if ('name' in field && field.name === 'enableVariants') {
        return {
          ...field,
          admin: {
            ...(field.admin || {}),
            description:
              'Enable only for products with standard options like Size (S, M, L) or Color. For custom text or logo uploads, use the Customization tab.',
          },
        } as Field
      }
      return field
    })

  return {
    ...defaultCollection,
    hooks: {
      ...defaultCollection?.hooks,
      afterChange: [...(defaultCollection?.hooks?.afterChange || []), revalidateProduct],
      afterDelete: [...(defaultCollection?.hooks?.afterDelete || []), revalidateProductDelete],
    },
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
      {
        name: 'title',
        label: 'Product Name',
        type: 'text',
        required: true,
      },
      {
        name: 'shortDescription',
        label: 'Card Summary',
        type: 'textarea',
        admin: {
          description: '1–2 lines shown on /shop product cards and search results.',
        },
      },
      {
        type: 'tabs',
        tabs: [
          {
            label: 'Basic Info & Media',
            fields: [
              {
                name: 'gallery',
                label: 'Product Images',
                type: 'array',
                minRows: 1,
                admin: {
                  description: 'First image is used as the main thumbnail on the storefront and in admin lists.',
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
                name: 'description',
                label: 'Full Product Description',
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
                required: false,
              },
              {
                name: 'layout',
                type: 'blocks',
                blocks: [CallToAction, Content, MediaBlock],
                admin: {
                  hidden: true,
                },
              },
            ],
          },
          {
            label: 'Pricing & Stock',
            fields: [
              ...corePricingFields,
              {
                type: 'collapsible',
                label: 'Bulk / Corporate Quantity Discounts',
                admin: {
                  initCollapsed: true,
                },
                fields: [
                  {
                    name: 'enableBulkPricing',
                    type: 'checkbox',
                    defaultValue: false,
                    admin: {
                      description: 'Enable tiered discounts based on order quantity.',
                    },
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
                        },
                      },
                      {
                        name: 'maxQuantity',
                        type: 'number',
                        admin: {
                          description: 'Maximum quantity for this tier (leave blank for unlimited)',
                        },
                      },
                      {
                        name: 'discountPercentage',
                        type: 'number',
                        required: true,
                        admin: {
                          description: 'Percentage discount (e.g. 13 for 13%)',
                        },
                      },
                    ],
                  },
                ],
              },
              ...(variantFields.length > 0
                ? [
                    {
                      type: 'collapsible' as const,
                      label: 'Variants (Size / Color Options)',
                      admin: {
                        initCollapsed: true,
                      },
                      fields: variantFields,
                    },
                  ]
                : []),
              {
                type: 'collapsible',
                label: 'Related Products',
                admin: {
                  initCollapsed: true,
                },
                fields: [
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
              },
            ],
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
                name: 'enableGiftWrap',
                type: 'checkbox',
                defaultValue: false,
                admin: {
                  description:
                    'Allow customers to add Luxury Gift Packaging & Wax-Sealed Note (+₹199) for this product.',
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
                name: 'enableLogoUpload',
                type: 'checkbox',
                defaultValue: false,
                admin: {
                  condition: (data) => Boolean(data?.enableCustomization),
                  description: 'Allow customers to upload a single logo or artwork file.',
                },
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
                type: 'collapsible',
                label: 'Advanced Field Labels & Validation',
                admin: {
                  initCollapsed: true,
                  condition: (data) =>
                    Boolean(
                      data?.enableCustomization &&
                        (data?.enableNameInput || data?.enableLogoUpload),
                    ),
                },
                fields: [
                  {
                    type: 'row',
                    admin: {
                      condition: (data) => Boolean(data?.enableNameInput),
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
                    type: 'row',
                    admin: {
                      condition: (data) => Boolean(data?.enableLogoUpload),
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
                ],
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
                hasGenerateFn: true,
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
        name: 'listingStatus',
        label: 'Stock / Listing Status',
        type: 'select',
        defaultValue: 'active',
        options: [
          { label: 'Active / Available', value: 'active' },
          { label: 'Out of Stock', value: 'out_of_stock' },
          { label: 'Proposed – confirm availability', value: 'proposed' },
        ],
        admin: {
          position: 'sidebar',
        },
      },
      {
        name: 'primaryCta',
        label: 'Storefront Button Mode',
        type: 'select',
        index: true,
        defaultValue: 'add_to_cart',
        options: [
          { label: 'Add to Cart', value: 'add_to_cart' },
          { label: 'Enquiry / Quote', value: 'enquiry_quote' },
          { label: 'Both (Add to Cart + Quote)', value: 'both' },
        ],
        admin: {
          position: 'sidebar',
          description: 'Controls whether this product shows Add to Cart or Enquiry/Quote.',
        },
      },
      {
        type: 'collapsible',
        label: 'Optional B2B & Search Metadata',
        admin: {
          position: 'sidebar',
          initCollapsed: true,
        },
        fields: [
          {
            name: 'moqNote',
            type: 'text',
            admin: {
              description: 'e.g. "Confirm with supplier" or "Min. 25 units"',
            },
          },
          {
            name: 'customisationSummary',
            type: 'text',
            admin: {
              description: 'Short note e.g. "Logo printing; name engraving".',
            },
          },
          {
            name: 'searchTags',
            type: 'text',
            index: true,
            admin: {
              description: 'Comma-separated search keywords (e.g. "executive, pen, gift").',
            },
          },
        ],
      },
      slugField(),
    ],
  }
}
