import type { Metadata } from 'next'

const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  description:
    'A private atelier of curated gifts — bespoke corporate gifting, hampers, and custom merchandise crafted for lasting memory.',
  images: [
    {
      url: '/opengraph-image',
      width: 1200,
      height: 630,
      alt: 'The9Gifts — Bespoke Corporate Gifting & Custom Merchandise',
    },
  ],
  siteName: 'The9Gifts',
  title: 'The9Gifts | Premium Corporate Gifting & Custom Merchandise',
}

export const mergeOpenGraph = (og?: Partial<Metadata['openGraph']>): Metadata['openGraph'] => {
  return {
    ...defaultOpenGraph,
    ...og,
    images: og?.images ? og.images : defaultOpenGraph.images,
  }
}
