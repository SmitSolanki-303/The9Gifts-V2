import React from 'react'

type Props = {
  items?: {
    text: string
    id?: string | null
  }[] | null
}

export const MarqueeBlock: React.FC<Props> = ({ items }) => {
  if (!items || items.length === 0) return null

  // Duplicate items for seamless scrolling if there are too few
  const displayItems = items.length < 5 ? [...items, ...items, ...items, ...items] : [...items, ...items]

  return (
    <div className="w-full bg-accent text-accent-foreground py-3 overflow-hidden border-y border-border">
      <div className="flex w-max animate-carousel items-center gap-12 whitespace-nowrap px-6">
        {displayItems.map((item, index) => (
          <div key={`${item.id || 'item'}-${index}`} className="flex items-center gap-4 text-xs tracking-[0.2em] uppercase font-semibold">
            <span>{item.text}</span>
            <span className="h-1 w-1 rounded-full bg-foreground/30"></span>
          </div>
        ))}
      </div>
    </div>
  )
}
