import type { Product, Variant } from '@/payload-types'

import Link from 'next/link'
import React from 'react'
import clsx from 'clsx'
import { Media } from '@/components/Media'
import { Price } from '@/components/Price'

type Props = {
  product: Partial<Product>
}

export const ProductGridItem: React.FC<Props> = ({ product }) => {
  const { gallery, priceInINR, title } = product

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

  return (
    <Link className="relative flex flex-col h-full w-full group overflow-hidden border border-border rounded-sm hover:border-foreground/40 transition-colors duration-300 bg-card" href={`/products/${product.slug}`}>
      <div className="relative aspect-square w-full bg-accent/30 flex items-center justify-center overflow-hidden">
        {image ? (
          <Media
            className="w-full h-full object-cover"
            imgClassName={clsx('h-full w-full object-cover', {
              'transition duration-700 ease-in-out group-hover:scale-105': true,
            })}
            resource={image}
            fill
          />
        ) : (
          <div className="text-muted-foreground/50 text-xs uppercase tracking-widest font-semibold flex flex-col items-center gap-2">
            <span className="text-4xl block opacity-20">📷</span>
            No Image Provided
          </div>
        )}
      </div>

      <div className="flex flex-col flex-grow justify-between p-6 bg-background">
        <div>
          <div className="font-sans text-lg font-medium text-foreground mb-1.5 group-hover:text-primary transition-colors">
            {title}
          </div>
          {(product as any).shortDescription && (
            <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
              {(product as any).shortDescription}
            </p>
          )}
        </div>

        {(product as any).primaryCta !== 'enquiry_quote' && typeof price === 'number' && price > 0 ? (
          <div className="font-mono text-muted-foreground mt-auto">
            <Price amount={price} />
          </div>
        ) : (
          <div className="text-xs uppercase tracking-widest font-semibold text-primary mt-auto">
            Enquiry / Quote
          </div>
        )}
      </div>
    </Link>
  )
}
