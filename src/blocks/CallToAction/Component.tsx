import React from 'react'

import { CMSLink } from '@/components/Link'
import { RichText } from '@/components/RichText'
import type { CallToActionBlock as CTABlockProps } from '@/payload-types'

export const CallToActionBlock: React.FC<
  CTABlockProps & {
    id?: string | number
    className?: string
  }
> = ({ links, richText }) => {
  return (
    <section className="w-full py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div
          className="overflow-hidden rounded-none border border-border bg-background text-foreground"
          data-theme="dark"
        >
          <div className="flex flex-col gap-10 p-10 md:flex-row md:items-center md:justify-between md:p-20">
            <div className="max-w-2xl">
              {richText && (
                <RichText
                  className="mb-0 prose-headings:font-serif prose-headings:italic prose-headings:font-normal prose-headings:text-4xl md:prose-headings:text-5xl prose-headings:leading-tight prose-headings:text-foreground prose-p:font-sans prose-p:text-base md:prose-p:text-lg prose-p:text-muted-foreground"
                  data={richText}
                  enableGutter={false}
                />
              )}
            </div>
            <div className="flex flex-col gap-4 sm:flex-row shrink-0 mt-4 md:mt-0">
              {(links || []).map(({ link }, i) => {
                return (
                  <CMSLink
                    key={i}
                    size="lg"
                    className="rounded-none bg-primary text-primary-foreground hover:bg-primary/90 border-none shadow-none text-xs uppercase tracking-[0.2em] font-semibold px-8 py-5 transition-colors"
                    {...link}
                  />
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
