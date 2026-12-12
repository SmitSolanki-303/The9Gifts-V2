'use client'
import type { Product, Variant } from '@/payload-types'

import { RichText } from '@/components/RichText'
import { AddToCart } from '@/components/Cart/AddToCart'
import { Price } from '@/components/Price'
import React, { Suspense, useState } from 'react'
import type { CustomizationData } from '@/lib/pricing'
import Link from 'next/link'
import { ShieldCheck, Sparkles, Star, Truck } from 'lucide-react'

import { VariantSelector } from './VariantSelector'
import { CustomizationFields } from './CustomizationFields'
import { useCurrency } from '@payloadcms/plugin-ecommerce/client/react'
import { StockIndicator } from '@/components/product/StockIndicator'

export function ProductDescription({
  product,
  reviewCount = 0,
  averageRating = 0,
}: {
  product: Product
  reviewCount?: number
  averageRating?: number
}) {
  const { currency } = useCurrency()
  const enableFontAndPlacement = Boolean((product as any).enableFontAndPlacement)
  const [customizationData, setCustomizationData] = useState<CustomizationData>({
    ...(enableFontAndPlacement ? { font: 'Classic Serif', placement: 'Front Center' } : {}),
    giftWrap: false,
  })
  const [expandedDesc, setExpandedDesc] = useState(false)

  let amount = 0,
    lowestAmount = 0,
    highestAmount = 0
  const priceField = `priceIn${currency.code}` as keyof Product
  const hasVariants = product.enableVariants && Boolean(product.variants?.docs?.length)

  if (hasVariants) {
    const variantPriceField = `priceIn${currency.code}` as keyof Variant
    const variantsOrderedByPrice = product.variants?.docs
      ?.filter((variant) => variant && typeof variant === 'object')
      .sort((a, b) => {
        if (
          typeof a === 'object' &&
          typeof b === 'object' &&
          variantPriceField in a &&
          variantPriceField in b &&
          typeof a[variantPriceField] === 'number' &&
          typeof b[variantPriceField] === 'number'
        ) {
          return a[variantPriceField] - b[variantPriceField]
        }

        return 0
      }) as Variant[]

    const lowestVariant = variantsOrderedByPrice[0]?.[variantPriceField]
    const highestVariant =
      variantsOrderedByPrice[variantsOrderedByPrice.length - 1]?.[variantPriceField]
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

  const isEnquiryOnly =
    (product as any).primaryCta === 'enquiry_quote' || (!hasVariants && (!amount || amount <= 0))
  const customisationSummary = (product as any).customisationSummary as string | undefined
  const moqNote = (product as any).moqNote as string | undefined
  const primaryCategory =
    Array.isArray(product.categories) &&
    product.categories.length > 0 &&
    typeof product.categories[0] === 'object'
      ? product.categories[0]
      : null

  return (
    <div className="flex flex-col gap-6">
      {/* Category Eyebrow, Title, Price & Rating */}
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {primaryCategory ? (
            <Link
              href={`/shop?category=${primaryCategory.id}`}
              className="text-[11px] uppercase tracking-[0.22em] font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              {primaryCategory.title}
            </Link>
          ) : (
            <span className="text-[11px] uppercase tracking-[0.22em] font-semibold text-muted-foreground">
              The9Gifts Collection
            </span>
          )}

          {reviewCount > 0 && (
            <a
              href="#reviews"
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span className="font-semibold text-foreground">{averageRating.toFixed(1)}</span>
              <span>
                ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
              </span>
            </a>
          )}
        </div>

        <h1 className="text-3xl md:text-4xl font-serif italic text-foreground tracking-wide leading-tight">
          {product.title}
        </h1>

        <div className="flex items-baseline gap-3 pt-1">
          <div className="text-xl md:text-2xl font-mono font-semibold text-foreground">
            {isEnquiryOnly ? (
              <span className="font-sans text-xs uppercase tracking-widest font-semibold text-primary">
                Custom Quotation / Bulk Enquiry
              </span>
            ) : hasVariants ? (
              <Price highestAmount={highestAmount} lowestAmount={lowestAmount} />
            ) : (
              <Price amount={amount} />
            )}
          </div>
          {!isEnquiryOnly && (
            <span className="text-[11px] text-muted-foreground uppercase tracking-wider">
              Incl. GST breakdown at checkout
            </span>
          )}
        </div>
      </div>

      {/* Description */}
      {product.description ? (
        <div className="space-y-2">
          <div
            className={`prose prose-neutral dark:prose-invert max-w-none text-muted-foreground leading-relaxed font-sans text-sm md:text-base ${
              expandedDesc ? '' : 'line-clamp-4'
            }`}
          >
            <RichText className="" data={product.description} enableGutter={false} />
          </div>
          <button
            type="button"
            onClick={() => setExpandedDesc((prev) => !prev)}
            className="text-xs uppercase tracking-widest font-semibold text-foreground underline underline-offset-4 hover:text-primary transition-colors cursor-pointer"
          >
            {expandedDesc ? 'Show less' : 'Read full details'}
          </button>
        </div>
      ) : (product as any).shortDescription ? (
        <p className="text-muted-foreground leading-relaxed font-sans text-sm md:text-base">
          {(product as any).shortDescription}
        </p>
      ) : null}

      {/* Customisation & MOQ Metadata Box */}
      {(customisationSummary || moqNote) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 border border-border bg-muted/30 rounded-none text-xs">
          {customisationSummary && (
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-muted-foreground block mb-1">
                Customisation Options
              </span>
              <span className="text-foreground font-medium leading-snug block">
                {customisationSummary}
              </span>
            </div>
          )}
          {moqNote && (
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-muted-foreground block mb-1">
                MOQ / Quantity
              </span>
              <span className="text-foreground font-medium leading-snug block">{moqNote}</span>
            </div>
          )}
        </div>
      )}

      <hr className="border-border" />

      {hasVariants && (
        <>
          <Suspense fallback={null}>
            <VariantSelector product={product} />
          </Suspense>
          <hr className="border-border" />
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

      {!isEnquiryOnly && (
        <div className="flex items-center justify-between">
          <Suspense fallback={null}>
            <StockIndicator product={product} />
          </Suspense>
        </div>
      )}

      <div className="flex items-center justify-between">
        <Suspense fallback={null}>
          <AddToCart product={product} customizationData={customizationData} />
        </Suspense>
      </div>

      {/* Trust & Fulfillment Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-border text-xs text-muted-foreground">
        <div className="flex items-center gap-2.5">
          <Truck className="w-4 h-4 text-foreground shrink-0" strokeWidth={1.5} />
          <span>Free insured shipping over ₹2,000</span>
        </div>
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 text-foreground shrink-0" strokeWidth={1.5} />
          <span>GST Tax Invoice included</span>
        </div>
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-foreground shrink-0" strokeWidth={1.5} />
          <span>Bespoke branding support</span>
        </div>
      </div>
    </div>
  )
}
