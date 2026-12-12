'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { Checkbox } from '@/components/ui/checkbox'
import { ChevronDown } from 'lucide-react'
import clsx from 'clsx'
import { PRICE_BRACKETS } from '@/lib/shop-filters'
import type { Category, Occasion } from '@/payload-types'

type Props = {
  categories: Category[]
  occasions: Occasion[]
}

export function FiltersSidebar({ categories, occasions }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({})
  const [openSections, setOpenSections] = useState({
    categories: true,
    occasions: false,
    price: true,
  })

  const toggleSection = (key: 'categories' | 'occasions' | 'price') => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const selectedCategories = searchParams.getAll('category')
  const selectedCategoriesKey = selectedCategories.join(',')
  const selectedOccasions = searchParams.getAll('occasion')
  const selectedPrices = searchParams.getAll('price')

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    selectedOccasions.length > 0 ||
    selectedPrices.length > 0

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

  const handlePriceToggle = (id: string, checked: boolean) => {
    const qs = createQueryString('price', id, checked ? 'add' : 'remove')
    router.push(pathname + (qs ? '?' + qs : ''), { scroll: false })
  }

  const handleResetFilters = () => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('category')
    params.delete('occasion')
    params.delete('price')
    params.delete('minPrice')
    params.delete('maxPrice')
    params.delete('page')
    const qs = params.toString()
    router.push(pathname + (qs ? '?' + qs : ''), { scroll: false })
  }

  useEffect(() => {
    if (selectedOccasions.length > 0) {
      setOpenSections((prev) => (prev.occasions ? prev : { ...prev, occasions: true }))
    }
  }, [selectedOccasions.length])

  const mainCategories = categories.filter((cat: any) => !cat.parent)

  return (
    <div className="w-full flex flex-col gap-5">
      {/* Sidebar Header */}
      <div className="flex items-baseline justify-between pb-3 border-b border-border">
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

      {/* Categories (Collapsible + Independent thin scroll) */}
      <div className="flex flex-col gap-2.5 pb-4 border-b border-border/60">
        <button
          type="button"
          onClick={() => toggleSection('categories')}
          className="flex items-center justify-between w-full text-left cursor-pointer group"
          aria-expanded={openSections.categories}
        >
          <span className="text-[11px] uppercase tracking-[0.2em] font-semibold text-muted-foreground group-hover:text-foreground transition-colors flex items-center gap-2">
            <span>Categories</span>
            {selectedCategories.length > 0 && (
              <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] bg-foreground text-background">
                {selectedCategories.length}
              </span>
            )}
          </span>
          <ChevronDown
            className={clsx(
              'w-4 h-4 text-muted-foreground transition-transform duration-200',
              openSections.categories ? 'rotate-180 text-foreground' : 'rotate-0',
            )}
          />
        </button>

        {openSections.categories && (
          <div className="flex flex-col divide-y divide-border/40 max-h-[240px] overflow-y-auto pr-2 [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-border hover:[&::-webkit-scrollbar-thumb]:bg-muted-foreground/40">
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
        )}
      </div>

      {/* Occasions (Collapsible + Independent thin scroll) */}
      <div className="flex flex-col gap-2.5 pb-4 border-b border-border/60">
        <button
          type="button"
          onClick={() => toggleSection('occasions')}
          className="flex items-center justify-between w-full text-left cursor-pointer group"
          aria-expanded={openSections.occasions}
        >
          <span className="text-[11px] uppercase tracking-[0.2em] font-semibold text-muted-foreground group-hover:text-foreground transition-colors flex items-center gap-2">
            <span>Occasions</span>
            {selectedOccasions.length > 0 && (
              <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] bg-foreground text-background">
                {selectedOccasions.length}
              </span>
            )}
          </span>
          <ChevronDown
            className={clsx(
              'w-4 h-4 text-muted-foreground transition-transform duration-200',
              openSections.occasions ? 'rotate-180 text-foreground' : 'rotate-0',
            )}
          />
        </button>

        {openSections.occasions && (
          <div className="flex flex-col gap-2 max-h-[210px] overflow-y-auto pr-2 [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-border hover:[&::-webkit-scrollbar-thumb]:bg-muted-foreground/40">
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
        )}
      </div>

      {/* Price Range (Collapsible Checkboxes) */}
      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={() => toggleSection('price')}
          className="flex items-center justify-between w-full text-left cursor-pointer group"
          aria-expanded={openSections.price}
        >
          <span className="text-[11px] uppercase tracking-[0.2em] font-semibold text-muted-foreground group-hover:text-foreground transition-colors flex items-center gap-2">
            <span>Price Range</span>
            {selectedPrices.length > 0 && (
              <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] bg-foreground text-background">
                {selectedPrices.length}
              </span>
            )}
          </span>
          <ChevronDown
            className={clsx(
              'w-4 h-4 text-muted-foreground transition-transform duration-200',
              openSections.price ? 'rotate-180 text-foreground' : 'rotate-0',
            )}
          />
        </button>

        {openSections.price && (
          <div className="flex flex-col gap-2 pt-1">
            {PRICE_BRACKETS.map((bracket) => {
              const priceChecked = selectedPrices.includes(bracket.id)
              return (
                <label
                  key={bracket.id}
                  htmlFor={`price-${bracket.id}`}
                  className="flex items-start gap-2.5 cursor-pointer group"
                >
                  <Checkbox
                    id={`price-${bracket.id}`}
                    checked={priceChecked}
                    onCheckedChange={(checked) =>
                      handlePriceToggle(bracket.id, checked as boolean)
                    }
                    className="mt-0.5 rounded-none border-foreground/30 data-[state=checked]:border-foreground shrink-0"
                  />
                  <span
                    className={clsx(
                      'font-sans text-sm leading-snug transition-colors',
                      priceChecked
                        ? 'font-semibold text-foreground'
                        : 'text-foreground/80 group-hover:text-foreground',
                    )}
                  >
                    {bracket.label}
                  </span>
                </label>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
