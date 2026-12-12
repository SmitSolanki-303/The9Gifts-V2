'use client'

import React from 'react'

export default function Error({ error, reset }: { error: Error & { digest?: string }, reset: () => void }) {
  return (
    <div className="mx-auto my-12 flex max-w-xl flex-col rounded-sm border border-border bg-card p-8 md:p-12">
      <p className="text-xs uppercase tracking-[0.2em] font-semibold text-muted-foreground mb-2">
        Something went wrong
      </p>
      <h2 className="font-serif italic text-3xl text-foreground">Oh no!</h2>
      <p className="my-3 text-sm text-destructive">
        {error?.message || 'Unknown error occurred'}
      </p>
      <p className="my-2 text-sm text-muted-foreground leading-relaxed">
        There was an issue with our storefront. This could be a temporary issue, please try your
        action again.
      </p>
      <button
        className="mt-6 flex w-full items-center justify-center rounded-none bg-foreground text-background px-6 py-4 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-foreground/90 transition-colors cursor-pointer"
        onClick={() => reset()}
        type="button"
      >
        Try Again
      </button>
    </div>
  )
}
