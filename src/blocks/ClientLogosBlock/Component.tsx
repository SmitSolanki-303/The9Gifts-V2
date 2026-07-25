import type { Media } from '@/payload-types'
import Image from 'next/image'
import React from 'react'

type LogoItem = {
  logo: Media | string
  altText: string
  id?: string | null
}

type Props = {
  title?: string | null
  logos?: LogoItem[] | null
}

export const ClientLogosBlock: React.FC<Props> = ({ title, logos }) => {
  if (!logos || logos.length === 0) return null

  return (
    <section className="w-full py-16 bg-background border-t border-border/50">
      <div className="container mx-auto text-center">
        {title && (
          <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground mb-12">
            {title}
          </h3>
        )}
        <div className="flex flex-wrap justify-center items-center gap-10 md:gap-16 opacity-60 grayscale hover:grayscale-0 transition-all duration-700">
          {logos.map((item, idx) => {
            const logoUrl = typeof item.logo === 'object' && item.logo?.url ? item.logo.url : item.logo

            return (
              <div key={item.id || idx} className="relative h-12 w-32 md:h-16 md:w-40 flex items-center justify-center transition-transform hover:scale-110 duration-300">
                {logoUrl && (
                  <Image
                    src={logoUrl as string}
                    alt={item.altText}
                    fill
                    sizes="(max-width: 768px) 150px, 200px"
                    className="object-contain"
                  />
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
