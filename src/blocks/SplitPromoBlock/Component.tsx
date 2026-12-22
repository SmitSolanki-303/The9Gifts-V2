import type { Media } from '@/payload-types'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

type Promo = {
  title: string
  subtitle?: string | null
  image: Media | string
  link: string
  buttonLabel?: string | null
  id?: string | null
}

type Props = {
  promos?: Promo[] | null
}

export const SplitPromoBlock: React.FC<Props> = ({ promos }) => {
  if (!promos || promos.length < 2) return null

  return (
    <section className="w-full py-8 bg-background">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {promos.slice(0, 2).map((promo, idx) => {
            const imageUrl = typeof promo.image === 'object' && promo.image?.url ? promo.image.url : promo.image

            return (
              <Link 
                key={promo.id || idx} 
                href={promo.link || '#'}
                className="group relative w-full overflow-hidden aspect-[4/5] md:aspect-square lg:aspect-[4/3] bg-muted flex flex-col justify-end p-8 sm:p-12"
              >
                {imageUrl && (
                  <Image
                    src={imageUrl as string}
                    alt={promo.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-[1.05]"
                  />
                )}
                {/* Eased multi-stop scrim overlay for text readability without hard stop lines */}
                <div className="absolute inset-0 bg-eased-scrim-t pointer-events-none opacity-85 group-hover:opacity-95 transition-opacity duration-300"></div>
                
                <div className="relative z-10 text-white translate-y-4 group-hover:translate-y-0 transition-transform duration-500 ease-out">
                  {promo.subtitle && (
                    <p className="text-xs uppercase tracking-widest font-semibold mb-3 opacity-90">{promo.subtitle}</p>
                  )}
                  <h3 className="font-serif italic text-4xl md:text-5xl mb-6">{promo.title}</h3>
                  <div className="inline-flex items-center text-sm uppercase tracking-widest border-b border-white pb-1 group-hover:border-primary group-hover:text-primary transition-colors">
                    {promo.buttonLabel || 'Discover'}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
