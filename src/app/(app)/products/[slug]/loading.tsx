import React from 'react'

export default function ProductLoading() {
  return (
    <div className="container mx-auto px-4 pt-8 md:pt-12 pb-16">
      <div className="flex flex-col lg:flex-row gap-8 lg:gap-14 items-start">
        <div className="w-full basis-full lg:basis-1/2">
          <div className="aspect-square md:aspect-[4/5] w-full bg-muted/50 animate-pulse" />
        </div>
        <div className="w-full basis-full lg:basis-1/2 space-y-6">
          <div className="h-4 w-32 bg-muted/60 animate-pulse" />
          <div className="h-10 w-3/4 bg-muted/60 animate-pulse" />
          <div className="h-8 w-40 bg-muted/50 animate-pulse" />
          <div className="space-y-2 pt-4">
            <div className="h-4 w-full bg-muted/40 animate-pulse" />
            <div className="h-4 w-5/6 bg-muted/40 animate-pulse" />
            <div className="h-4 w-2/3 bg-muted/40 animate-pulse" />
          </div>
          <div className="h-12 w-full bg-muted/60 animate-pulse mt-6" />
        </div>
      </div>
    </div>
  )
}
