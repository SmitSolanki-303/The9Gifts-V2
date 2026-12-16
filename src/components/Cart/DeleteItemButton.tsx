'use client'

import type { CartItem } from '@/components/Cart'
import { useCartUI } from '@/providers/CartUI'
import clsx from 'clsx'
import { XIcon } from 'lucide-react'
import React from 'react'

export function DeleteItemButton({ item }: { item: CartItem }) {
  const { optimisticRemoveItem } = useCartUI()
  const itemId = item.id
  const isOptimisticPending = Boolean(itemId && String(itemId).startsWith('optimistic-'))

  return (
    <form>
      <button
        aria-label="Remove cart item"
        className={clsx(
          'ease hover:cursor-pointer flex h-[17px] w-[17px] items-center justify-center rounded-full bg-neutral-500 transition-all duration-200',
          {
            'cursor-not-allowed px-0 opacity-50': !itemId || isOptimisticPending,
          },
        )}
        disabled={!itemId || isOptimisticPending}
        onClick={(e: React.FormEvent<HTMLButtonElement>) => {
          e.preventDefault()
          if (itemId) optimisticRemoveItem(itemId)
        }}
        type="button"
      >
        <XIcon className="hover:text-accent-3 mx-px h-4 w-4 text-white dark:text-black" />
      </button>
    </form>
  )
}
