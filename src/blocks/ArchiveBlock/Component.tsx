import type { ArchiveBlock as ArchiveBlockProps, Product } from '@/payload-types'

import { RichText } from '@/components/RichText'
import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { DefaultDocumentIDType, getPayload } from 'payload'
import React from 'react'

import { CollectionArchive } from '@/components/CollectionArchive'

const getCachedArchiveProducts = (categoryKey: string, flattenedCategories: (string | number)[], limit: number) =>
  unstable_cache(
    async () => {
      const payload = await getPayload({ config: configPromise })
      const fetchedProducts = await payload.find({
        collection: 'products',
        depth: 1,
        limit,
        ...(flattenedCategories.length > 0
          ? {
              where: {
                categories: {
                  in: flattenedCategories,
                },
              },
            }
          : {}),
      })
      return fetchedProducts.docs
    },
    [`archive_products_${categoryKey}_${limit}`],
    { tags: ['products'], revalidate: 3600 },
  )()

export const ArchiveBlock: React.FC<
  ArchiveBlockProps & {
    id?: DefaultDocumentIDType
    className?: string
  }
> = async (props) => {
  const { id, categories, introContent, limit: limitFromProps, populateBy, selectedDocs } = props

  const limit = limitFromProps || 3

  let posts: Product[] = []

  if (populateBy === 'collection') {
    const flattenedCategories =
      categories?.map((category) => {
        if (typeof category === 'object') return category.id
        else return category
      }) || []

    const categoryKey = flattenedCategories.length > 0 ? flattenedCategories.join(',') : 'all'
    posts = await getCachedArchiveProducts(categoryKey, flattenedCategories, limit)
  } else {
    if (selectedDocs?.length) {
      const filteredSelectedPosts = selectedDocs.map((post) => {
        if (typeof post.value === 'object') return post.value
      }) as Product[]

      posts = filteredSelectedPosts
    }
  }

  return (
    <section className="w-full" id={`block-${id}`}>
      <div className="container mx-auto">
        <div className="w-full">
          {introContent && (
            <div className="mb-16">
              <RichText className="ml-0 max-w-3xl" data={introContent} enableGutter={false} />
            </div>
          )}
          <CollectionArchive posts={posts} />
        </div>
      </div>
    </section>
  )
}
