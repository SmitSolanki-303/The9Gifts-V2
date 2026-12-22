import { Grid } from '@/components/Grid'
import { ProductGridItem } from '@/components/ProductGridItem'
import { FiltersSidebar } from '@/components/Shop/FiltersSidebar'
import { ShopPagination } from '@/components/Shop/ShopPagination'
import { ShopToolbar } from '@/components/Shop/ShopToolbar'
import { Button } from '@/components/ui/button'
import configPromise from '@payload-config'
import Link from 'next/link'
import { getPayload } from 'payload'
import { Suspense } from 'react'
import { PRICE_BRACKET_MAP } from '@/lib/shop-filters'
import type { Category, Occasion } from '@/payload-types'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  description: 'Explore our curated corporate gifting, hampers, and customisable merchandise.',
  title: 'Shop Collection',
  openGraph: mergeOpenGraph({
    title: 'Shop Collection | The9Gifts',
    description: 'Explore our curated corporate gifting, hampers, and customisable merchandise.',
    url: '/shop',
  }),
  twitter: {
    card: 'summary_large_image',
    title: 'Shop Collection | The9Gifts',
    description: 'Explore our curated corporate gifting, hampers, and customisable merchandise.',
    images: ['/opengraph-image'],
  },
}

type SearchParams = { [key: string]: string | string[] | undefined }

type Props = {
  searchParams: Promise<SearchParams>
}

const PAGE_LIMIT = 24

export default async function ShopPage({ searchParams }: Props) {
  const resolvedParams = await searchParams
  const payload = await getPayload({ config: configPromise })

  const searchValue = Array.isArray(resolvedParams.q) ? resolvedParams.q[0] : resolvedParams.q
  const sort = Array.isArray(resolvedParams.sort)
    ? resolvedParams.sort[0]
    : resolvedParams.sort || '-createdAt'

  const pageParam = Array.isArray(resolvedParams.page)
    ? resolvedParams.page[0]
    : resolvedParams.page
  const currentPage = Math.max(1, parseInt(pageParam || '1', 10) || 1)

  const categoryParam = resolvedParams.category
  const categoryIds = categoryParam
    ? (Array.isArray(categoryParam) ? categoryParam : [categoryParam])
        .map((id) => parseInt(id, 10))
        .filter((id) => !isNaN(id))
    : []

  const occasionParam = resolvedParams.occasion
  const occasionIds = occasionParam
    ? (Array.isArray(occasionParam) ? occasionParam : [occasionParam])
        .map((id) => parseInt(id, 10))
        .filter((id) => !isNaN(id))
    : []

  const minPriceParam = Array.isArray(resolvedParams.minPrice)
    ? resolvedParams.minPrice[0]
    : resolvedParams.minPrice
  const maxPriceParam = Array.isArray(resolvedParams.maxPrice)
    ? resolvedParams.maxPrice[0]
    : resolvedParams.maxPrice
  const minPrice = minPriceParam ? parseInt(minPriceParam, 10) : undefined
  const maxPrice = maxPriceParam ? parseInt(maxPriceParam, 10) : undefined

  const andConditions: any[] = [{ _status: { equals: 'published' } }]

  if (searchValue) {
    andConditions.push({
      or: [
        { title: { like: searchValue } },
        { shortDescription: { like: searchValue } },
        { searchTags: { like: searchValue } },
      ],
    })
  }

  if (categoryIds.length > 0) {
    andConditions.push({ categories: { in: categoryIds } })
  }

  if (occasionIds.length > 0) {
    andConditions.push({ occasions: { in: occasionIds } })
  }

  const priceParam = resolvedParams.price
  const priceBracketIds = priceParam
    ? (Array.isArray(priceParam) ? priceParam : [priceParam]).filter(Boolean)
    : []

  const priceConditions = priceBracketIds
    .map((id) => PRICE_BRACKET_MAP.get(id))
    .filter((b): b is NonNullable<typeof b> => Boolean(b))
    .map((bracket) => {
      const range: any[] = [{ priceInINR: { greater_than_equal: bracket.minInr * 100 } }]
      if (bracket.maxInr !== undefined) {
        range.push({ priceInINR: { less_than_equal: bracket.maxInr * 100 } })
      }
      return { and: range }
    })

  if (priceConditions.length === 1) {
    andConditions.push(priceConditions[0])
  } else if (priceConditions.length > 1) {
    andConditions.push({ or: priceConditions })
  } else {
    if (minPrice !== undefined) {
      andConditions.push({ priceInINR: { greater_than_equal: minPrice * 100 } })
    }
    if (maxPrice !== undefined && maxPrice < 25000) {
      andConditions.push({ priceInINR: { less_than_equal: maxPrice * 100 } })
    }
  }

  const [products, categoriesRes, occasionsRes] = await Promise.all([
    payload.find({
      collection: 'products',
      draft: false,
      overrideAccess: false,
      depth: 1,
      select: {
        title: true,
        slug: true,
        gallery: true,
        categories: true,
        priceInINR: true,
        shortDescription: true,
        primaryCta: true,
        listingStatus: true,
        inventory: true,
        enableVariants: true,
        variants: true,
      },
      sort,
      where: { and: andConditions },
      limit: PAGE_LIMIT,
      page: currentPage,
    }),
    payload.find({
      collection: 'categories',
      sort: 'displayOrder',
      limit: 100,
    }),
    payload.find({
      collection: 'occasions',
      limit: 100,
    }),
  ])

  const totalDocs = products.totalDocs ?? products.docs.length
  const totalPages = products.totalPages ?? 1
  const showingStart = totalDocs === 0 ? 0 : (currentPage - 1) * PAGE_LIMIT + 1
  const showingEnd = Math.min(currentPage * PAGE_LIMIT, totalDocs)

  const categories = categoriesRes.docs as Category[]
  const occasions = occasionsRes.docs as Occasion[]

  return (
    <div className="bg-background min-h-svh">
      {/* Editorial Shop Header */}
      <section className="border-b border-border bg-muted/40">
        <div className="container mx-auto px-4 py-12 md:py-16">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs uppercase tracking-[0.25em] font-semibold text-muted-foreground mb-3">
              The9Gifts Catalogue
            </p>
            <h1 className="text-4xl md:text-5xl font-serif italic text-foreground mb-3">
              Shop Collection
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Curated corporate hampers, personalised keepsakes, and custom-branded merchandise —
              crafted for lasting impressions.
            </p>
          </div>
        </div>
      </section>

      <section className="py-10 md:py-14">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-10 lg:gap-12 items-start">
          {/* Desktop Sidebar */}
          <aside className="w-full lg:w-1/4 lg:sticky lg:top-24 lg:max-h-[calc(100svh-7rem)] lg:overflow-y-auto lg:pr-2 [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-border hidden lg:block">
            <Suspense fallback={<div className="h-96 animate-pulse bg-muted" />}>
              <FiltersSidebar categories={categories} occasions={occasions} />
            </Suspense>
          </aside>

          {/* Product Grid Area */}
          <main className="w-full lg:w-3/4 min-w-0">
            <Suspense fallback={<div className="h-14 animate-pulse bg-muted mb-8" />}>
              <ShopToolbar
                totalDocs={totalDocs}
                showingStart={showingStart}
                showingEnd={showingEnd}
                categories={categories}
                occasions={occasions}
              />
            </Suspense>

            {products?.docs.length > 0 ? (
              <>
                <Grid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
                  {products.docs.map((product) => (
                    <ProductGridItem key={product.id} product={product} />
                  ))}
                </Grid>

                <Suspense fallback={null}>
                  <ShopPagination currentPage={currentPage} totalPages={totalPages} />
                </Suspense>
              </>
            ) : (
              <div className="text-center py-20 px-6 bg-muted/30 border border-border rounded-none">
                <p className="font-serif italic text-2xl text-foreground mb-2">
                  No matching products found
                </p>
                <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
                  Try removing a filter or clearing your search query to explore the full catalogue.
                </p>
                <Button
                  asChild
                  variant="outline"
                  className="rounded-none uppercase tracking-widest text-xs font-semibold"
                >
                  <Link href="/shop">Clear All Filters</Link>
                </Button>
              </div>
            )}
          </main>
          </div>
        </div>
      </section>
    </div>
  )
}
