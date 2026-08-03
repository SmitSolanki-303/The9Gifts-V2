import type { Block } from 'payload'

export const MarqueeBlock: Block = {
  slug: 'marqueeBlock',
  interfaceName: 'MarqueeBlock',
  labels: {
    singular: 'Marquee Block',
    plural: 'Marquee Blocks',
  },
  fields: [
    {
      name: 'type',
      type: 'select',
      defaultValue: 'text',
      required: true,
      options: [
        {
          label: 'Text Marquee (Scrolling Announcements / Highlights)',
          value: 'text',
        },
        {
          label: 'Icon / Partner Logo Marquee (Partner & Client Logos)',
          value: 'logos',
        },
      ],
      admin: {
        description: 'Choose whether this marquee displays scrolling text or partner company logos.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'theme',
          type: 'select',
          defaultValue: 'accent',
          options: [
            { label: 'Subtle Accent', value: 'accent' },
            { label: 'Clean Background', value: 'background' },
            { label: 'Muted Contrast', value: 'muted' },
            { label: 'Primary Brand Dark', value: 'primary' },
          ],
          admin: {
            width: '33%',
            description: 'Background color theme for the marquee strip.',
          },
        },
        {
          name: 'speed',
          type: 'select',
          defaultValue: 'normal',
          options: [
            { label: 'Slow (Relaxed & Luxury)', value: 'slow' },
            { label: 'Normal', value: 'normal' },
            { label: 'Fast', value: 'fast' },
          ],
          admin: {
            width: '33%',
            description: 'Scroll speed of the marquee animation.',
          },
        },
        {
          name: 'pauseOnHover',
          type: 'checkbox',
          defaultValue: true,
          label: 'Pause animation when hovering',
          admin: {
            width: '34%',
          },
        },
      ],
    },
    // --- TEXT MARQUEE FIELDS ---
    {
      name: 'items',
      type: 'array',
      label: 'Marquee Text Items',
      minRows: 1,
      admin: {
        condition: (_, siblingData) => !siblingData?.type || siblingData?.type === 'text',
        description: 'Add phrases, value propositions, or announcements to scroll continuously.',
      },
      fields: [
        {
          name: 'text',
          type: 'text',
          required: true,
          admin: {
            placeholder: 'e.g. Bespoke Corporate Gifting · Handcrafted Luxury · Pan-India Delivery',
          },
        },
        {
          name: 'link',
          type: 'text',
          admin: {
            placeholder: 'Optional URL (e.g. /shop or /contact)',
          },
        },
      ],
    },
    // --- LOGO / ICON MARQUEE FIELDS ---
    {
      name: 'title',
      type: 'text',
      label: 'Optional Section Title',
      admin: {
        condition: (_, siblingData) => siblingData?.type === 'logos',
        placeholder: 'e.g. Trusted by Leading Brands & Corporations',
        description: 'Optional heading displayed above the scrolling logos.',
      },
    },
    {
      name: 'logos',
      type: 'array',
      label: 'Partner / Client Logos',
      minRows: 2,
      admin: {
        condition: (_, siblingData) => siblingData?.type === 'logos',
        description: 'Upload logos of your partner companies or corporate clients.',
      },
      labels: {
        singular: 'Partner Logo',
        plural: 'Partner Logos',
      },
      fields: [
        {
          name: 'logo',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'name',
          type: 'text',
          label: 'Company / Partner Name',
          required: true,
          admin: {
            placeholder: 'e.g. Google, Tata, Microsoft',
          },
        },
        {
          name: 'link',
          type: 'text',
          label: 'Optional Website Link',
          admin: {
            placeholder: 'https://...',
          },
        },
      ],
    },
  ],
}
