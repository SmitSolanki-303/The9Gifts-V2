'use client'

import React, { useEffect, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ShopSort } from '@/components/Shop/ShopSort'
import { FiltersSidebar } from '@/components/Shop/FiltersSidebar'
import { PRICE_BRACKET_MAP } from '@/lib/shop-filters'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import type { Category, Occasion } from '@/payload-types'

type Props = {
  totalDocs: number
  showingStart: number
  showingEnd: number
  categories: Category[]
  occasions: Occasion[]
}

export function ShopToolbar({
  totalDocs,
  showingStart,
  showingEnd,
  categories,
  occasions,
}: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const qParam = searchParams.get('q') || ''
  const [searchInput, setSearchInput] = useState(qParam)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  useEffect(() => {
    setSearchInput(qParam)
  }, [qParam])

  const selectedCategoryIds = searchParams.getAll('category')
  const selectedOccasionIds = searchParams.getAll('occasion')
  const selectedPrices = searchParams.getAll('price')

  const activeFilterCount =
    selectedCategoryIds.length +
    selectedOccasionIds.length +
    selectedPrices.length +
    (qParam ? 1 : 0)

  const applySearch = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value.trim()) {
      params.set('q', value.trim())
    } else {
      params.delete('q')
    }
    params.delete('page')
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }

  const removeFilter = (name: string, value?: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value !== undefined) {
      const remaining = params.getAll(name).filter((v) => v !== value)
      params.delete(name)
      remaining.forEach((v) => params.append(name, v))
    } else {
      params.delete(name)
    }
    params.delete('page')
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }

  const clearPrice = () => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('minPrice')
    params.delete('maxPrice')
    params.delete('page')
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }

  const clearAll = () => {
    const params = new URLSearchParams()
    const sort = searchParams.get('sort')
    if (sort) params.set('sort', sort)
    const qs = params.toString()
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }

  const categoryMap = new Map(categories.map((c) => [String(c.id), c.title]))
  const occasionMap = new Map(occasions.map((o) => [String(o.id), o.title]))

  return (
    <div className="mb-8 space-y-4">
      {/* Top Row: Search + Mobile Filters + Count + Sort */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border">
        <div className="flex items-center gap-3 w-full md:w-auto flex-1 max-w-md">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              applySearch(searchInput)
            }}
            className="relative flex-1"
          >
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search gifts, hampers, mugs..."
              className="rounded-none h-10 pl-9 pr-8 text-sm"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('')
                  if (qParam) applySearch('')
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </form>

          {/* Mobile Filters Drawer Trigger */}
          <Dialog open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
            <DialogTrigger asChild>
              <Button
                type="button"
                variant="outline"
                className="lg:hidden rounded-none h-10 px-3.5 uppercase tracking-widest text-[11px] font-semibold gap-2 shrink-0"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex items-center justify-center w-4 h-4 text-[10px] bg-foreground text-background">
                    {activeFilterCount}
                  </span>
                )}
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-none max-w-sm max-h-[85vh] overflow-y-auto p-6">
              <DialogHeader>
                <DialogTitle className="font-serif italic text-2xl font-normal text-left">
                  Filter Collection
                </DialogTitle>
              </DialogHeader>
              <div className="pt-2">
                <FiltersSidebar categories={categories} occasions={occasions} />
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex items-center justify-between md:justify-end gap-4">
          <p className="text-xs text-muted-foreground whitespace-nowrap">
            {totalDocs === 0
              ? 'No products found'
              : `Showing ${showingStart}–${showingEnd} of ${totalDocs} ${totalDocs === 1 ? 'result' : 'results'}`}
          </p>
          <ShopSort />
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground mr-1">
            Active:
          </span>

          {qParam && (
            <button
              type="button"
              onClick={() => removeFilter('q')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs border border-border bg-muted/60 hover:bg-muted text-foreground transition-colors cursor-pointer"
            >
              <span>Search: &ldquo;{qParam}&rdquo;</span>
              <X className="w-3 h-3 text-muted-foreground" />
            </button>
          )}

          {selectedCategoryIds.map((id) => (
            <button
              key={`cat-${id}`}
              type="button"
              onClick={() => removeFilter('category', id)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs border border-border bg-muted/60 hover:bg-muted text-foreground transition-colors cursor-pointer"
            >
              <span>{categoryMap.get(id) || `Category #${id}`}</span>
              <X className="w-3 h-3 text-muted-foreground" />
            </button>
          ))}

          {selectedOccasionIds.map((id) => (
            <button
              key={`occ-${id}`}
              type="button"
              onClick={() => removeFilter('occasion', id)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs border border-border bg-muted/60 hover:bg-muted text-foreground transition-colors cursor-pointer"
            >
              <span>{occasionMap.get(id) || `Occasion #${id}`}</span>
              <X className="w-3 h-3 text-muted-foreground" />
            </button>
          ))}

          {selectedPrices.map((priceId) => (
            <button
              key={`price-${priceId}`}
              type="button"
              onClick={() => removeFilter('price', priceId)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs border border-border bg-muted/60 hover:bg-muted text-foreground transition-colors cursor-pointer"
            >
              <span>{PRICE_BRACKET_MAP.get(priceId)?.label || priceId}</span>
              <X className="w-3 h-3 text-muted-foreground" />
            </button>
          ))}

          <button
            type="button"
            onClick={clearAll}
            className="text-[11px] uppercase tracking-widest font-semibold text-muted-foreground hover:text-foreground underline underline-offset-4 ml-1 cursor-pointer"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  )
}
