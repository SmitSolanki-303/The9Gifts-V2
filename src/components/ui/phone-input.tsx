'use client'

import React from 'react'
import PhoneInputLib, { isValidPhoneNumber } from 'react-phone-number-input'
import 'react-phone-number-input/style.css'
import { cn } from '@/utilities/cn'

export { isValidPhoneNumber }

/**
 * Normalizes legacy 10-digit Indian phone numbers to E.164 (+91...) so
 * react-phone-number-input always receives a valid E.164 string.
 */
export function toE164Phone(value?: string | null): string {
  if (!value) return ''
  const trimmed = value.trim()
  if (!trimmed) return ''
  const digits = trimmed.replace(/[^0-9]/g, '')
  if (!digits) return ''
  if (trimmed.startsWith('+')) return `+${digits}`
  if (digits.length === 10) return `+91${digits}`
  return `+${digits}`
}

type PhoneInputProps = {
  id?: string
  value?: string
  onChange: (value: string) => void
  placeholder?: string
  required?: boolean
  disabled?: boolean
  className?: string
}

export function PhoneInput({
  id,
  value,
  onChange,
  placeholder = '98765 43210',
  required,
  disabled,
  className,
}: PhoneInputProps) {
  return (
    <div
      className={cn(
        'border-border bg-transparent selection:bg-primary selection:text-primary-foreground flex w-full min-w-0 items-center rounded-sm border px-4 py-2 text-base shadow-sm transition-[color,box-shadow,border-color] md:text-sm',
        'focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/60 focus-within:ring-offset-1',
        disabled && 'pointer-events-none cursor-not-allowed opacity-50',
        className,
      )}
    >
      <PhoneInputLib
        id={id}
        international
        defaultCountry="IN"
        countryCallingCodeEditable={false}
        value={toE164Phone(value) || undefined}
        onChange={(val) => onChange(val || '')}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        className="flex w-full items-center gap-2.5 [&_.PhoneInputCountry]:flex [&_.PhoneInputCountry]:items-center [&_.PhoneInputCountry]:gap-1.5 [&_.PhoneInputCountrySelect]:cursor-pointer [&_.PhoneInputCountrySelect]:bg-transparent [&_.PhoneInputInput]:w-full [&_.PhoneInputInput]:min-w-0 [&_.PhoneInputInput]:border-0 [&_.PhoneInputInput]:bg-transparent [&_.PhoneInputInput]:p-0 [&_.PhoneInputInput]:outline-none [&_.PhoneInputInput]:text-base [&_.PhoneInputInput]:md:text-sm [&_.PhoneInputInput]:text-foreground [&_.PhoneInputInput]:placeholder:text-muted-foreground/50"
      />
    </div>
  )
}
