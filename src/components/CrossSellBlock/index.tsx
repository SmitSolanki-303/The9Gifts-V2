import React from 'react'
import type { Product } from '@/payload-types'
import Link from 'next/link'
import { GridTileImage } from '@/components/Grid/tile'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'

export function CrossSellBlock({ products }: { products: Product[] }) {
  if (!products || products.length === 0) return null

  return (
    <div className="py-16 border-t border-border/50 mt-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-serif italic text-foreground">Frequently Paired With</h2>
          <p className="text-sm text-muted-foreground uppercase tracking-widest mt-2">Curated Companion Pieces</p>
        </div>
      </div>
      
      <Carousel
        opts={{
          align: 'start',
          loop: false,
        }}
        className="w-full"
      >
        <CarouselContent className="-ml-4">
          {products.map((product) => (
            <CarouselItem key={product.id} className="pl-4 basis-full sm:basis-1/2 md:basis-1/3 lg:basis-1/4">
              <Link className="group relative block h-full w-full" href={`/products/${product.slug}`}>
                <div className="aspect-[4/5] overflow-hidden rounded-md bg-accent/20 border border-border/40 transition-colors group-hover:border-primary/50 relative">
                  {/* @ts-ignore */}
                  <GridTileImage
                    label={{
                      amount: product.priceInINR || 0,
                      title: product.title,
                    }}
                    media={product.meta?.image as any}
                  />
                </div>
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className="hidden md:flex justify-end gap-2 mt-6">
          <CarouselPrevious className="static translate-y-0 h-10 w-10 border-border hover:bg-primary hover:text-primary-foreground transition-colors" />
          <CarouselNext className="static translate-y-0 h-10 w-10 border-border hover:bg-primary hover:text-primary-foreground transition-colors" />
        </div>
      </Carousel>
    </div>
  )
}
