import type { Product } from '@/payload-types'

import Link from 'next/link'
import React from 'react'
import clsx from 'clsx'
import { ArrowRight } from 'lucide-react'
import { Media } from '@/components/Media'
import { Price } from '@/components/Price'

type Props = {
  product: Partial<Product>
}

export const ProductGridItem: React.FC<Props> = ({ product }) => {
  const { gallery, priceInINR, title, categories } = product

  let price = priceInINR

  const variants = product.variants?.docs

  if (variants && variants.length > 0) {
    const variant = variants[0]
    if (
      variant &&
      typeof variant === 'object' &&
      variant?.priceInINR &&
      typeof variant.priceInINR === 'number'
    ) {
      price = variant.priceInINR
    }
  }

  const image =
    gallery?.[0]?.image && typeof gallery[0]?.image !== 'string' ? gallery[0]?.image : false

  const primaryCategory =
    Array.isArray(categories) && categories.length > 0 && typeof categories[0] === 'object'
      ? categories[0]?.title
      : null

  const showPrice =
    (product as any).primaryCta !== 'enquiry_quote' && typeof price === 'number' && price > 0

  return (
    <Link
      className="relative flex flex-col h-full w-full group overflow-hidden border border-border rounded-none hover:border-foreground/50 transition-colors duration-300 bg-card"
      href={`/products/${product.slug}`}
    >
      <div className="relative aspect-square w-full bg-muted/40 flex items-center justify-center overflow-hidden">
        {image ? (
          <Media
            className="w-full h-full object-cover"
            imgClassName={clsx('h-full w-full object-cover', {
              'transition duration-700 ease-out group-hover:scale-105': true,
            })}
            resource={image}
            fill
            size="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="text-muted-foreground/50 text-xs uppercase tracking-widest font-semibold flex flex-col items-center gap-2">
            No Image Provided
          </div>
        )}
      </div>

      <div className="flex flex-col flex-grow justify-between p-5 md:p-6 bg-background">
        <div>
          {primaryCategory && (
            <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-muted-foreground mb-1.5">
              {primaryCategory}
            </p>
          )}
          <h2 className="font-serif text-lg md:text-xl text-foreground mb-1.5 group-hover:text-primary transition-colors leading-snug">
            {title}
          </h2>
          {(product as any).shortDescription && (
            <p className="text-xs text-muted-foreground line-clamp-2 mb-4 leading-relaxed">
              {(product as any).shortDescription}
            </p>
          )}
        </div>

        <div className="pt-3 mt-auto border-t border-border/60 flex items-center justify-between gap-2">
          {showPrice && typeof price === 'number' ? (
            <div className="font-mono text-sm font-medium text-foreground">
              <Price amount={price} />
            </div>
          ) : (
            <span className="text-[11px] uppercase tracking-widest font-semibold text-primary">
              Enquiry / Quote
            </span>
          )}

          <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest font-semibold text-muted-foreground group-hover:text-foreground transition-colors">
            View
            <ArrowRight className="w-3 h-3 transition-transform duration-300 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}
