import { Grid } from '@/components/Grid'
import { ProductGridItem } from '@/components/ProductGridItem'
import { FiltersSidebar } from '@/components/Shop/FiltersSidebar'
import { ShopSort } from '@/components/Shop/ShopSort'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import type { Category, Occasion } from '@/payload-types'

export const metadata = {
  description: 'Search for products in the store.',
  title: 'Shop',
}

type SearchParams = { [key: string]: string | string[] | undefined }

type Props = {
  searchParams: Promise<SearchParams>
}

export default async function ShopPage({ searchParams }: Props) {
  const resolvedParams = await searchParams
  const payload = await getPayload({ config: configPromise })

  const searchValue = Array.isArray(resolvedParams.q) ? resolvedParams.q[0] : resolvedParams.q
  const sort = Array.isArray(resolvedParams.sort) ? resolvedParams.sort[0] : (resolvedParams.sort || '-createdAt')
  
  const categoryParam = resolvedParams.category
  const categoryIds = categoryParam ? (Array.isArray(categoryParam) ? categoryParam : [categoryParam]).map(id => parseInt(id, 10)).filter(id => !isNaN(id)) : []

  const occasionParam = resolvedParams.occasion
  const occasionIds = occasionParam ? (Array.isArray(occasionParam) ? occasionParam : [occasionParam]).map(id => parseInt(id, 10)).filter(id => !isNaN(id)) : []
  
  const minPriceParam = Array.isArray(resolvedParams.minPrice) ? resolvedParams.minPrice[0] : resolvedParams.minPrice
  const maxPriceParam = Array.isArray(resolvedParams.maxPrice) ? resolvedParams.maxPrice[0] : resolvedParams.maxPrice
  const minPrice = minPriceParam ? parseInt(minPriceParam, 10) : undefined
  const maxPrice = maxPriceParam ? parseInt(maxPriceParam, 10) : undefined

  const andConditions: any[] = [
    { _status: { equals: 'published' } },
  ]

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

  if (minPrice !== undefined) {
    andConditions.push({ priceInINR: { greater_than_equal: minPrice } })
  }

  if (maxPrice !== undefined && maxPrice < 25000) {
    andConditions.push({ priceInINR: { less_than_equal: maxPrice } })
  }

  const products = await payload.find({
    collection: 'products',
    draft: false,
    overrideAccess: false,
    select: {
      title: true,
      slug: true,
      gallery: true,
      categories: true,
      priceInINR: true,
      shortDescription: true,
      primaryCta: true,
      listingStatus: true,
    },
    sort,
    where: { and: andConditions },
    limit: 100,
  })

  // Fetch filter options
  const categoriesRes = await payload.find({
    collection: 'categories',
    sort: 'displayOrder',
    limit: 100,
  })
  
  const occasionsRes = await payload.find({
    collection: 'occasions',
    limit: 100,
  })

  const resultsText = products.docs.length > 1 ? 'results' : 'result'

  return (
    <div className="bg-background">
      <div className="container mx-auto py-12">
        <div className="flex flex-col items-center justify-center text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-serif italic text-foreground mb-4">
            Shop Collection
          </h1>
          <p className="uppercase tracking-widest text-xs font-semibold text-muted-foreground">
            Curated custom merchandise & premium gifts
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-12 items-start">
          {/* Sidebar */}
          <aside className="w-full lg:w-1/4 lg:sticky lg:top-24 hidden lg:block">
            <FiltersSidebar 
              categories={categoriesRes.docs as Category[]} 
              occasions={occasionsRes.docs as Occasion[]} 
            />
          </aside>

          {/* Mobile Filters */}
          <div className="w-full lg:hidden mb-8 border border-border p-4 rounded-md">
            <FiltersSidebar 
              categories={categoriesRes.docs as Category[]} 
              occasions={occasionsRes.docs as Occasion[]} 
            />
          </div>

          {/* Product Grid Area */}
          <main className="w-full lg:w-3/4">
            <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4 border-b border-border pb-4">
              <p className="text-sm text-muted-foreground">
                {products.docs?.length === 0
                  ? 'No products found'
                  : `Showing ${products.docs.length} ${resultsText}`}
                {searchValue && (
                  <span> for <span className="font-bold text-foreground">&quot;{searchValue}&quot;</span></span>
                )}
              </p>
              
              <ShopSort />
            </div>

            {products?.docs.length > 0 ? (
              <Grid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                {products.docs.map((product) => {
                  return <ProductGridItem key={product.id} product={product} />
                })}
              </Grid>
            ) : (
              <div className="text-center py-20 bg-accent/20 rounded-md">
                <p className="text-muted-foreground">No products found matching your criteria. Please try adjusting your filters.</p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}
