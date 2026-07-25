import type { Block } from 'payload'

export const FounderBlock: Block = {
  slug: 'founderBlock',
  interfaceName: 'FounderBlock',
  fields: [
    {
      name: 'eyebrow',
      type: 'text',
      defaultValue: 'Meet The Founder',
    },
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'role',
      type: 'text',
      required: true,
      defaultValue: 'Founder & CEO',
    },
    {
      name: 'quote',
      type: 'textarea',
      required: true,
    },
    {
      name: 'bio',
      type: 'textarea',
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
    {
      name: 'imagePosition',
      type: 'select',
      defaultValue: 'left',
      options: [
        { label: 'Left', value: 'left' },
        { label: 'Right', value: 'right' },
      ],
    },
  ],
}
