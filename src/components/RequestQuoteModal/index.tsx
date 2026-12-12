'use client'

import React, { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import type { Product } from '@/payload-types'
import { CheckCircle2, FileText } from 'lucide-react'

type RequestQuoteModalProps = {
  isOpen: boolean
  setIsOpen: (open: boolean) => void
  product: Product
  mode?: 'bulk' | 'sample'
}

export function RequestQuoteModal({
  isOpen,
  setIsOpen,
  product,
  mode = 'bulk',
}: RequestQuoteModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  const [formData, setFormData] = useState({
    customerName: '',
    companyName: '',
    email: '',
    phone: '',
    quantity: mode === 'sample' ? '1' : '',
    customizationNotes: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const res = await fetch('/api/b2b-quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          product: typeof product === 'object' ? product.id : product,
        }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to submit quote.')
      }

      setIsSuccess(true)
      toast.success('Your quote request has been sent to our corporate team!')
    } catch (err: any) {
      toast.error(err.message || 'An error occurred while submitting.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[600px] bg-card p-0 overflow-hidden border-border rounded-sm shadow-sm">
        <div className="p-8">
          {isSuccess ? (
            <div className="flex flex-col items-center justify-center text-center py-10 space-y-4">
              <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-sm flex items-center justify-center mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <DialogTitle className="font-serif italic text-3xl text-foreground">Request Received</DialogTitle>
              <DialogDescription className="text-base text-muted-foreground max-w-sm">
                Thank you for your interest. Our corporate sales team will review your requirements and get back to you with a formal quotation shortly.
              </DialogDescription>
              <Button onClick={() => setIsOpen(false)} className="mt-8 px-8" size="lg">
                Close
              </Button>
            </div>
          ) : (
            <>
              <DialogHeader className="mb-6">
                <div className="flex items-center gap-3 mb-2 text-primary">
                  <FileText className="w-5 h-5" />
                  <span className="text-xs font-semibold uppercase tracking-widest">
                    {mode === 'sample' ? 'Direct Order Enquiry' : 'Corporate Gifting'}
                  </span>
                </div>
                <DialogTitle className="font-serif italic text-3xl text-foreground">
                  {mode === 'sample' ? 'Quick Order Enquiry' : 'Request a Bulk Quote'}
                </DialogTitle>
                <DialogDescription className="text-sm text-muted-foreground">
                  {mode === 'sample' ? (
                    <>
                      Ordering a single or small quantity of <strong className="text-foreground">{product.title}</strong>? Share your details and our team will send a quick payment link and dispatch timeline.
                    </>
                  ) : (
                    <>
                      Provide your target requirements for <strong className="text-foreground">{product.title}</strong>, and our team will prepare a custom proforma invoice with volume pricing.
                    </>
                  )}
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className={mode === 'bulk' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-2'}>
                  <div className="space-y-2">
                    <Label htmlFor="customerName">Full Name *</Label>
                    <Input id="customerName" name="customerName" required value={formData.customerName} onChange={handleChange} placeholder="John Doe" />
                  </div>
                  {mode === 'bulk' && (
                    <div className="space-y-2">
                      <Label htmlFor="companyName">Company Name</Label>
                      <Input id="companyName" name="companyName" value={formData.companyName} onChange={handleChange} placeholder="Acme Corp (Optional)" />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input id="email" type="email" name="email" required value={formData.email} onChange={handleChange} placeholder="john@company.com" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input id="phone" type="tel" name="phone" required pattern="[0-9]{10}" title="Please enter a valid 10-digit phone number" value={formData.phone} onChange={handleChange} placeholder="9876543210" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity *</Label>
                  <Input
                    id="quantity"
                    type="number"
                    name="quantity"
                    required
                    min="1"
                    value={formData.quantity}
                    onChange={handleChange}
                    placeholder={mode === 'sample' ? '1' : 'e.g. 100'}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="customizationNotes">Customization Requirements</Label>
                  <Textarea 
                    id="customizationNotes" 
                    name="customizationNotes" 
                    value={formData.customizationNotes} 
                    onChange={handleChange} 
                    placeholder="Describe your logo placement, packaging needs, or specific branding guidelines..."
                    className="h-24 resize-none"
                  />
                </div>

                <div className="pt-4 border-t border-border/60">
                  <Button type="submit" disabled={isSubmitting} className="w-full text-base h-12 uppercase tracking-widest font-semibold">
                    {isSubmitting ? (
                      <div className="flex items-center gap-2">
                        <LoadingSpinner /> Submitting...
                      </div>
                    ) : (
                      'Submit Inquiry'
                    )}
                  </Button>
                </div>
              </form>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
