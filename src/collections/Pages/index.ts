import type { CollectionConfig } from 'payload'

import { Banner } from '@/blocks/Banner/config'
import { Carousel } from '@/blocks/Carousel/config'
import { ThreeItemGrid } from '@/blocks/ThreeItemGrid/config'
import { generatePreviewPath } from '@/utilities/generatePreviewPath'
import { adminOnly } from '@/access/adminOnly'
import { Archive } from '@/blocks/ArchiveBlock/config'
import { CallToAction } from '@/blocks/CallToAction/config'
import { Content } from '@/blocks/Content/config'
import { FormBlock } from '@/blocks/Form/config'
import { MediaBlock } from '@/blocks/MediaBlock/config'
import { Faq } from '@/blocks/Faq/config'
import { Feature } from '@/blocks/Feature/config'
import { EcomHero } from '@/blocks/EcomHero/config'
import { Occasions } from '@/blocks/Occasions/config'
import { PromoSlider } from '@/blocks/PromoSlider/config'
import { Testimonials } from '@/blocks/Testimonials/config'
import { MarqueeBlock } from '@/blocks/MarqueeBlock/config'
import { ProcessStepsBlock } from '@/blocks/ProcessStepsBlock/config'
import { TabbedProductGridBlock } from '@/blocks/TabbedProductGridBlock/config'
import { SplitPromoBlock } from '@/blocks/SplitPromoBlock/config'
import { ClientLogosBlock } from '@/blocks/ClientLogosBlock/config'
import { ContactBlock } from '@/blocks/ContactBlock/config'
import { FounderBlock } from '@/blocks/FounderBlock/config'
import { TimelineBlock } from '@/blocks/TimelineBlock/config'
import { StatsBlock } from '@/blocks/StatsBlock/config'
import { CategoriesBlock } from '@/blocks/CategoriesBlock/config'
import { hero } from '@/fields/hero'
import { slugField } from 'payload'
import { adminOrPublishedStatus } from '@/access/adminOrPublishedStatus'
import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'
import { revalidatePage, revalidateDelete } from './hooks/revalidatePage'

export const Pages: CollectionConfig = {
  slug: 'pages',
  access: {
    create: adminOnly,
    delete: adminOnly,
    read: adminOrPublishedStatus,
    update: adminOnly,
  },
  admin: {
    group: 'Website & Content',
    defaultColumns: ['title', 'slug', 'updatedAt'],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'pages',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'pages',
        req,
      }),
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'publishedOn',
      type: 'date',
      admin: {
        readOnly: true,
        date: {
          pickerAppearance: 'dayAndTime',
        },
        position: 'sidebar',
      },
      hooks: {
        beforeChange: [
          ({ siblingData, value }) => {
            if (siblingData._status === 'published' && !value) {
              return new Date()
            }
            return value
          },
        ],
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [
            {
              name: 'layout',
              type: 'blocks',
              blocks: [
                CallToAction,
                Content,
                MediaBlock,
                Archive,
                Carousel,
                ThreeItemGrid,
                Banner,
                FormBlock,
                Faq,
                Feature,
                EcomHero,
                Occasions,
                PromoSlider,
                Testimonials,
                MarqueeBlock,
                ProcessStepsBlock,
                TabbedProductGridBlock,
                SplitPromoBlock,
                ClientLogosBlock,
                ContactBlock,
                FounderBlock,
                TimelineBlock,
                StatsBlock,
                CategoriesBlock,
              ],
              required: true,
            },
          ],
          label: 'Content',
        },
        {
          fields: [hero],
          label: 'Optional Page Header',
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
    slugField(),
  ],
  hooks: {
    afterChange: [revalidatePage],
    afterDelete: [revalidateDelete],
  },
  versions: {
    drafts: {
      autosave: true,
    },
    maxPerDoc: 50,
  },
}
