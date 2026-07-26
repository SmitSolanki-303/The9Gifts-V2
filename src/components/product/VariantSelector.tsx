'use client'

import { Button } from '@/components/ui/button'
import type { Product } from '@/payload-types'

import { createUrl } from '@/utilities/createUrl'
import clsx from 'clsx'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import React from 'react'

export function VariantSelector({ product }: { product: Product }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const variants = product.variants?.docs
  const variantTypes = product.variantTypes
  const hasVariants = Boolean(product.enableVariants && variants?.length && variantTypes?.length)

  if (!hasVariants) {
    return null
  }

  return variantTypes?.map((type) => {
    if (!type || typeof type !== 'object') {
      return <></>
    }

    const options = type.options?.docs

    if (!options || !Array.isArray(options) || !options.length) {
      return <></>
    }

    return (
      <dl className="mb-4" key={type.id}>
        <dt className="mb-2 text-sm uppercase font-semibold tracking-widest text-muted-foreground">{type.label}</dt>
        <dd className="flex flex-wrap gap-3">
          <React.Fragment>
            {options?.map((option) => {
              if (!option || typeof option !== 'object') {
                return <></>
              }

              const optionID = option.id
              const optionKeyLowerCase = type.name

              // Base option params on current params so we can preserve any other param state in the url.
              const optionSearchParams = new URLSearchParams(searchParams.toString())

              // Remove image and variant ID from this search params so we can loop over it safely.
              optionSearchParams.delete('variant')
              optionSearchParams.delete('image')

              // Update the option params using the current option to reflect how the url *would* change,
              // if the option was clicked.
              optionSearchParams.set(optionKeyLowerCase, String(optionID))

              const currentOptions = Array.from(optionSearchParams.values())

              let isAvailableForSale = true

              // Find a matching variant
              if (variants) {
                const matchingVariant = variants
                  .filter((variant) => typeof variant === 'object')
                  .find((variant) => {
                    if (!variant.options || !Array.isArray(variant.options)) return false

                    // Check if all variant options match the current options in the URL
                    return variant.options.every((variantOption) => {
                      if (typeof variantOption !== 'object')
                        return currentOptions.includes(String(variantOption))

                      return currentOptions.includes(String(variantOption.id))
                    })
                  })

                if (matchingVariant) {
                  // If we found a matching variant, set the variant ID in the search params.
                  optionSearchParams.set('variant', String(matchingVariant.id))

                  if (matchingVariant.inventory && matchingVariant.inventory > 0) {
                    isAvailableForSale = true
                  } else {
                    isAvailableForSale = false
                  }
                }
              }

              const optionUrl = createUrl(pathname, optionSearchParams)

              // The option is active if it's in the url params.
              const isActive =
                Boolean(isAvailableForSale) &&
                searchParams.get(optionKeyLowerCase) === String(optionID)

              const isColorSwatch = type.label.toLowerCase().includes('color')
              const cssColor = option.label.toLowerCase().replace(/\s+/g, '')

              if (isColorSwatch) {
                return (
                  <button
                    aria-disabled={!isAvailableForSale}
                    className={clsx(
                      'w-8 h-8 rounded-full border-2 transition-all',
                      {
                        'border-foreground shadow-[0_0_0_1px_var(--theme-bg),0_0_0_2px_var(--theme-text)]': isActive,
                        'border-border hover:border-muted-foreground': !isActive,
                        'opacity-30 cursor-not-allowed': !isAvailableForSale,
                      }
                    )}
                    style={{ backgroundColor: cssColor }}
                    disabled={!isAvailableForSale}
                    key={option.id}
                    onClick={() => {
                      router.replace(`${optionUrl}`, { scroll: false })
                    }}
                    title={`${option.label} ${!isAvailableForSale ? ' (Out of Stock)' : ''}`}
                    type="button"
                  >
                    <span className="sr-only">{option.label}</span>
                  </button>
                )
              }

              return (
                <Button
                  variant={'outline'}
                  aria-disabled={!isAvailableForSale}
                  className={clsx('px-4 rounded-sm hover:border-foreground transition-all', {
                    'bg-foreground text-background border-foreground hover:bg-foreground hover:text-background': isActive,
                    'bg-transparent text-foreground': !isActive,
                  })}
                  disabled={!isAvailableForSale}
                  key={option.id}
                  onClick={() => {
                    router.replace(`${optionUrl}`, {
                      scroll: false,
                    })
                  }}
                  title={`${option.label} ${!isAvailableForSale ? ' (Out of Stock)' : ''}`}
                >
                  {option.label}
                </Button>
              )
            })}
          </React.Fragment>
        </dd>
      </dl>
    )
  })
}
