import { Button } from '@/components/ui/button'
import Link from 'next/link'
import Image from 'next/image'

type Category = { name: string; image: string | any; href: string }

type Props = {
  eyebrow?: string
  title?: string
  subtitle?: string
  primaryCta?: { label: string; href: string }
  secondaryCta?: { label: string; href: string }
  categories?: Category[]
}

const defaultCategories: Category[] = [
  {
    name: 'Birthdays',
    image:
      'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?q=80&w=400&auto=format&fit=crop',
    href: '/shop?category=birthday',
  },
  {
    name: 'Anniversary',
    image:
      'https://images.unsplash.com/photo-1583847268964-b28e5f8f90c4?q=80&w=400&auto=format&fit=crop',
    href: '/shop?category=anniversary',
  },
  {
    name: 'Corporate',
    image:
      'https://images.unsplash.com/photo-1556761175-5973dc0f32b7?q=80&w=400&auto=format&fit=crop',
    href: '/shop?category=corporate',
  },
  {
    name: 'Apparel',
    image:
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=400&auto=format&fit=crop',
    href: '/shop?category=apparel',
  },
  {
    name: 'Hampers',
    image:
      'https://images.unsplash.com/photo-1607344645866-009c320b63e0?q=80&w=400&auto=format&fit=crop',
    href: '/shop?category=hampers',
  },
  {
    name: 'Combos',
    image:
      'https://images.unsplash.com/photo-1563241527-3004b7be0ffd?q=80&w=400&auto=format&fit=crop',
    href: '/shop?category=combos',
  },
]

export function LandingHero({
  eyebrow = 'Premium Gifting',
  title = 'Celebrate Every Emotion',
  subtitle = 'Discover customized apparel, curated gift hampers, and bespoke printed products to make every occasion memorable.',
  primaryCta = { label: 'Shop Gifts', href: '/shop' },
  secondaryCta = { label: 'Explore Hampers', href: '#collection' },
  categories = defaultCategories,
}: Props) {
  return (
    <section className="relative flex flex-col bg-background text-foreground pb-24">
      <div className="container relative z-10 flex flex-col items-center justify-center pt-24 pb-16">
        <div className="max-w-4xl text-center">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.72px] text-muted-foreground">
            {eyebrow}
          </p>

          <h1 className="mb-8 font-serif italic text-6xl md:text-8xl lg:text-[110px] leading-tight tracking-tight text-foreground">
            {title}
          </h1>

          <p className="mb-12 font-body text-lg text-muted-foreground mx-auto max-w-2xl">
            {subtitle}
          </p>

          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="rounded-none bg-foreground text-background hover:bg-foreground/90 px-8 tracking-widest uppercase text-xs"
            >
              <Link href={primaryCta.href}>{primaryCta.label}</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-none border-foreground text-foreground hover:bg-foreground/5 px-8 tracking-widest uppercase text-xs"
            >
              <Link href={secondaryCta.href}>{secondaryCta.label}</Link>
            </Button>
          </div>
        </div>
      </div>
      
      {/* Full Bleed Imagery underneath the text */}
      <div className="relative w-full h-[60vh] md:h-[80vh] overflow-hidden select-none px-4 md:px-8">
        <div className="relative w-full h-full overflow-hidden bg-muted">
           <Image
              src="https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=1600&auto=format&fit=crop"
              alt="Premium Gifts"
              fill
              priority
              sizes="100vw"
              className="object-cover"
           />
        </div>
      </div>
    </section>
  )
}
