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
    <section className="w-full bg-background py-16">
      <div className="container mx-auto px-4">
        {title && (
          <h2 className="text-3xl md:text-5xl font-serif italic text-center text-foreground mb-12">
            {title}
          </h2>
        )}
        
        <div className="overflow-x-auto pb-4">
          <div className="flex justify-start md:justify-center gap-6 min-w-max px-4">
            {categories.map((cat: any, idx: number) => {
              const catImg =
                typeof cat.image === 'object' && cat.image?.url ? cat.image.url : cat.image
              return (
                <Link
                  key={cat.name || idx}
                  href={cat.href || '#'}
                  className="group flex flex-col items-center gap-3"
                >
                  <div className="relative flex h-24 w-24 md:h-32 md:w-32 items-center justify-center rounded-full border-[3px] border-border bg-muted overflow-hidden shadow-sm transition-all duration-300 group-hover:border-primary group-hover:shadow-md group-hover:scale-105">
                    {catImg && (
                      <Image
                        src={catImg}
                        alt={cat.name}
                        fill
                        sizes="128px"
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    )}
                  </div>
                  <span className="text-sm font-medium text-foreground transition-colors group-hover:text-primary">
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
