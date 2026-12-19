import type { Metadata } from 'next'
import Image from 'next/image'

export const metadata: Metadata = {
  title: 'Coming Soon',
  description:
    'The9Gifts — A private atelier of curated gifts. Our new experience is launching soon.',
}

export default function ComingSoonPage() {
  return (
    <main className="min-h-[80vh] bg-background text-foreground flex items-center justify-center px-6 py-24">
      <div className="max-w-2xl mx-auto text-center space-y-8">
        <div className="flex justify-center">
          <Image
            src="/images/the9gifts-logo.png"
            alt="The9Gifts"
            width={72}
            height={72}
            className="h-16 w-auto object-contain"
            priority
          />
        </div>

        <p className="uppercase tracking-widest text-xs font-semibold text-muted-foreground">
          The9Gifts Atelier
        </p>

        <h1 className="font-serif italic text-4xl sm:text-5xl md:text-6xl tracking-tight leading-tight">
          Something thoughtful is on the way.
        </h1>

        <p className="font-sans text-base sm:text-lg text-muted-foreground max-w-lg mx-auto leading-relaxed">
          We are crafting a curated collection of bespoke corporate gifts, custom merchandise, and
          signature hampers. Our storefront will be opening soon.
        </p>

        <div className="pt-4 border-t border-border/60 max-w-xs mx-auto">
          <p className="uppercase tracking-widest text-xs font-semibold text-muted-foreground">
            Launching Soon
          </p>
        </div>
      </div>
    </main>
  )
}
