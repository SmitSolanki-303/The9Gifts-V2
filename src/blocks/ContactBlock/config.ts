import type { Block } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

export const ContactBlock: Block = {
  slug: 'contactBlock',
  interfaceName: 'ContactBlock',
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      defaultValue: 'Get in Touch',
    },
    {
      name: 'subtitle',
      type: 'text',
    },
    {
      name: 'useCentralizedContact',
      type: 'checkbox',
      label: 'Use Centralized Website Settings (Email, Phone, Address)',
      defaultValue: true,
      admin: {
        description:
          'Automatically pulls Email, Phone/WhatsApp, and Address from Settings → Website Settings.',
      },
    },
    {
      name: 'whatsappNumber',
      type: 'text',
      required: false,
      admin: {
        condition: (_, siblingData) => siblingData?.useCentralizedContact === false,
      },
    },
    {
      name: 'emailAddress',
      type: 'text',
      required: false,
      admin: {
        condition: (_, siblingData) => siblingData?.useCentralizedContact === false,
      },
    },
    {
      name: 'physicalAddress',
      type: 'richText',
      admin: {
        condition: (_, siblingData) => siblingData?.useCentralizedContact === false,
      },
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [
            ...rootFeatures,
            HeadingFeature({ enabledHeadingSizes: ['h4'] }),
            FixedToolbarFeature(),
            InlineToolbarFeature(),
          ]
        },
      }),
    },
    {
      name: 'mapIframeUrl',
      type: 'text',
      admin: {
        description: 'Paste the "src" URL from a Google Maps embed iframe.',
      },
    },
    {
      name: 'form',
      type: 'relationship',
      relationTo: 'forms',
      required: true,
    },
    {
      name: 'enableIntro',
      type: 'checkbox',
      label: 'Enable Intro Content above form',
    },
    {
      name: 'introContent',
      type: 'richText',
      admin: {
        condition: (_, { enableIntro }) => Boolean(enableIntro),
      },
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [
            ...rootFeatures,
            HeadingFeature({ enabledHeadingSizes: ['h3', 'h4'] }),
            FixedToolbarFeature(),
            InlineToolbarFeature(),
          ]
        },
      }),
    },
  ],
}
