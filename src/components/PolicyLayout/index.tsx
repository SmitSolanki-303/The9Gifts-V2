import React from 'react'

type Props = {
  eyebrow: string
  title: string
  lastUpdated: string
  children: React.ReactNode
}

export function PolicyLayout({ eyebrow, title, lastUpdated, children }: Props) {
  return (
    <section className="bg-background py-16 md:py-24">
      <div className="container mx-auto max-w-3xl px-4">
        <div className="border-b border-border pb-8 mb-10">
          <p className="text-xs uppercase tracking-widest font-semibold text-muted-foreground mb-3">
            {eyebrow}
          </p>
          <h1 className="font-serif italic text-4xl md:text-5xl text-foreground">{title}</h1>
          <p className="text-xs text-muted-foreground mt-4">Last updated: {lastUpdated}</p>
        </div>
        <div className="prose prose-neutral dark:prose-invert max-w-none font-sans text-sm md:text-base leading-relaxed space-y-6">
          {children}
        </div>
      </div>
    </section>
  )
}
