import type { Block } from 'payload'

export const ClientLogosBlock: Block = {
  slug: 'clientLogosBlock',
  interfaceName: 'ClientLogosBlock',
  fields: [
    {
      name: 'title',
      type: 'text',
      defaultValue: 'Trusted by',
    },
    {
      name: 'logos',
      type: 'array',
      minRows: 1,
      fields: [
        {
          name: 'logo',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'altText',
          type: 'text',
          required: true,
        },
      ],
    },
  ],
}
