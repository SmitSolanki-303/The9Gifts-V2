import { Button } from '@/components/ui/button'
import type { Media } from '@/payload-types'
import Link from 'next/link'
import Image from 'next/image'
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
    </section>
  )
}
