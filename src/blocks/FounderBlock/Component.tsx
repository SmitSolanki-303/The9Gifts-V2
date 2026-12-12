import React from 'react'
import Image from 'next/image'
import { cn } from '@/utilities/cn'

export const FounderBlock: React.FC<any> = ({
  eyebrow,
  name,
  role,
  quote,
  bio,
  image,
  imagePosition = 'left',
}) => {
  const imageUrl = typeof image === 'object' ? image?.url : image
  const altText = typeof image === 'object' ? image?.alt || name : name

  if (!imageUrl) return null

  return (
    <section className="w-full py-16 md:py-24 bg-background">
      <div className="container mx-auto px-4">
        <div
          className={cn('flex flex-col lg:flex-row items-center gap-12 lg:gap-24', {
            'lg:flex-row-reverse': imagePosition === 'right',
          })}
        >
          {/* Image Side */}
          <div className="w-full lg:w-1/2">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm border border-border group">
              <Image
                src={imageUrl}
                alt={altText}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-1000 group-hover:scale-105"
                priority
              />
            </div>
          </div>

          {/* Text Side */}
          <div className="w-full lg:w-1/2 flex flex-col justify-center">
            {eyebrow && (
              <span className="text-xs uppercase tracking-widest font-semibold text-muted-foreground mb-4">
                {eyebrow}
              </span>
            )}
            
            <h2 className="text-3xl md:text-5xl font-serif italic text-foreground mb-8 leading-tight">
              &quot;{quote}&quot;
            </h2>
            
            <div className="w-16 h-[1px] bg-border mb-8" />
            
            <h3 className="text-xl md:text-2xl font-medium text-foreground mb-1">
              {name}
            </h3>
            <p className="text-sm uppercase tracking-widest text-muted-foreground mb-6">
              {role}
            </p>
            
            {bio && (
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed max-w-xl">
                {bio}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
