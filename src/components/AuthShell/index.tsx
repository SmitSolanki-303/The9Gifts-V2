'use client'

import React from 'react'
import { Package, FileText, MapPin } from 'lucide-react'
import { useWebsiteSettings } from '@/providers/WebsiteSettings'

interface AuthShellProps {
  eyebrow: string
  title: string
  subtitle: string
  children: React.ReactNode
}

export const AuthShell: React.FC<AuthShellProps> = ({
  eyebrow,
  title,
  subtitle,
  children,
}) => {
  const settings = useWebsiteSettings()

  return (
    <section className="py-12 md:py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto border border-border bg-card rounded-none grid grid-cols-1 md:grid-cols-12 overflow-hidden">
        {/* Left Editorial Brand Panel */}
        <div className="md:col-span-5 bg-muted p-8 md:p-10 flex flex-col justify-between border-b md:border-b-0 md:border-r border-border">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] font-semibold text-muted-foreground">
              Client Atelier
            </p>
            <h2 className="font-serif italic text-3xl text-foreground mt-3">
              {settings.brandName}
            </h2>
            <p className="text-[11px] uppercase tracking-widest text-muted-foreground mt-1">
              {settings.brandTagline}
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed mt-5">
              {settings.brandDescription}
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-border/70 space-y-3.5 text-xs text-foreground/80">
            <div className="flex items-center gap-3">
              <Package className="w-4 h-4 text-muted-foreground shrink-0" strokeWidth={1.5} />
              <span>Track live production &amp; dispatch updates</span>
            </div>
            <div className="flex items-center gap-3">
              <FileText className="w-4 h-4 text-muted-foreground shrink-0" strokeWidth={1.5} />
              <span>Download GST tax invoices anytime</span>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-muted-foreground shrink-0" strokeWidth={1.5} />
              <span>Manage saved corporate &amp; gift addresses</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-8 md:p-12 bg-card flex flex-col justify-center">
          <div className="mb-8">
            <p className="text-[11px] uppercase tracking-[0.22em] font-semibold text-muted-foreground">
              {eyebrow}
            </p>
            <h1 className="font-serif italic text-3xl md:text-4xl text-foreground mt-2">
              {title}
            </h1>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{subtitle}</p>
          </div>

          {children}
        </div>
        </div>
      </div>
    </section>
  )
}
