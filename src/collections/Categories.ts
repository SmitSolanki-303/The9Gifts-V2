import { slugField, type Where } from 'payload'
import type { CollectionConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'

export const Categories: CollectionConfig = {
  slug: 'categories',
  access: {
    create: adminOnly,
    delete: adminOnly,
    read: () => true,
    update: adminOnly,
  },
  admin: {
    useAsTitle: 'title',
    group: 'Store & Orders',
    defaultColumns: ['title', 'parent', 'displayOrder', 'slug'],
    description: 'Product types & main shop navigation (e.g., Drinkware, Apparel, Gift Hampers).',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'categories',
      index: true,
      admin: {
        description: 'Leave blank for a Main Category. Select a Main Category to make this a Subcategory.',
      },
      filterOptions: ({ id }): Where => {
        if (id) {
          return {
            and: [
              { id: { not_equals: id } },
              { parent: { exists: false } },
            ],
          }
        }
        return { parent: { exists: false } }
      },
    },
    {
      name: 'displayOrder',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        description: 'Lower numbers appear first in menus and filters.',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      admin: {
        description: 'A brief description of this category (used for SEO and page header).',
      },
    },
    {
      name: 'heroImage',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'The banner/hero image for the category page.',
      },
    },
    slugField({
      position: undefined,
    }),
  ],
}
