'use client'

import { Price } from '@/components/Price'
import { truncateMiddle } from '@/utilities/truncateMiddle'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useCartUI } from '@/providers/CartUI'
import { ShoppingCart } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useMemo } from 'react'

import { Button } from '@/components/ui/button'
import { Product } from '@/payload-types'
import { DeleteItemButton } from './DeleteItemButton'
import { EditItemQuantityButton } from './EditItemQuantityButton'
import { OpenCartButton } from './OpenCart'

export function CartModal() {
  const { displayCart: cart, isCartOpen: isOpen, setIsCartOpen: setIsOpen, isSyncing } = useCartUI()

  const pathname = usePathname()

  useEffect(() => {
    // Close the cart modal when the pathname changes.
    setIsOpen(false)
  }, [pathname, setIsOpen])

  const totalQuantity = useMemo(() => {
    if (!cart || !cart.items || !cart.items.length) return undefined
    return cart.items.reduce((quantity, item) => (item.quantity || 0) + quantity, 0)
  }, [cart])

  return (
    <Sheet onOpenChange={setIsOpen} open={isOpen}>
      <SheetTrigger asChild>
        <OpenCartButton quantity={totalQuantity} />
      </SheetTrigger>

      <SheetContent className="flex flex-col">
        <SheetHeader>
          <div className="flex items-center justify-between pr-6">
            <SheetTitle>My Cart</SheetTitle>
            {isSyncing && (
              <span className="text-[11px] uppercase tracking-widest text-muted-foreground animate-pulse">
                Saving...
              </span>
            )}
          </div>

          <SheetDescription>Manage your cart here, add items to view the total.</SheetDescription>
        </SheetHeader>

        {!cart || cart?.items?.length === 0 ? (
          <div className="text-center flex flex-col items-center gap-2">
            <ShoppingCart className="h-16" />
            <p className="text-center text-2xl font-bold">Your cart is empty.</p>
          </div>
        ) : (
          <div className="grow flex px-4">
            <div className="flex flex-col justify-between w-full">
              <ul className="grow overflow-auto py-4">
                {cart?.items?.map((item, i) => {
                  const product = item.product
                  const variant = item.variant

                  if (typeof product !== 'object' || !item || !product || !product.slug)
                    return <React.Fragment key={i} />

                  const metaImage =
                    product.meta?.image && typeof product.meta?.image === 'object'
                      ? product.meta.image
                      : undefined

                  const firstGalleryImage =
                    typeof product.gallery?.[0]?.image === 'object'
                      ? product.gallery?.[0]?.image
                      : undefined

                  let image = firstGalleryImage || metaImage
                  let price = product.priceInINR

                  const isVariant = Boolean(variant) && typeof variant === 'object'

                  if (isVariant) {
                    price = variant?.priceInINR

                    const imageVariant = product.gallery?.find(
                      (item: NonNullable<Product['gallery']>[0]) => {
                        if (!item.variantOption) return false
                        const variantOptionID =
                          typeof item.variantOption === 'object'
                            ? item.variantOption.id
                            : item.variantOption

                        const hasMatch = variant?.options?.some(
                          (option: { id: string | number } | string | number) => {
                            if (typeof option === 'object' && option !== null)
                              return String(option.id) === String(variantOptionID)
                            else return String(option) === String(variantOptionID)
                          },
                        )

                        return hasMatch
                      },
                    )

                    if (imageVariant && typeof imageVariant.image === 'object') {
                      image = imageVariant.image
                    }
                  }

                  return (
                    <li className="flex w-full flex-col" key={i}>
                      <div className="relative flex w-full flex-row justify-between px-1 py-4">
                        <div className="absolute z-40 -mt-2 ml-[55px]">
                          <DeleteItemButton item={item} />
                        </div>
                        <Link
                          className="z-30 flex flex-row space-x-4"
                          href={`/products/${(item.product as Product)?.slug}`}
                        >
                          <div className="relative h-16 w-16 cursor-pointer overflow-hidden rounded-sm border border-border bg-muted">
                            {image?.url && (
                              <Image
                                alt={image?.alt || product?.title || ''}
                                className="h-full w-full object-cover"
                                height={94}
                                src={image.url}
                                width={94}
                              />
                            )}
                          </div>

                          <div className="flex flex-1 flex-col text-base min-w-0">
                            <span className="leading-tight">{product?.title}</span>
                            {isVariant && variant ? (
                              <p className="text-sm text-muted-foreground capitalize">
                                {variant.options
                                  ?.map((option: { label?: string; id?: string | number } | string | number | null) => {
                                    if (typeof option === 'object' && option !== null) return option.label
                                    return null
                                  })
                                  .join(', ')}
                              </p>
                            ) : null}
                            {(item as any).customizationData && (
                              <div className="mt-1 flex flex-col gap-0.5 text-xs text-muted-foreground">
                                {Object.entries((item as any).customizationData.fields || {}).map(
                                  ([key, val]) =>
                                    val ? (
                                      <span key={key}>
                                        {key}: <strong className="text-foreground">{String(val)}</strong>
                                      </span>
                                    ) : null,
                                )}
                                {Object.entries((item as any).customizationData.uploadedFiles || {}).map(
                                  ([key, file]: [string, any]) =>
                                    file?.filename ? (
                                      <span key={key} title={file.filename}>
                                        {key}:{' '}
                                        <strong className="text-foreground">
                                          {truncateMiddle(file.filename, 24)}
                                        </strong>
                                      </span>
                                    ) : null,
                                )}
                                {(item as any).customizationData.giftWrap && (
                                  <span className="text-primary font-medium">
                                    + Luxury Gift Wrap (₹199)
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </Link>
                        <div className="flex h-16 flex-col justify-between">
                          {typeof price === 'number' && (
                            <Price
                              amount={price}
                              className="flex justify-end space-y-2 text-right text-sm"
                            />
                          )}
                          <div className="ml-auto flex h-9 flex-row items-center rounded-sm border border-border">
                            <EditItemQuantityButton item={item} type="minus" />
                            <p className="w-6 text-center">
                              <span className="w-full text-sm">{item.quantity}</span>
                            </p>
                            <EditItemQuantityButton item={item} type="plus" />
                          </div>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>

              <div className="px-4">
                <div className="py-4 text-sm text-muted-foreground">
                  {typeof cart?.subtotal === 'number' && (
                    <div className="mb-3 flex items-center justify-between border-b border-border pb-1 pt-1">
                      <p>Total</p>
                      <Price
                        amount={cart?.subtotal}
                        className="text-right text-base text-foreground"
                      />
                    </div>
                  )}

                  <Button asChild>
                    <Link className="w-full" href="/checkout">
                      Proceed to Checkout
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
