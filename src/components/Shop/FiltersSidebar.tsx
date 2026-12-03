'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { Checkbox } from '@/components/ui/checkbox'
import { Slider } from '@/components/ui/slider'
import { ChevronDown } from 'lucide-react'
import clsx from 'clsx'
import type { Category, Occasion } from '@/payload-types'

type Props = {
  categories: Category[]
  occasions: Occasion[]
}

export function FiltersSidebar({ categories, occasions }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [priceRange, setPriceRange] = useState([0, 25000])
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({})

  const selectedCategories = searchParams.getAll('category')
  const selectedCategoriesKey = selectedCategories.join(',')
  const selectedOccasions = searchParams.getAll('occasion')
  const minPrice = searchParams.get('minPrice')
  const maxPrice = searchParams.get('maxPrice')

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    selectedOccasions.length > 0 ||
    Boolean(minPrice) ||
    Boolean(maxPrice)

  useEffect(() => {
    if (minPrice && maxPrice) {
      setPriceRange([parseInt(minPrice, 10), parseInt(maxPrice, 10)])
    } else {
      setPriceRange([0, 25000])
    }
  }, [minPrice, maxPrice])

  // Auto-expand any main category whose subcategory is currently active in the URL
  useEffect(() => {
    if (!selectedCategoriesKey) return
    const activeIds = selectedCategoriesKey.split(',').filter(Boolean)
    setExpandedCategories((prev) => {
      let changed = false
      const next = { ...prev }
      categories.forEach((cat: any) => {
        const parentId = typeof cat.parent === 'object' ? cat.parent?.id : cat.parent
        if (parentId && activeIds.includes(String(cat.id)) && !next[String(parentId)]) {
          next[String(parentId)] = true
          changed = true
        }
      })
      return changed ? next : prev
    })
  }, [selectedCategoriesKey, categories])

  const toggleExpandCategory = (id: string) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [id]: !prev[id],
    }))
  }

  const createQueryString = useCallback(
    (name: string, value: string, action: 'add' | 'remove' | 'set') => {
      const params = new URLSearchParams(searchParams.toString())

      if (action === 'set') {
        params.set(name, value)
      } else if (action === 'add') {
        params.append(name, value)
      } else if (action === 'remove') {
        const values = params.getAll(name)
        params.delete(name)
        values.filter((v) => v !== value).forEach((v) => params.append(name, v))
      }

      params.delete('page')
      return params.toString()
    },
    [searchParams],
  )

  const handleCategoryToggle = (id: string, checked: boolean) => {
    const qs = createQueryString('category', id, checked ? 'add' : 'remove')
    router.push(pathname + (qs ? '?' + qs : ''), { scroll: false })
  }

  const handleOccasionToggle = (id: string, checked: boolean) => {
    const qs = createQueryString('occasion', id, checked ? 'add' : 'remove')
    router.push(pathname + (qs ? '?' + qs : ''), { scroll: false })
  }

  const handlePriceCommit = (value: number[]) => {
    const qs = createQueryString('minPrice', value[0].toString(), 'set')
    const params = new URLSearchParams(qs)
    params.set('maxPrice', value[1].toString())
    router.push(pathname + '?' + params.toString(), { scroll: false })
  }

  const handleResetFilters = () => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('category')
    params.delete('occasion')
    params.delete('minPrice')
    params.delete('maxPrice')
    params.delete('page')
    const qs = params.toString()
    router.push(pathname + (qs ? '?' + qs : ''), { scroll: false })
  }

  const mainCategories = categories.filter((cat: any) => !cat.parent)

  return (
    <div className="w-full flex flex-col gap-8">
      {/* Sidebar Header */}
      <div className="flex items-baseline justify-between pb-4 border-b border-border">
        <h2 className="font-serif italic text-2xl text-foreground">Refine</h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="text-[11px] uppercase tracking-widest font-semibold text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors cursor-pointer"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Categories (Independent thin scroll) */}
      <div className="flex flex-col gap-3">
        <h3 className="text-[11px] uppercase tracking-[0.2em] font-semibold text-muted-foreground pb-2 border-b border-border/60">
          Categories
        </h3>
        <div className="flex flex-col divide-y divide-border/40 max-h-[340px] overflow-y-auto pr-2 [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-border hover:[&::-webkit-scrollbar-thumb]:bg-muted-foreground/40">
          {mainCategories.map((mainCat: any) => {
            const children = categories.filter((c: any) => {
              const parentId = typeof c.parent === 'object' ? c.parent?.id : c.parent
              return parentId && String(parentId) === String(mainCat.id)
            })
            const isExpanded = Boolean(expandedCategories[String(mainCat.id)])
            const isChecked = selectedCategories.includes(String(mainCat.id))

            return (
              <div key={mainCat.id} className="py-2.5 first:pt-1 last:pb-1">
                <div className="flex items-start justify-between gap-2">
                  <label
                    htmlFor={`cat-${mainCat.id}`}
                    className="flex items-start gap-2.5 cursor-pointer group flex-1"
                  >
                    <Checkbox
                      id={`cat-${mainCat.id}`}
                      checked={isChecked}
                      onCheckedChange={(checked) =>
                        handleCategoryToggle(String(mainCat.id), checked as boolean)
                      }
                      className="mt-0.5 rounded-none border-foreground/30 data-[state=checked]:border-foreground shrink-0"
                    />
                    <span
                      className={clsx(
                        'font-sans text-sm leading-snug transition-colors',
                        isChecked
                          ? 'font-semibold text-foreground'
                          : 'font-normal text-foreground/85 group-hover:text-foreground',
                      )}
                    >
                      {mainCat.title}
                    </span>
                  </label>

                  {children.length > 0 && (
                    <button
                      type="button"
                      onClick={() => toggleExpandCategory(String(mainCat.id))}
                      className="p-1 -mr-1 text-muted-foreground hover:text-foreground transition-colors shrink-0 cursor-pointer"
                      aria-label={`Toggle ${mainCat.title} subcategories`}
                      aria-expanded={isExpanded}
                    >
                      <ChevronDown
                        className={clsx(
                          'w-4 h-4 transition-transform duration-200',
                          isExpanded ? 'rotate-180 text-foreground' : 'rotate-0',
                        )}
                      />
                    </button>
                  )}
                </div>

                {children.length > 0 && isExpanded && (
                  <div className="flex flex-col gap-2 pl-3.5 border-l border-border ml-2 mt-2.5 mb-1">
                    {children.map((sub: any) => {
                      const subChecked = selectedCategories.includes(String(sub.id))
                      return (
                        <label
                          key={sub.id}
                          htmlFor={`cat-${sub.id}`}
                          className="flex items-start gap-2.5 cursor-pointer group"
                        >
                          <Checkbox
                            id={`cat-${sub.id}`}
                            checked={subChecked}
                            onCheckedChange={(checked) =>
                              handleCategoryToggle(String(sub.id), checked as boolean)
                            }
                            className="mt-0.5 rounded-none border-foreground/30 data-[state=checked]:border-foreground shrink-0"
                          />
                          <span
                            className={clsx(
                              'font-sans text-[13px] leading-snug transition-colors',
                              subChecked
                                ? 'font-medium text-foreground'
                                : 'text-muted-foreground group-hover:text-foreground',
                            )}
                          >
                            {sub.title}
                          </span>
                        </label>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Occasions */}
      <div className="flex flex-col gap-3">
        <h3 className="text-[11px] uppercase tracking-[0.2em] font-semibold text-muted-foreground pb-2 border-b border-border/60">
          Occasions
        </h3>
        <div className="flex flex-col gap-2.5">
          {occasions.map((occ) => {
            const occChecked = selectedOccasions.includes(String(occ.id))
            return (
              <label
                key={occ.id}
                htmlFor={`occ-${occ.id}`}
                className="flex items-start gap-2.5 cursor-pointer group"
              >
                <Checkbox
                  id={`occ-${occ.id}`}
                  checked={occChecked}
                  onCheckedChange={(checked) =>
                    handleOccasionToggle(String(occ.id), checked as boolean)
                  }
                  className="mt-0.5 rounded-none border-foreground/30 data-[state=checked]:border-foreground shrink-0"
                />
                <span
                  className={clsx(
                    'font-sans text-sm leading-snug transition-colors',
                    occChecked
                      ? 'font-semibold text-foreground'
                      : 'text-foreground/80 group-hover:text-foreground',
                  )}
                >
                  {occ.title}
                </span>
              </label>
            )
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="flex flex-col gap-3">
        <h3 className="text-[11px] uppercase tracking-[0.2em] font-semibold text-muted-foreground pb-2 border-b border-border/60">
          Price Range
        </h3>
        <div className="pt-3 px-1">
          <Slider
            value={priceRange}
            max={25000}
            step={500}
            onValueChange={setPriceRange}
            onValueCommit={handlePriceCommit}
          />
        </div>
        <div className="flex justify-between font-sans text-xs text-muted-foreground mt-1">
          <span>₹{priceRange[0].toLocaleString('en-IN')}</span>
          <span>
            ₹{priceRange[1].toLocaleString('en-IN')}
            {priceRange[1] >= 25000 ? '+' : ''}
          </span>
        </div>
      </div>
    </div>
  )
}
