'use client'

import React from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function ShopSort() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const currentSort = searchParams.get('sort') || '-createdAt'

  const handleSortChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('sort', value)
    router.push(pathname + '?' + params.toString(), { scroll: false })
  }

  return (
    <div className="flex items-center gap-4">
      <span className="text-sm text-muted-foreground uppercase tracking-widest font-semibold hidden sm:inline-block">Sort By</span>
      <Select value={currentSort} onValueChange={handleSortChange}>
        <SelectTrigger className="w-[180px] rounded-sm">
          <SelectValue placeholder="Sort By" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="-createdAt">Newest Arrivals</SelectItem>
          <SelectItem value="priceInINR">Price: Low to High</SelectItem>
          <SelectItem value="-priceInINR">Price: High to Low</SelectItem>
          <SelectItem value="title">Alphabetical: A-Z</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}
