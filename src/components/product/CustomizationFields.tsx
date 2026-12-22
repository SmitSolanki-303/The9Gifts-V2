'use client'

import React, { useState } from 'react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { toast } from 'sonner'
import { Upload, X, FileCheck2, Loader2, Gift } from 'lucide-react'
import type { CustomizationData } from '@/lib/pricing'
import { truncateMiddle } from '@/utilities/truncateMiddle'

const FONT_OPTIONS = ['Modern Sans', 'Classic Serif', 'Script Elegance']
const PLACEMENT_OPTIONS = [
  'Front Center',
  'Left Chest',
  'Sleeve',
  'Engraved on Lid',
  'Custom Gift Tag',
]

type Props = {
  enableCustomization?: boolean | null
  enableNameInput?: boolean | null
  nameInputLabel?: string | null
  nameInputRequired?: boolean | null
  nameInputMaxLength?: number | null
  enableLogoUpload?: boolean | null
  logoUploadLabel?: string | null
  logoUploadRequired?: boolean | null
  enableFontAndPlacement?: boolean | null
  enableGiftWrap?: boolean | null
  value: CustomizationData
  onChange: (next: CustomizationData) => void
}

export function CustomizationFields({
  enableCustomization,
  enableNameInput,
  nameInputLabel,
  nameInputRequired,
  nameInputMaxLength,
  enableLogoUpload,
  logoUploadLabel,
  logoUploadRequired,
  enableFontAndPlacement,
  enableGiftWrap,
  value,
  onChange,
}: Props) {
  const [isUploading, setIsUploading] = useState(false)

  const showName = Boolean(enableCustomization && enableNameInput)
  const showLogo = Boolean(enableCustomization && enableLogoUpload)
  const showFontAndPlacement = Boolean(enableCustomization && enableFontAndPlacement)
  const showCustomizationSection = showName || showLogo || showFontAndPlacement

  if (!showCustomizationSection && !enableGiftWrap) {
    return null
  }

  const textLabel = nameInputLabel?.trim() || 'Enter Name / Custom Text'
  const logoLabel = logoUploadLabel?.trim() || 'Upload Logo / Artwork'
  const currentText = value.fields?.[textLabel] || ''
  const uploadedFile = value.uploadedFiles?.[logoLabel]

  const handleTextChange = (text: string) => {
    onChange({
      ...value,
      fields: {
        [textLabel]: text,
      },
    })
  }

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return
    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/upload-customization', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Upload failed')
      }

      onChange({
        ...value,
        uploadedFiles: {
          [logoLabel]: {
            mediaId: data.mediaId,
            url: data.url,
            filename: data.filename,
          },
        },
      })
      toast.success(`Uploaded "${data.filename}"`)
    } catch (err: any) {
      toast.error(err.message || 'Failed to upload file.')
    } finally {
      setIsUploading(false)
    }
  }

  const handleRemoveFile = () => {
    onChange({
      ...value,
      uploadedFiles: {},
    })
  }

  return (
    <div className="flex flex-col gap-5 mt-2">
      {showCustomizationSection && (
        <>
          <h3 className="font-semibold text-sm uppercase tracking-widest text-foreground/80">
            Personalize Your Order
          </h3>
          <div className="flex flex-col gap-4">
            {showName && (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="custom-name-input"
                    className="uppercase tracking-widest text-xs font-semibold text-muted-foreground"
                  >
                    {textLabel} {nameInputRequired && <span className="text-destructive">*</span>}
                  </Label>
                  {nameInputMaxLength && (
                    <span className="text-[11px] text-muted-foreground">
                      {currentText.length}/{nameInputMaxLength}
                    </span>
                  )}
                </div>
                <Input
                  id="custom-name-input"
                  type="text"
                  value={currentText}
                  onChange={(e) => handleTextChange(e.target.value)}
                  placeholder={
                    textLabel.toLowerCase().startsWith('enter ')
                      ? textLabel
                      : `Enter ${textLabel.toLowerCase()}`
                  }
                  required={Boolean(nameInputRequired)}
                  maxLength={nameInputMaxLength || undefined}
                  className="rounded-none bg-transparent border-0 border-b border-border hover:border-foreground focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring/50 px-0 pb-2 shadow-none placeholder:text-muted-foreground/40 transition-colors"
                />
              </div>
            )}

            {showLogo && (
              <div className="flex flex-col gap-2">
                <Label
                  htmlFor="custom-logo-upload"
                  className="uppercase tracking-widest text-xs font-semibold text-muted-foreground"
                >
                  {logoLabel} {logoUploadRequired && <span className="text-destructive">*</span>}
                </Label>

                {uploadedFile ? (
                  <div className="flex items-center justify-between p-3 border border-border bg-muted/40 rounded-sm">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileCheck2 className="w-4 h-4 text-success shrink-0" />
                      <span
                        className="text-xs font-medium whitespace-nowrap"
                        title={uploadedFile.filename}
                      >
                        {truncateMiddle(uploadedFile.filename, 30)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveFile}
                      className="text-muted-foreground hover:text-destructive p-1 cursor-pointer"
                      title="Remove uploaded file"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label
                    htmlFor="custom-logo-upload"
                    className="flex items-center justify-center gap-2 border border-dashed border-border hover:border-foreground p-4 rounded-sm cursor-pointer transition-colors bg-muted/20"
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-primary" />
                        <span className="text-xs uppercase tracking-widest font-semibold">
                          Uploading...
                        </span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 text-muted-foreground" />
                        <span className="text-xs uppercase tracking-widest font-semibold text-muted-foreground">
                          {logoLabel}
                        </span>
                      </>
                    )}
                    <input
                      id="custom-logo-upload"
                      type="file"
                      disabled={isUploading}
                      accept="image/png,image/jpeg,image/webp,image/svg+xml,application/pdf"
                      onChange={(e) => handleFileUpload(e.target.files?.[0])}
                      className="hidden"
                    />
                  </label>
                )}

                <p className="text-[10px] text-muted-foreground/70 uppercase tracking-wider">
                  Supported: PNG, JPG, WEBP, SVG, PDF (max 5 MB)
                </p>
              </div>
            )}

            {showFontAndPlacement && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="flex flex-col gap-1.5">
                  <Label className="uppercase tracking-widest text-[11px] font-semibold text-muted-foreground">
                    Engraving / Print Font
                  </Label>
                  <select
                    value={value.font || 'Classic Serif'}
                    onChange={(e) => onChange({ ...value, font: e.target.value })}
                    className="h-10 bg-background border border-border px-3 rounded-sm text-xs uppercase tracking-wider focus:outline-none focus:border-foreground"
                  >
                    {FONT_OPTIONS.map((font) => (
                      <option key={font} value={font}>
                        {font}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="uppercase tracking-widest text-[11px] font-semibold text-muted-foreground">
                    Logo / Text Placement
                  </Label>
                  <select
                    value={value.placement || 'Front Center'}
                    onChange={(e) => onChange({ ...value, placement: e.target.value })}
                    className="h-10 bg-background border border-border px-3 rounded-sm text-xs uppercase tracking-wider focus:outline-none focus:border-foreground"
                  >
                    {PLACEMENT_OPTIONS.map((place) => (
                      <option key={place} value={place}>
                        {place}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {enableGiftWrap && (
        <div className="border border-border/80 bg-muted/20 p-4 rounded-sm flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <Checkbox
              id="luxury-gift-wrap"
              checked={Boolean(value.giftWrap)}
              onCheckedChange={(checked) =>
                onChange({
                  ...value,
                  giftWrap: Boolean(checked),
                })
              }
              className="mt-0.5"
            />
            <label
              htmlFor="luxury-gift-wrap"
              className="text-xs leading-relaxed cursor-pointer flex-1"
            >
              <span className="font-semibold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5 text-primary" />
                Add Luxury Gift Packaging &amp; Wax-Sealed Note (+₹199)
              </span>
              <span className="block text-muted-foreground mt-0.5">
                Presented in our signature rigid keepsake box with a personalized card.
              </span>
            </label>
          </div>

          {value.giftWrap && (
            <div className="flex flex-col gap-1.5 pl-7">
              <Label
                htmlFor="gift-message"
                className="uppercase tracking-widest text-[11px] font-semibold text-muted-foreground"
              >
                Recipient Greeting Message (Optional)
              </Label>
              <textarea
                id="gift-message"
                rows={2}
                maxLength={250}
                value={value.giftMessage || ''}
                onChange={(e) => onChange({ ...value, giftMessage: e.target.value })}
                placeholder="Write your personalized note..."
                className="w-full bg-background border border-border p-2.5 rounded-sm text-xs focus:outline-none focus:border-foreground resize-none"
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
