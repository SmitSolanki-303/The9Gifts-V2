'use client'

import type { Media as MediaType, Product } from '@/payload-types'

import { Media } from '@/components/Media'
import { GridTileImage } from '@/components/Grid/tile'
import { useSearchParams } from 'next/navigation'
import React, { useEffect } from 'react'

import { Carousel, CarouselApi, CarouselContent, CarouselItem } from '@/components/ui/carousel'
import { DefaultDocumentIDType } from 'payload'

type Props = {
  gallery: NonNullable<Product['gallery']>
}

export const Gallery: React.FC<Props> = ({ gallery }) => {
  const searchParams = useSearchParams()
  const [current, setCurrent] = React.useState(0)
  const [api, setApi] = React.useState<CarouselApi>()
  const [isHovering, setIsHovering] = React.useState(false)
  const [mousePos, setMousePos] = React.useState({ x: 50, y: 50 })

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - left) / width) * 100
    const y = ((e.clientY - top) / height) * 100
    setMousePos({ x, y })
  }

  useEffect(() => {
    if (!api) {
      return
    }
  }, [api])

  useEffect(() => {
    const values = Array.from(searchParams.values())

    if (values && api) {
      const index = gallery.findIndex((item) => {
        if (!item.variantOption) return false

        let variantID: DefaultDocumentIDType

        if (typeof item.variantOption === 'object') {
          variantID = item.variantOption.id
        } else variantID = item.variantOption

        return Boolean(values.find((value) => value === String(variantID)))
      })
      if (index !== -1) {
        setCurrent(index)
        api.scrollTo(index, true)
      }
    }
  }, [searchParams, api, gallery])

  return (
    <div>
      <div
        className="relative w-full aspect-square md:aspect-[4/5] overflow-hidden rounded-none border border-border mb-4 bg-muted/30 cursor-zoom-in group"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        onMouseMove={handleMouseMove}
      >
        <div
          className={`relative w-full h-full transition-transform duration-200 ease-out ${isHovering ? 'scale-[1.85]' : 'scale-100'}`}
          style={{ transformOrigin: `${mousePos.x}% ${mousePos.y}%` }}
        >
          {gallery.map((item, i) => (
            <div
              key={`${typeof item.image === 'object' && item.image ? item.image.id : 'img'}-${i}`}
              className={`absolute inset-0 w-full h-full transition-opacity duration-200 ${
                i === current ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
              aria-hidden={i !== current}
            >
              <Media
                resource={item.image}
                className="w-full h-full"
                imgClassName="w-full h-full object-cover"
                priority={i === 0}
              />
            </div>
          ))}
        </div>
        {!isHovering && (
          <span className="hidden md:inline-block absolute bottom-3 right-3 z-20 px-2.5 py-1 bg-background/85 backdrop-blur-sm border border-border text-xs uppercase tracking-widest text-muted-foreground pointer-events-none">
            Hover to zoom
          </span>
        )}
      </div>

      {gallery.length > 1 && (
        <Carousel setApi={setApi} className="w-full" opts={{ align: 'start', loop: false }}>
        <CarouselContent>
          {gallery.map((item, i) => {
            if (typeof item.image !== 'object') return null

            return (
              <CarouselItem
                className="basis-1/5"
                key={`${item.image.id}-${i}`}
                onClick={() => setCurrent(i)}
              >
                <GridTileImage active={i === current} media={item.image} />
              </CarouselItem>
            )
          })}
        </CarouselContent>
      </Carousel>
      )}
    </div>
  )
}
