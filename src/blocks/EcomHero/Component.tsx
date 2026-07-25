import { Button } from '@/components/ui/button'
import type { Media } from '@/payload-types'
import configPromise from '@payload-config'
import Link from 'next/link'
import Image from 'next/image'
import { getPayload } from 'payload'
import React from 'react'

type Props = {
  eyebrow?: string | null
  title: string
  subtitle?: string | null
  primaryCta?: { label?: string | null; url?: string | null } | null
  secondaryCta?: { label?: string | null; url?: string | null } | null
  image?: Media | string | null
}

export const EcomHeroBlock: React.FC<Props> = async ({
  eyebrow,
  title,
  subtitle,
  primaryCta,
  secondaryCta,
  image,
}) => {
  // Fetch global landing config for categories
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

  const imageUrl = typeof image === 'object' && image?.url ? image.url : image

  return (
    <section className="w-full overflow-hidden bg-background pt-8 pb-12">
      <div className="container mx-auto">
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-12 py-16">
          <div className="relative z-10 flex w-full flex-col items-start justify-center text-left md:w-1/2">
            {eyebrow && (
              <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-primary">
                {eyebrow}
              </p>
            )}

            {title && (
              <h1 className="font-serif italic text-5xl leading-tight text-foreground sm:text-6xl md:text-7xl lg:text-8xl">
                {title}
              </h1>
            )}

            {subtitle && (
              <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
                {subtitle}
              </p>
            )}

            {(primaryCta?.label || secondaryCta?.label) && (
              <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row">
                {primaryCta?.label && (
                  <Button
                    asChild
                    size="lg"
                    className="rounded-none bg-foreground text-background hover:bg-foreground/90 px-8 tracking-widest uppercase text-xs"
                  >
                    <Link href={primaryCta.url || '#'}>{primaryCta.label}</Link>
                  </Button>
                )}
                {secondaryCta?.label && (
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="rounded-none border-foreground text-foreground hover:bg-foreground/5 px-8 tracking-widest uppercase text-xs"
                  >
                    <Link href={secondaryCta.url || '#'}>{secondaryCta.label}</Link>
                  </Button>
                )}
              </div>
            )}
          </div>

          {imageUrl && (
            <div className="relative z-10 mt-12 w-full md:mt-0 md:w-5/12 flex justify-end">
              <div className="relative aspect-[3/4] w-full max-w-md overflow-hidden bg-muted">
                <Image
                  src={imageUrl as string}
                  alt={title || 'Hero image'}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {categories.length > 0 && (
        <div className="container mt-12 overflow-x-auto pb-4">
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
                  <div className="relative flex h-20 w-20 md:h-28 md:w-28 items-center justify-center rounded-full border-[3px] border-border bg-muted overflow-hidden shadow-sm transition-all duration-300 group-hover:border-primary group-hover:shadow-md group-hover:scale-105">
                    {catImg && (
                      <Image
                        src={catImg}
                        alt={cat.name}
                        fill
                        sizes="112px"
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
      )}
    </section>
  )
}
