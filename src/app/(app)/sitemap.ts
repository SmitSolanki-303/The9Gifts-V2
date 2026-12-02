import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_SERVER_URL ||
    (process.env.NEXT_PUBLIC_VERCEL_URL
      ? `https://${process.env.NEXT_PUBLIC_VERCEL_URL}`
      : 'http://localhost:3000')

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/shop`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/find-order`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/privacy-policy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/terms-of-service`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/refund-policy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/shipping-policy`, changeFrequency: 'yearly', priority: 0.3 },
  ]

  try {
    const payload = await getPayload({ config: configPromise })

    const [productsRes, pagesRes] = await Promise.all([
      payload.find({
        collection: 'products',
        where: { _status: { equals: 'published' } },
        select: { slug: true, updatedAt: true },
        limit: 1000,
      }),
      payload.find({
        collection: 'pages',
        where: { _status: { equals: 'published' } },
        select: { slug: true, updatedAt: true },
        limit: 500,
      }),
    ])

    const productRoutes: MetadataRoute.Sitemap = (productsRes.docs || [])
      .filter((p) => Boolean(p.slug))
      .map((p) => ({
        url: `${baseUrl}/products/${p.slug}`,
        lastModified: p.updatedAt ? new Date(p.updatedAt) : undefined,
        changeFrequency: 'weekly',
        priority: 0.8,
      }))

    const pageRoutes: MetadataRoute.Sitemap = (pagesRes.docs || [])
      .filter((p) => Boolean(p.slug) && p.slug !== 'home')
      .map((p) => ({
        url: `${baseUrl}/${p.slug}`,
        lastModified: p.updatedAt ? new Date(p.updatedAt) : undefined,
        changeFrequency: 'monthly',
        priority: 0.6,
      }))

    return [...staticRoutes, ...productRoutes, ...pageRoutes]
  } catch {
    return staticRoutes
  }
}
