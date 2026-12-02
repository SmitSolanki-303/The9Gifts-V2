'use client'
import type { Product, Variant } from '@/payload-types'

import { RichText } from '@/components/RichText'
import { AddToCart } from '@/components/Cart/AddToCart'
import { Price } from '@/components/Price'
import React, { Suspense, useState } from 'react'
import type { CustomizationData } from '@/lib/pricing'

import { VariantSelector } from './VariantSelector'
import { CustomizationFields } from './CustomizationFields'
import { useCurrency } from '@payloadcms/plugin-ecommerce/client/react'
import { StockIndicator } from '@/components/product/StockIndicator'

export function ProductDescription({ product }: { product: Product }) {
  const { currency } = useCurrency()
  const enableFontAndPlacement = Boolean((product as any).enableFontAndPlacement)
  const [customizationData, setCustomizationData] = useState<CustomizationData>({
    ...(enableFontAndPlacement ? { font: 'Classic Serif', placement: 'Front Center' } : {}),
    giftWrap: false,
  })
  let amount = 0,
    lowestAmount = 0,
    highestAmount = 0
  const priceField = `priceIn${currency.code}` as keyof Product
  const hasVariants = product.enableVariants && Boolean(product.variants?.docs?.length)

  if (hasVariants) {
    const priceField = `priceIn${currency.code}` as keyof Variant
    const variantsOrderedByPrice = product.variants?.docs
      ?.filter((variant) => variant && typeof variant === 'object')
      .sort((a, b) => {
        if (
          typeof a === 'object' &&
          typeof b === 'object' &&
          priceField in a &&
          priceField in b &&
          typeof a[priceField] === 'number' &&
          typeof b[priceField] === 'number'
        ) {
          return a[priceField] - b[priceField]
        }

        return 0
      }) as Variant[]

    const lowestVariant = variantsOrderedByPrice[0][priceField]
    const highestVariant = variantsOrderedByPrice[variantsOrderedByPrice.length - 1][priceField]
    if (
      variantsOrderedByPrice &&
      typeof lowestVariant === 'number' &&
      typeof highestVariant === 'number'
    ) {
      lowestAmount = lowestVariant
      highestAmount = highestVariant
    }
  } else if (product[priceField] && typeof product[priceField] === 'number') {
    amount = product[priceField]
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl md:text-4xl font-serif italic text-foreground tracking-wide leading-tight">{product.title}</h1>
        <div className="text-lg md:text-xl font-sans font-medium text-muted-foreground">
          {hasVariants ? (
            <Price highestAmount={highestAmount} lowestAmount={lowestAmount} />
          ) : (
            <Price amount={amount} />
          )}
        </div>
      </div>
      {product.description ? (
        <div className="prose prose-neutral dark:prose-invert max-w-none text-muted-foreground leading-snug font-sans text-sm md:text-base line-clamp-4">
          <RichText className="" data={product.description} enableGutter={false} />
        </div>
      ) : null}
      <hr className="my-1" />
      {hasVariants && (
        <>
          <Suspense fallback={null}>
            <VariantSelector product={product} />
          </Suspense>
          <hr className="my-1" />
        </>
      )}

      <Suspense fallback={null}>
        <CustomizationFields
          enableCustomization={(product as any).enableCustomization}
          enableNameInput={(product as any).enableNameInput}
          nameInputLabel={(product as any).nameInputLabel}
          nameInputRequired={(product as any).nameInputRequired}
          nameInputMaxLength={(product as any).nameInputMaxLength}
          enableLogoUpload={(product as any).enableLogoUpload}
          logoUploadLabel={(product as any).logoUploadLabel}
          logoUploadRequired={(product as any).logoUploadRequired}
          enableFontAndPlacement={(product as any).enableFontAndPlacement}
          enableGiftWrap={(product as any).enableGiftWrap}
          value={customizationData}
          onChange={setCustomizationData}
        />
      </Suspense>

      <div className="flex items-center justify-between mt-4">
        <Suspense fallback={null}>
          <StockIndicator product={product} />
        </Suspense>
      </div>

      <div className="flex items-center justify-between">
        <Suspense fallback={null}>
          <AddToCart product={product} customizationData={customizationData} />
        </Suspense>
      </div>
    </div>
  )
}
