import { Button } from '@/components/ui/button'
import type { Media } from '@/payload-types'
import Link from 'next/link'
import Image from 'next/image'
import React from 'react'

type Props = {
  eyebrow?: string | null
  title: string
  content: string
  image: Media | string
  alignment?: 'imageLeft' | 'imageRight' | null
  link?: { label?: string | null; url?: string | null } | null
}

export const FeatureBlock: React.FC<Props> = ({
  eyebrow,
  title,
  content,
  image,
  alignment = 'imageLeft',
  link,
}) => {
  const imageUrl =
    typeof image === 'object' && image?.url
      ? image.url
      : typeof image === 'string' && (image.startsWith('/') || image.startsWith('http'))
        ? image
        : null
  const isImageRight = alignment === 'imageRight'
  const normalizedContent = typeof content === 'string' ? content.replace(/\\n/g, '\n') : content

  return (
    <section className="w-full py-16 md:py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Image Column */}
          <div className={`lg:col-span-5 ${isImageRight ? 'lg:order-2' : 'lg:order-1'}`}>
            <div className="group relative aspect-[4/5] overflow-hidden rounded-sm border border-border bg-muted">
              {imageUrl && (
                <Image
                  src={imageUrl as string}
                  alt={title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              )}
            </div>
          </div>

          {/* Content Column */}
          <div className={`lg:col-span-7 ${isImageRight ? 'lg:order-1' : 'lg:order-2'}`}>
            {eyebrow && (
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                {eyebrow}
              </p>
            )}
            <h2 className="font-serif italic text-3xl leading-tight text-foreground md:text-5xl">
              {title}
            </h2>
            <div className="mt-6 space-y-4 text-base md:text-lg text-muted-foreground leading-relaxed whitespace-pre-wrap max-w-xl">
              {normalizedContent}
            </div>
            {link?.url && link?.label && (
              <Button
                asChild
                variant="outline"
                className="mt-10 rounded-none border-foreground text-foreground hover:bg-foreground hover:text-background px-8 uppercase tracking-[0.2em] text-xs font-semibold transition-colors"
              >
                <Link href={link.url}>{link.label}</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
