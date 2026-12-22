import type { Media } from '@/payload-types'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

export type TextItem = {
  text: string
  link?: string | null
  id?: string | null
}

export type LogoItem = {
  logo: Media | string | number
  name: string
  link?: string | null
  id?: string | null
}

export type MarqueeBlockProps = {
  type?: 'text' | 'logos' | null
  theme?: 'accent' | 'background' | 'muted' | 'primary' | null
  speed?: 'slow' | 'normal' | 'fast' | null
  pauseOnHover?: boolean | null
  items?: TextItem[] | null
  title?: string | null
  logos?: LogoItem[] | null
}

export const MarqueeBlock: React.FC<MarqueeBlockProps> = ({
  type = 'text',
  theme = 'accent',
  speed = 'normal',
  pauseOnHover = true,
  items,
  title,
  logos,
}) => {
  // Speed duration mapping
  const speedDuration = speed === 'slow' ? '45s' : speed === 'fast' ? '18s' : '30s'

  // Semantic theme classes adhering to design system tokens
  const themeClasses = {
    accent: 'bg-accent text-accent-foreground border-border',
    background: 'bg-background text-foreground border-border/60',
    muted: 'bg-muted text-muted-foreground border-border',
    primary: 'bg-primary text-primary-foreground border-primary/20',
  }[theme || 'accent']

  // Eased multi-stop fade gradient colors matching current theme (no hard stop line)
  const themeColorVar = {
    accent: 'var(--accent)',
    background: 'var(--background)',
    muted: 'var(--muted)',
    primary: 'var(--primary)',
  }[theme || 'accent']

  const leftMaskStyle: React.CSSProperties = {
    backgroundImage: `linear-gradient(to right, ${themeColorVar} 0%, color-mix(in srgb, ${themeColorVar} 72%, transparent) 28%, color-mix(in srgb, ${themeColorVar} 34%, transparent) 58%, color-mix(in srgb, ${themeColorVar} 10%, transparent) 82%, transparent 100%)`,
  }
  const rightMaskStyle: React.CSSProperties = {
    backgroundImage: `linear-gradient(to left, ${themeColorVar} 0%, color-mix(in srgb, ${themeColorVar} 72%, transparent) 28%, color-mix(in srgb, ${themeColorVar} 34%, transparent) 58%, color-mix(in srgb, ${themeColorVar} 10%, transparent) 82%, transparent 100%)`,
  }

  // --- TYPE 2: PARTNER LOGO / ICON MARQUEE ---
  if (type === 'logos') {
    if (!logos || logos.length === 0) return null

    // Symmetrically duplicate items to ensure a seamless infinite CSS loop
    const baseLogos = logos.length < 4 ? [...logos, ...logos] : logos
    const repeatedLogos = [...baseLogos, ...baseLogos]

    return (
      <section className={`w-full py-10 overflow-hidden border-y ${themeClasses}`}>
        <div className="container mx-auto px-4">
          {title && (
            <div className="text-center mb-8 md:mb-12">
              <h3 className="text-xs md:text-sm font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                {title}
              </h3>
            </div>
          )}

          <div className="relative w-full overflow-hidden">
            {/* Left & Right eased gradient fade masks for smooth infinite feel */}
            <div
              className="pointer-events-none absolute left-0 top-0 z-10 h-full w-16 md:w-32"
              style={leftMaskStyle}
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute right-0 top-0 z-10 h-full w-16 md:w-32"
              style={rightMaskStyle}
              aria-hidden="true"
            />

            {/* Scrolling Track */}
            <div
              className={`flex w-max items-center gap-10 sm:gap-16 md:gap-24 whitespace-nowrap animate-marquee ${
                pauseOnHover ? 'hover:[animation-play-state:paused]' : ''
              }`}
              style={{
                animation: `marquee-scroll ${speedDuration} linear infinite`,
              }}
            >
              {repeatedLogos.map((item, index) => {
                const logoUrl =
                  typeof item.logo === 'object' && item.logo && 'url' in item.logo
                    ? item.logo.url
                    : typeof item.logo === 'string'
                      ? item.logo
                      : null

                const content = (
                  <div
                    className="fade-group group relative flex h-16 sm:h-20 w-36 sm:w-44 shrink-0 items-center justify-center px-2 sm:px-4 transition-[opacity,filter] duration-300 opacity-90 md:opacity-60 md:hover:opacity-100 grayscale-0 md:grayscale md:hover:grayscale-0"
                    title={item.name}
                  >
                    {logoUrl ? (
                      <Image
                        src={logoUrl}
                        alt={item.name || 'Partner Logo'}
                        fill
                        sizes="(max-width: 640px) 144px, (max-width: 768px) 176px, 224px"
                        className="object-contain transition-transform duration-300 group-hover:scale-110"
                      />
                    ) : (
                      <span className="font-serif italic text-base md:text-lg font-medium">
                        {item.name}
                      </span>
                    )}
                  </div>
                )

                if (item.link) {
                  return (
                    <Link
                      key={`logo-${item.id || item.name}-${index}`}
                      href={item.link}
                      target={item.link.startsWith('http') ? '_blank' : undefined}
                      rel={item.link.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="cursor-pointer"
                    >
                      {content}
                    </Link>
                  )
                }

                return <div key={`logo-${item.id || item.name}-${index}`}>{content}</div>
              })}
            </div>
          </div>
        </div>
      </section>
    )
  }

  // --- TYPE 1: TEXT MARQUEE (DEFAULT) ---
  if (!items || items.length === 0) return null

  // Symmetrically duplicate items for seamless continuous ticker
  const baseItems = items.length < 4 ? [...items, ...items] : items
  const displayItems = [...baseItems, ...baseItems]

  return (
    <div className={`w-full py-3.5 overflow-hidden border-y ${themeClasses}`}>
      <div className="relative w-full overflow-hidden">
        {/* Left & Right eased subtle edge masks */}
        <div
          className="pointer-events-none absolute left-0 top-0 z-10 h-full w-12 md:w-24"
          style={leftMaskStyle}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute right-0 top-0 z-10 h-full w-12 md:w-24"
          style={rightMaskStyle}
          aria-hidden="true"
        />

        <div
          className={`flex w-max items-center gap-10 md:gap-14 whitespace-nowrap px-4 animate-marquee ${
            pauseOnHover ? 'hover:[animation-play-state:paused]' : ''
          }`}
          style={{
            animation: `marquee-scroll ${speedDuration} linear infinite`,
          }}
        >
          {displayItems.map((item, index) => {
            const inner = (
              <div className="flex items-center gap-6 text-xs md:text-sm tracking-[0.2em] uppercase font-semibold">
                <span className="transition-colors hover:text-primary">{item.text}</span>
                <span className="text-primary/60 text-[10px]" aria-hidden="true">
                  ✦
                </span>
              </div>
            )

            if (item.link) {
              return (
                <Link
                  key={`text-${item.id || item.text}-${index}`}
                  href={item.link}
                  className="transition-opacity hover:opacity-80"
                >
                  {inner}
                </Link>
              )
            }

            return <div key={`text-${item.id || item.text}-${index}`}>{inner}</div>
          })}
        </div>
      </div>
    </div>
  )
}
