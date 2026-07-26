'use client'

import React from 'react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import type { Product } from '@/payload-types'

// Note: Ensure that the 'customizationFields' type is exported or accessible.
// Since it's an array of blocks, we use any for flexibility if payload-types isn't fully typed for blocks yet.
type Props = {
  customizationFields?: any[] | null
}

export function CustomizationFields({ customizationFields }: Props) {
  if (!customizationFields || customizationFields.length === 0) return null

  return (
    <div className="flex flex-col gap-4 mt-2">
      <h3 className="font-semibold text-base uppercase tracking-widest text-foreground/80">Personalize Your Order</h3>
      <div className="flex flex-col gap-4">
        {customizationFields.map((field, index) => {
          if (field.blockType === 'textInput') {
            return (
              <div key={index} className="flex flex-col gap-2">
                <Label htmlFor={`custom-text-${index}`} className="uppercase tracking-widest text-xs font-semibold text-muted-foreground mb-1">
                  {field.label} {field.required && <span className="text-destructive">*</span>}
                </Label>
                <Input
                  id={`custom-text-${index}`}
                  type="text"
                  placeholder={field.label}
                  required={field.required}
                  maxLength={field.maxLength}
                  className="rounded-none bg-transparent border-0 border-b border-border hover:border-foreground focus-visible:border-foreground focus-visible:ring-0 px-0 pb-2 shadow-none placeholder:text-muted-foreground/30 transition-colors"
                />
              </div>
            )
          }

          if (field.blockType === 'fileUpload') {
            return (
              <div key={index} className="flex flex-col gap-2">
                <Label htmlFor={`custom-file-${index}`} className="uppercase tracking-widest text-xs font-semibold text-muted-foreground mb-1">
                  {field.label} {field.required && <span className="text-destructive">*</span>}
                </Label>
                <Input
                  id={`custom-file-${index}`}
                  type="file"
                  required={field.required}
                  accept="image/png, image/jpeg, image/webp"
                  className="rounded-none bg-transparent border-0 border-b border-border hover:border-foreground focus-visible:border-foreground focus-visible:ring-0 px-0 pb-2 shadow-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90 cursor-pointer transition-colors"
                />
                <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wider mt-1">Supported formats: JPG, PNG, WEBP.</p>
              </div>
            )
          }

          return null
        })}
      </div>
    </div>
  )
}
