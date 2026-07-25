import type { Block } from 'payload'

export const CategoriesBlock: Block = {
  slug: 'categoriesBlock',
  interfaceName: 'CategoriesBlock',
  fields: [
    {
      name: 'title',
      type: 'text',
      defaultValue: 'Shop by Category',
    },
  ],
}
