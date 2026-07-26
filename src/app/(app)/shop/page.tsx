import { Grid } from '@/components/Grid'
import { ProductGridItem } from '@/components/ProductGridItem'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

export const metadata = {
  description: 'Search for products in the store.',
  title: 'Shop',
}

type SearchParams = { [key: string]: string | string[] | undefined }

type Props = {
  searchParams: Promise<SearchParams>
}

export default async function ShopPage({ searchParams }: Props) {
  const { q: searchValue, sort, category } = await searchParams
  const payload = await getPayload({ config: configPromise })

  let categoryDoc = null
  let categoryId = undefined

  if (category && typeof category === 'string') {
    categoryId = parseInt(category, 10)
    if (!isNaN(categoryId)) {
      try {
        categoryDoc = await payload.findByID({
          collection: 'categories',
          id: categoryId,
        })
      } catch (e) {
        // category not found
      }
    }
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
    },
    ...(sort ? { sort } : { sort: 'title' }),
    ...(searchValue || category
      ? {
          where: {
            and: [
              {
                _status: {
                  equals: 'published',
                },
              },
              ...(searchValue
                ? [
                    {
                      or: [
                        {
                          title: {
                            like: searchValue,
                          },
                        },
                        {
                          description: {
                            like: searchValue,
                          },
                        },
                      ],
                    },
                  ]
                : []),
              ...(categoryId
                ? [
                    {
                      categories: {
                        contains: categoryId,
                      },
                    },
                  ]
                : []),
            ],
          },
        }
      : {}),
  })

  const resultsText = products.docs.length > 1 ? 'results' : 'result'

  return (
    <div className="bg-background">
      <div className="container mx-auto">
        <div className="flex flex-col items-center justify-center text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-serif italic text-foreground mb-4">
            {categoryDoc ? `Shop ${categoryDoc.title}` : 'All Products'}
          </h1>
          <p className="uppercase tracking-widest text-xs font-semibold text-muted-foreground">
            Curated custom merchandise & premium gifts
          </p>
        </div>

        {searchValue ? (
          <p className="mb-8 text-center text-muted-foreground">
            {products.docs?.length === 0
              ? 'There are no products that match '
              : `Showing ${products.docs.length} ${resultsText} for `}
            <span className="font-bold text-foreground">&quot;{searchValue}&quot;</span>
          </p>
        ) : null}

        {!searchValue && products.docs?.length === 0 && (
          <p className="mb-8 text-center text-muted-foreground">
            No products found. Please try different filters.
          </p>
        )}

        {products?.docs.length > 0 ? (
          <Grid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {products.docs.map((product) => {
              return <ProductGridItem key={product.id} product={product} />
            })}
          </Grid>
        ) : null}
      </div>
    </div>
  )
}
