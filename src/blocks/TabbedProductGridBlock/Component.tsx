'use client'

import type { Media } from '@/payload-types'
import Image from 'next/image'
import Link from 'next/link'
import React, { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'

type Product = {
  title: string
  price?: string | null
  image: Media | string
  link: string
  badge?: string | null
  id?: string | null
}

type Tab = {
  tabName: string
  products?: Product[] | null
  id?: string | null
}

type Props = {
  title: string
  tabs?: Tab[] | null
}

export const TabbedProductGridBlock: React.FC<Props> = ({ title, tabs }) => {
  const [activeTab, setActiveTab] = useState(0)

  if (!tabs || tabs.length === 0) return null

  const activeProducts = tabs[activeTab]?.products || []

  return (
    <section className="w-full py-16 md:py-24 bg-background">
      <div className="container mx-auto">
        <div className="flex flex-col items-center mb-12">
          <h2 className="font-serif italic text-4xl md:text-5xl text-foreground mb-8 text-center">{title}</h2>
          
          <div className="flex flex-wrap justify-center gap-6 md:gap-10 border-b border-border/60 pb-1">
            {tabs.map((tab, idx) => (
              <button
                key={tab.id || idx}
                onClick={() => setActiveTab(idx)}
                className={`relative whitespace-nowrap pb-3 text-sm font-medium uppercase tracking-widest transition-colors ${
                  activeTab === idx ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.tabName}
                {activeTab === idx && (
                  <motion.div
                    layoutId="activeTabIndicator"
                    className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-primary"
                    initial={false}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="min-h-[400px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="fade-group grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8"
            >
              {activeProducts.map((product, pIdx) => {
                const imageUrl = typeof product.image === 'object' && product.image?.url ? product.image.url : product.image
                return (
                  <Link
                    key={product.id || pIdx}
                    href={product.link || '#'}
                    className="group flex flex-col"
                  >
                    <div className="relative aspect-[3/4] w-full mb-4 bg-muted overflow-hidden">
                      {product.badge && (
                        <div className="absolute top-3 left-3 z-10 bg-background text-foreground text-xs font-bold uppercase tracking-wider px-2 py-1 shadow-tinted-surface">
                          {product.badge}
                        </div>
                      )}
                      
                      {imageUrl && (
                        <Image
                          src={imageUrl as string}
                          alt={product.title}
                          fill
                          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      )}
                      
                      {/* Hover action bar */}
                      <div className="absolute inset-x-0 bottom-0 bg-background/95 backdrop-blur text-center py-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                        <span className="text-xs font-semibold uppercase tracking-widest text-foreground hover:text-primary transition-colors">
                          Quick View
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex flex-col text-center mt-2">
                      <h3 className="text-sm font-medium text-foreground mb-1 group-hover:text-primary transition-colors">
                        {product.title}
                      </h3>
                      {product.price && (
                        <p className="text-sm text-muted-foreground font-serif italic">
                          {product.price}
                        </p>
                      )}
                    </div>
                  </Link>
                )
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
