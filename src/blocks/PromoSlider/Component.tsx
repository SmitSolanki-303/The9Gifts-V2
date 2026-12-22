'use client'

import type { Media } from '@/payload-types'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'
import { Autoplay } from 'swiper/modules'
import { Swiper, SwiperSlide, useSwiper } from 'swiper/react'

// Import Swiper styles
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'

type Banner = {
  image: Media | string
  link: string
  id?: string | null
}

type Props = {
  banners?: Banner[] | null
}

const SliderNavigation = () => {
  const swiper = useSwiper()

  return (
    <>
      <button
        onClick={() => swiper.slidePrev()}
        className="absolute bottom-3 right-14 md:bottom-auto md:right-auto md:left-3 md:top-1/2 md:-translate-y-1/2 z-10 flex h-9 w-9 md:h-10 md:w-10 items-center justify-center rounded-none border border-border bg-background/95 text-foreground backdrop-blur transition-colors duration-200 hover:bg-foreground hover:text-background cursor-pointer"
        aria-label="Previous slide"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m15 18-6-6 6-6" />
        </svg>
      </button>
      <button
        onClick={() => swiper.slideNext()}
        className="absolute bottom-3 right-3 md:bottom-auto md:right-3 md:top-1/2 md:-translate-y-1/2 z-10 flex h-9 w-9 md:h-10 md:w-10 items-center justify-center rounded-none border border-border bg-background/95 text-foreground backdrop-blur transition-colors duration-200 hover:bg-foreground hover:text-background cursor-pointer"
        aria-label="Next slide"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m9 18 6-6-6-6" />
        </svg>
      </button>
    </>
  )
}

export const PromoSliderBlock: React.FC<Props> = ({ banners }) => {
  if (!banners || banners.length === 0) return null

  return (
    <section className="w-full py-10 md:py-12 overflow-hidden bg-background">
      <div className="container mx-auto px-4">
        <div className="relative w-full">
          <Swiper
            modules={[Autoplay]}
            spaceBetween={16}
            slidesPerView={1}
            centeredSlides={true}
            // pagination ={{ clickable: true, dynamicBullets: true }}
            autoplay={{ delay: 5000, disableOnInteraction: false }}
            loop={banners.length > 2} // Only loop if we have enough banners
            breakpoints={{
              768: {
                slidesPerView: 1.5,
                spaceBetween: 20,
              },
              1024: {
                slidesPerView: 2.15,
                spaceBetween: 24,
              },
              1280: {
                slidesPerView: 2.25,
                spaceBetween: 32,
              },
            }}
            className="w-full [&>.swiper-wrapper]:flex"
          >
            {banners.map((banner, index) => {
              const imageUrl =
                typeof banner.image === 'object' && banner.image?.url
                  ? banner.image.url
                  : banner.image

              return (
                <SwiperSlide key={banner.id || index}>
                  <Link
                    href={banner.link || '#'}
                    className="block overflow-hidden transition-opacity hover:opacity-95"
                  >
                    <div className="relative w-full aspect-[16/9] md:aspect-[21/9] max-h-[500px] bg-muted flex items-center justify-center">
                      {imageUrl && (
                        <Image
                          src={imageUrl as string}
                          alt={`Promo banner ${index + 1}`}
                          fill
                          sizes="(max-width: 768px) 100vw, 1400px"
                          priority={index === 0}
                          className="object-cover"
                        />
                      )}
                    </div>
                  </Link>
                </SwiperSlide>
              )
            })}

            <SliderNavigation />
          </Swiper>
        </div>
      </div>
    </section>
  )
}
