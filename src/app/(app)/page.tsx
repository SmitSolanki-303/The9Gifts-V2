import { RenderBlocks } from '@/blocks/RenderBlocks'
import { homeStaticData } from '@/endpoints/seed/home-static'
import { RenderHero } from '@/heros/RenderHero'
import type { Page } from '@/payload-types'
import { generateMeta } from '@/utilities/generateMeta'
import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { unstable_cache } from 'next/cache'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import { cache } from 'react'

export const revalidate = 3600

export default async function HomePage() {
  const page = await queryHomePage()

  if (!page) {
    return null
  }

  return (
    <>
      <RenderHero {...page.hero} />
      <RenderBlocks blocks={page.layout} />
    </>
  )
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await queryHomePage()
  const meta = await generateMeta({ doc: page })

  return {
    ...meta,
    title: meta.title || 'The9Gifts | Bespoke Printed Products & Hampers',
    description:
      meta.description ||
      'The9Gifts offers premium customizable printed products and bespoke gift hampers for special occasions, corporate gifting, and festive celebrations.',
  }
}

const getCachedHomePage = unstable_cache(
  async () => {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'pages',
      draft: false,
      limit: 1,
      depth: 2,
      overrideAccess: false,
      pagination: false,
      where: {
        and: [{ slug: { equals: 'home' } }, { _status: { equals: 'published' as const } }],
      },
    })
    return result.docs?.[0] || null
  },
  ['page_home'],
  { tags: ['page_home', 'pages'], revalidate: 3600 },
)

const queryHomePage = cache(async (): Promise<Page> => {
  const { isEnabled: draft } = await draftMode()

  try {
    if (!draft) {
      return (await getCachedHomePage()) || (homeStaticData() as Page)
    }

    const payload = await getPayload({ config: configPromise })

    const result = await payload.find({
      collection: 'pages',
      draft,
      limit: 1,
      depth: 2,
      overrideAccess: draft,
      pagination: false,
      where: {
        slug: { equals: 'home' },
      },
    })

    return result.docs?.[0] || (homeStaticData() as Page)
  } catch {
    return homeStaticData() as Page
  }
})
