import type { Media, Product } from '@/payload-types'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { GridTileImage } from '@/components/Grid/tile'
import { Gallery } from '@/components/product/Gallery'
import { ProductDescription } from '@/components/product/ProductDescription'
import { CrossSellBlock } from '@/components/CrossSellBlock'
import { ProductReviews } from '@/components/ProductReviews'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { unstable_cache } from 'next/cache'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React, { cache, Suspense } from 'react'
import { Button } from '@/components/ui/button'
import { ChevronLeftIcon } from 'lucide-react'
import { Metadata } from 'next'

export const revalidate = 3600

export async function generateStaticParams() {
  try {
    const payload = await getPayload({ config: configPromise })
    const products = await payload.find({
      collection: 'products',
      draft: false,
      limit: 200,
      overrideAccess: false,
      pagination: false,
      where: { _status: { equals: 'published' } },
      select: { slug: true },
    })

    return products.docs
      .filter((doc) => Boolean(doc.slug))
      .map((doc) => ({ slug: doc.slug! }))
  } catch {
    return []
  }
}

type Args = {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const product = await queryProductBySlug({ slug })

  if (!product) return notFound()

  const gallery = product.gallery?.filter((item) => typeof item.image === 'object') || []

  const metaImage = typeof product.meta?.image === 'object' ? product.meta?.image : undefined
  const canIndex = product._status === 'published'

  const seoImage = metaImage || (gallery.length ? (gallery[0]?.image as Media) : undefined)

  return {
    description: product.meta?.description || '',
    openGraph: seoImage?.url
      ? {
          images: [
            {
              alt: seoImage?.alt || undefined,
              height: seoImage.height!,
              url: seoImage?.url,
              width: seoImage.width!,
            },
          ],
        }
      : null,
    robots: {
      follow: canIndex,
      googleBot: {
        follow: canIndex,
        index: canIndex,
      },
      index: canIndex,
    },
    title:
      (product.meta?.title || product.title || 'Product')
        .replace(/\s*\|\s*the\s*9\s*gifts\s*$/i, '')
        .trim() || product.title,
  }
}

export default async function ProductPage({ params }: Args) {
  const { slug } = await params
  const product = await queryProductBySlug({ slug })

  if (!product) return notFound()

  const gallery =
    product.gallery
      ?.filter((item) => typeof item.image === 'object')
      .map((item) => ({
        ...item,
        image: item.image as Media,
      })) || []

  const metaImage = typeof product.meta?.image === 'object' ? product.meta?.image : undefined
  const hasStock = product.enableVariants
    ? product?.variants?.docs?.some((variant) => {
        if (typeof variant !== 'object') return false
        return variant.inventory && variant?.inventory > 0
      })
    : product.inventory! > 0

  let price = product.priceInINR

  if (product.enableVariants && product?.variants?.docs?.length) {
    price = product?.variants?.docs?.reduce((acc, variant) => {
      if (typeof variant === 'object' && variant?.priceInINR && acc && variant?.priceInINR > acc) {
        return variant.priceInINR
      }
      return acc
    }, price)
  }

  const productJsonLd = {
    name: product.title,
    '@context': 'https://schema.org',
    '@type': 'Product',
    description: product.description,
    image: metaImage?.url,
    offers: {
      '@type': 'AggregateOffer',
      availability: hasStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      price: typeof price === 'number' ? price / 100 : undefined,
      priceCurrency: 'INR',
    },
  }

  const relatedProducts =
    product.relatedProducts?.filter((relatedProduct) => typeof relatedProduct === 'object') ?? []

  const reviews = await queryApprovedReviews(product.id)
  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum: number, r: any) => sum + (Number(r.rating) || 0), 0) / reviews.length
      : 0

  return (
    <React.Fragment>
      <script
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd),
        }}
        type="application/ld+json"
      />
      <section className="border-b border-border/60 bg-muted/20">
        <div className="container mx-auto px-4 py-3.5">
          <div>
            <nav
              aria-label="Breadcrumb"
              className="text-xs uppercase tracking-widest flex items-center gap-2 text-muted-foreground flex-wrap"
            >
              <Link href="/" className="hover:text-foreground transition-colors">
                Home
              </Link>
              <span>/</span>
              <Link href="/shop" className="hover:text-foreground transition-colors">
                Shop
              </Link>
              <span>/</span>
              {product.categories &&
              product.categories.length > 0 &&
              typeof product.categories[0] === 'object' ? (
                <>
                  <Link
                    href={`/shop?category=${product.categories[0].id}`}
                    className="hover:text-foreground transition-colors"
                  >
                    {product.categories[0].title}
                  </Link>
                  <span>/</span>
                </>
              ) : null}
              <span className="text-foreground font-semibold truncate max-w-[220px] md:max-w-none">
                {product.title}
              </span>
            </nav>
          </div>
        </div>
      </section>

      <section className="pt-8 md:pt-12 pb-16">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-14 items-start">
            <div className="w-full basis-full lg:basis-1/2 lg:sticky lg:top-24">
              <Suspense
                fallback={
                  <div className="relative aspect-square md:aspect-[4/5] w-full bg-muted/40 rounded-none animate-pulse" />
                }
              >
                {Boolean(gallery?.length) ? (
                  <Gallery gallery={gallery} />
                ) : (
                  <div className="relative aspect-square md:aspect-[4/5] w-full bg-muted/30 border border-border rounded-none flex items-center justify-center">
                    <div className="text-muted-foreground/50 text-xs uppercase tracking-widest font-semibold flex flex-col items-center gap-2">
                      No Image Provided
                    </div>
                  </div>
                )}
              </Suspense>
            </div>

            <div className="w-full basis-full lg:basis-1/2 py-0 lg:py-1">
              <ProductDescription
                product={product}
                reviewCount={reviews.length}
                averageRating={averageRating}
              />
            </div>
          </div>
        </div>
      </section>

      {product.layout?.length ? <RenderBlocks blocks={product.layout} /> : <></>}

      <section className="pb-16">
        <div className="container mx-auto px-4">
          <div className="space-y-12">
            {relatedProducts.length > 0 && (
              <div className="border-t border-border pt-12">
                <CrossSellBlock products={relatedProducts as Product[]} />
              </div>
            )}
            <div id="reviews" className="border-t border-border pt-12">
              <ProductReviews productId={product.id} reviews={reviews} />
            </div>
          </div>
        </div>
      </section>
    </React.Fragment>
  )
}

const queryApprovedReviews = (productId: number | string) =>
  unstable_cache(
    async () => {
      const payload = await getPayload({ config: configPromise })
      const reviewsRes = await payload.find({
        collection: 'reviews',
        where: {
          and: [{ product: { equals: productId } }, { isApproved: { equals: true } }],
        },
        limit: 100,
        sort: '-createdAt',
      })
      return reviewsRes.docs || []
    },
    [`reviews_${productId}`],
    { tags: [`reviews_${productId}`, 'reviews'], revalidate: 3600 },
  )()

const getCachedProductBySlug = (slug: string) =>
  unstable_cache(
    async () => {
      const payload = await getPayload({ config: configPromise })
      const result = await payload.find({
        collection: 'products',
        depth: 2,
        draft: false,
        limit: 1,
        overrideAccess: false,
        pagination: false,
        where: {
          and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }],
        },
        populate: {
          variants: {
            title: true,
            priceInINR: true,
            inventory: true,
            options: true,
          },
        },
      })
      return result.docs?.[0] || null
    },
    [`product_${slug}`],
    { tags: [`product_${slug}`, 'products'], revalidate: 3600 },
  )()

const queryProductBySlug = cache(async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  if (!draft) {
    return getCachedProductBySlug(slug)
  }

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'products',
    depth: 2,
    draft,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: {
      slug: {
        equals: slug,
      },
    },
    populate: {
      variants: {
        title: true,
        priceInINR: true,
        inventory: true,
        options: true,
      },
    },
  })

  return result.docs?.[0] || null
})
