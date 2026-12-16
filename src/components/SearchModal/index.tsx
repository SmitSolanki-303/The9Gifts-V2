'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { SearchIcon, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Media } from '@/components/Media'

type SearchModalProps = {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
}

export function SearchModal({ isOpen, setIsOpen }: SearchModalProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<any[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const router = useRouter()
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setIsOpen(true)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [setIsOpen])

  useEffect(() => {
    if (query.length < 2) {
      setResults([])
      setIsSearching(false)
      return
    }

    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    const controller = new AbortController()

    setIsSearching(true)
    timeoutRef.current = setTimeout(async () => {
      try {
        const q = encodeURIComponent(query)
        const res = await fetch(
          `/api/products?where[or][0][title][like]=${q}&where[or][1][searchTags][like]=${q}&where[or][2][shortDescription][like]=${q}&limit=8&depth=1&select[title]=true&select[slug]=true&select[priceInINR]=true&select[gallery]=true&select[meta]=true`,
          { signal: controller.signal },
        )
        const data = await res.json()
        setResults(data.docs || [])
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          console.error('Search failed:', err)
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false)
        }
      }
    }, 250)

    return () => {
      controller.abort()
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [query])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      setIsOpen(false)
      router.push(`/shop?q=${encodeURIComponent(query)}`)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-2xl p-0 gap-0 bg-card overflow-hidden shadow-sm border-border rounded-sm">
        <form onSubmit={handleSubmit} className="flex items-center border-b border-border/40 px-4">
          <SearchIcon className="w-5 h-5 text-muted-foreground mr-2 shrink-0" />
          <input
            className="flex h-14 w-full bg-transparent py-3 text-lg outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
            placeholder="Search for products, categories, or occasions..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          {isSearching && <Loader2 className="w-5 h-5 animate-spin text-primary shrink-0" />}
        </form>

        <div className="max-h-[60vh] overflow-y-auto">
          {query.length >= 2 && results.length === 0 && !isSearching && (
            <div className="p-12 text-center text-muted-foreground">
              No products found for <span className="font-semibold text-foreground">"{query}"</span>
            </div>
          )}

          {results.length > 0 && (
            <div className="p-2 space-y-1">
              <div className="px-2 py-1.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Products
              </div>
              {results.map((product) => {
                const mainImage = product.gallery?.[0]?.image || product.meta?.image
                return (
                  <Link
                    key={product.id}
                    href={`/products/${product.slug}`}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-4 p-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors group"
                  >
                    <div className="w-12 h-12 relative rounded overflow-hidden bg-muted shrink-0 border border-border">
                      {mainImage && (
                        <Media
                          resource={mainImage}
                          fill
                          className="object-cover transition-transform group-hover:scale-110"
                        />
                      )}
                    </div>
                    <div className="flex flex-col flex-1 min-w-0">
                      <span className="text-sm font-semibold text-foreground truncate">
                        {product.title}
                      </span>
                      <span className="text-xs text-muted-foreground truncate">
                        ₹{product.priceInINR?.toLocaleString() || 'Contact for price'}
                      </span>
                    </div>
                  </Link>
                )
              })}
              
              <div className="p-2 pt-4 border-t border-border/30 mt-2">
                <button 
                  onClick={handleSubmit}
                  className="text-xs w-full text-center text-primary font-semibold hover:underline flex justify-center items-center gap-1"
                >
                  See all results for "{query}"
                </button>
              </div>
            </div>
          )}
          
          {query.length === 0 && (
            <div className="p-6">
              <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                Quick Links
              </div>
              <div className="flex flex-wrap gap-2">
                {['Drinkware', 'Apparel', 'Corporate', 'Diwali'].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setQuery(term)
                    }}
                    className="px-3 py-1.5 rounded-none border border-border bg-muted/50 text-foreground text-xs uppercase tracking-wider hover:bg-foreground hover:text-background transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
