import type { Metadata } from 'next'

import type { Page, Product } from '../payload-types'

import { getServerSideURL } from './getURL'
import { mergeOpenGraph } from './mergeOpenGraph'

export const generateMeta = async (args: { doc: Page | Product }): Promise<Metadata> => {
  const { doc } = args || {}

  const serverUrl = getServerSideURL()
  const ogImage =
    typeof doc?.meta?.image === 'object' &&
    doc.meta.image !== null &&
    'url' in doc.meta.image &&
    doc.meta.image.url
      ? doc.meta.image.url.startsWith('http')
        ? doc.meta.image.url
        : `${serverUrl}${doc.meta.image.url}`
      : undefined

  const rawTitle = doc?.meta?.title || doc?.title || 'The9Gifts'
  const title = rawTitle.replace(/\s*\|\s*the\s*9\s*gifts\s*$/i, '').trim() || 'The9Gifts'
  const description =
    doc?.meta?.description ||
    'A private atelier of curated gifts — bespoke corporate gifting, hampers, and custom merchandise.'

  return {
    description,
    openGraph: mergeOpenGraph({
      description,
      images: ogImage
        ? [
            {
              url: ogImage,
              alt: title,
            },
          ]
        : undefined,
      title,
      url: Array.isArray(doc?.slug) ? `/${doc.slug.join('/')}` : doc?.slug ? `/${doc.slug}` : '/',
    }),
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage || '/opengraph-image'],
    },
    title,
  }
}
