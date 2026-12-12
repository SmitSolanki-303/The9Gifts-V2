'use client'

import React from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import clsx from 'clsx'

type Props = {
  currentPage: number
  totalPages: number
}

export function ShopPagination({ currentPage, totalPages }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  if (totalPages <= 1) return null

  const goToPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString())
    if (page <= 1) {
      params.delete('page')
    } else {
      params.set('page', String(page))
    }
    const qs = params.toString()
    router.push(qs ? `${pathname}?${qs}` : pathname)
  }

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)

  return (
    <nav
      aria-label="Shop pagination"
      className="mt-14 pt-8 border-t border-border flex items-center justify-between gap-4"
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={currentPage <= 1}
        onClick={() => goToPage(currentPage - 1)}
        className="rounded-none h-9 px-4 uppercase tracking-widest text-[11px] font-semibold gap-1.5"
      >
        <ChevronLeft className="w-3.5 h-3.5" />
        <span>Previous</span>
      </Button>

      <div className="flex items-center gap-1.5">
        {pages.map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => goToPage(page)}
            aria-current={page === currentPage ? 'page' : undefined}
            className={clsx(
              'w-9 h-9 text-xs font-medium border transition-colors cursor-pointer',
              page === currentPage
                ? 'bg-foreground text-background border-foreground'
                : 'bg-background text-muted-foreground border-border hover:text-foreground hover:border-foreground/40',
            )}
          >
            {page}
          </button>
        ))}
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={currentPage >= totalPages}
        onClick={() => goToPage(currentPage + 1)}
        className="rounded-none h-9 px-4 uppercase tracking-widest text-[11px] font-semibold gap-1.5"
      >
        <span>Next</span>
        <ChevronRight className="w-3.5 h-3.5" />
      </Button>
    </nav>
  )
}
