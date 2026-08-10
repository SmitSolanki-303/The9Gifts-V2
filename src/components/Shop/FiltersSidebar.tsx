'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { Checkbox } from '@/components/ui/checkbox'
import { Slider } from '@/components/ui/slider'
import { Label } from '@/components/ui/label'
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

  const selectedCategories = searchParams.getAll('category')
  const selectedOccasions = searchParams.getAll('occasion')
  const minPrice = searchParams.get('minPrice')
  const maxPrice = searchParams.get('maxPrice')

  useEffect(() => {
    if (minPrice && maxPrice) {
      setPriceRange([parseInt(minPrice, 10), parseInt(maxPrice, 10)])
    }
  }, [minPrice, maxPrice])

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
    router.push(pathname + '?' + qs, { scroll: false })
  }

  const handleOccasionToggle = (id: string, checked: boolean) => {
    const qs = createQueryString('occasion', id, checked ? 'add' : 'remove')
    router.push(pathname + '?' + qs, { scroll: false })
  }

  const handlePriceCommit = (value: number[]) => {
    let qs = createQueryString('minPrice', value[0].toString(), 'set')
    const params = new URLSearchParams(qs)
    params.set('maxPrice', value[1].toString())
    router.push(pathname + '?' + params.toString(), { scroll: false })
  }

  return (
    <div className="w-full flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <h3 className="text-sm uppercase tracking-widest font-semibold text-foreground">Categories</h3>
        <div className="flex flex-col gap-3">
          {categories.map((cat) => (
            <div key={cat.id} className="flex items-center space-x-2">
              <Checkbox 
                id={`cat-${cat.id}`} 
                checked={selectedCategories.includes(String(cat.id))}
                onCheckedChange={(checked) => handleCategoryToggle(String(cat.id), checked as boolean)}
              />
              <Label htmlFor={`cat-${cat.id}`} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                {cat.title}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="text-sm uppercase tracking-widest font-semibold text-foreground">Occasions</h3>
        <div className="flex flex-col gap-3">
          {occasions.map((occ) => (
            <div key={occ.id} className="flex items-center space-x-2">
              <Checkbox 
                id={`occ-${occ.id}`} 
                checked={selectedOccasions.includes(String(occ.id))}
                onCheckedChange={(checked) => handleOccasionToggle(String(occ.id), checked as boolean)}
              />
              <Label htmlFor={`occ-${occ.id}`} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                {occ.title}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="text-sm uppercase tracking-widest font-semibold text-foreground">Price Range</h3>
        <div className="pt-4 px-2">
          <Slider 
            value={priceRange} 
            max={25000} 
            step={500}
            onValueChange={setPriceRange}
            onValueCommit={handlePriceCommit}
          />
        </div>
        <div className="flex justify-between text-xs text-muted-foreground mt-2">
          <span>₹{priceRange[0]}</span>
          <span>₹{priceRange[1]}{priceRange[1] >= 25000 ? '+' : ''}</span>
        </div>
      </div>
    </div>
  )
}
