import React from 'react'

export default function CheckoutLoading() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-6">
          <div className="h-8 w-48 bg-muted/60 animate-pulse" />
          <div className="h-64 w-full bg-muted/40 animate-pulse" />
          <div className="h-40 w-full bg-muted/40 animate-pulse" />
        </div>
        <div className="lg:col-span-5">
          <div className="h-80 w-full bg-muted/50 animate-pulse" />
        </div>
      </div>
    </div>
  )
}
