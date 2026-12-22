'use client'

import { IconArrowLeft, IconArrowRight } from '@tabler/icons-react'
import { AnimatePresence, motion } from 'motion/react'
import Image from 'next/image'

import { useEffect, useState } from 'react'

type Testimonial = {
  quote: string
  name: string
  designation: string
  src: string
}
export const AnimatedTestimonials = ({
  testimonials,
  autoplay = false,
}: {
  testimonials: Testimonial[]
  autoplay?: boolean
}) => {
  const [active, setActive] = useState(0)

  const handleNext = () => {
    setActive((prev) => (prev + 1) % testimonials.length)
  }

  const handlePrev = () => {
    setActive((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }

  const isActive = (index: number) => {
    return index === active
  }

  useEffect(() => {
    if (autoplay) {
      const interval = setInterval(handleNext, 5000)
      return () => clearInterval(interval)
    }
  }, [autoplay])

  const randomRotateY = (index: number) => {
    return 0
  }
  return (
    <div className="relative z-0 mx-auto max-w-sm px-4 py-20 font-sans antialiased md:max-w-4xl md:px-8 lg:px-12">
      <div className="relative grid grid-cols-1 gap-20 md:grid-cols-2">
        <div>
          <div className="fade-group relative h-80 w-full bg-muted/40 rounded-sm overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={testimonials[active].src}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="absolute inset-0"
              >
                <Image
                  src={testimonials[active].src}
                  alt={testimonials[active].name}
                  width={500}
                  height={500}
                  draggable={false}
                  className="h-full w-full object-cover object-center"
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <div className="flex flex-col justify-between py-4">
          <motion.div
            key={active}
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -12, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <h3 className="text-2xl font-serif text-foreground">{testimonials[active].name}</h3>
            <p className="text-sm uppercase tracking-widest text-muted-foreground mt-1">
              {testimonials[active].designation}
            </p>
            <blockquote className="quote-hanging relative mt-8 pl-4 text-base font-normal italic text-foreground/85 leading-relaxed">
              <span
                aria-hidden="true"
                className="absolute left-0 top-0 select-none font-serif text-2xl leading-none text-primary/70"
              >
                &ldquo;
              </span>
              {testimonials[active].quote}&rdquo;
            </blockquote>
          </motion.div>
          <div className="flex gap-3 pt-12 md:pt-0">
            <button
              onClick={handlePrev}
              className="group/button flex h-10 w-10 items-center justify-center rounded-none border border-border bg-background hover:bg-foreground transition-colors cursor-pointer"
              aria-label="Previous testimonial"
            >
              <IconArrowLeft className="h-4 w-4 text-foreground group-hover/button:text-background transition-colors" />
            </button>
            <button
              onClick={handleNext}
              className="group/button flex h-10 w-10 items-center justify-center rounded-none border border-border bg-background hover:bg-foreground transition-colors cursor-pointer"
              aria-label="Next testimonial"
            >
              <IconArrowRight className="h-4 w-4 text-foreground group-hover/button:text-background transition-colors" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
