'use client'

import React, { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

export function NewsletterForm() {
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setIsSubmitting(true)
    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        toast.success(data.message || 'Subscribed successfully!')
        setEmail('')
      } else {
        toast.error(data.message || 'Could not subscribe.')
      }
    } catch {
      toast.error('Subscription failed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-3 max-w-xs w-full">
      <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-foreground">
        Atelier Updates &amp; Offers
      </p>
      <p className="text-xs text-muted-foreground leading-relaxed">
        Receive seasonal hamper launches and exclusive corporate gifting previews.
      </p>
      <form onSubmit={handleSubmit} className="flex gap-2 mt-1">
        <Input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          className="rounded-none bg-background border-border text-xs h-10"
        />
        <Button
          type="submit"
          disabled={isSubmitting}
          className="rounded-none uppercase tracking-widest text-[11px] font-semibold h-10 px-5 shrink-0 cursor-pointer"
        >
          {isSubmitting ? '...' : 'Join'}
        </Button>
      </form>
    </div>
  )
}
