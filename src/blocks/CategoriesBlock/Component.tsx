import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

export const CategoriesBlock: React.FC<any> = async ({ title }) => {
  let categories: any[] = []
  try {
    const payload = await getPayload({ config: configPromise })
    const landingConfig = await payload.findGlobal({ slug: 'landing-config' })
    if (landingConfig?.categories) {
      categories = landingConfig.categories
    }
  } catch (err) {
    // ignore
  }

  if (categories.length === 0) return null

  return (
    <section className="w-full bg-background py-16 md:py-20">
      <div className="container mx-auto px-4">
        {title && (
          <h2 className="text-3xl md:text-5xl font-serif italic text-center text-foreground mb-12">
            {title}
          </h2>
        )}

        <div className="overflow-x-auto pb-2 [scrollbar-width:thin]">
          <div className="flex justify-start md:justify-center gap-6 min-w-max">
            {categories.map((cat: any, idx: number) => {
              const catImg =
                typeof cat.image === 'object' && cat.image?.url ? cat.image.url : cat.image
              return (
                <Link
                  key={cat.name || idx}
                  href={cat.href || '#'}
                  className="group flex flex-col items-center gap-3.5"
                >
                  <div className="relative flex h-28 w-28 md:h-36 md:w-36 items-center justify-center rounded-sm border border-border bg-muted overflow-hidden transition-colors duration-300 group-hover:border-foreground">
                    {catImg && (
                      <Image
                        src={catImg}
                        alt={cat.name}
                        fill
                        sizes="144px"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    )}
                  </div>
                  <span className="text-xs uppercase tracking-widest font-semibold text-muted-foreground transition-colors group-hover:text-foreground">
                    {cat.name}
                  </span>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
