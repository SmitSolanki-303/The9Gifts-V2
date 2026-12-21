'use client'

import React, { useEffect, useState } from 'react'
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
import { PhoneInput, isValidPhoneNumber, toE164Phone } from '@/components/ui/phone-input'
import { useAuth } from '@/providers/Auth'
import { useAddresses } from '@payloadcms/plugin-ecommerce/client/react'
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
  const { user } = useAuth()
  const { addresses } = useAddresses()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [customerType, setCustomerType] = useState<'personal' | 'corporate'>('personal')
  const [phoneTouched, setPhoneTouched] = useState(false)

  const [formData, setFormData] = useState({
    customerName: '',
    companyName: '',
    gstin: '',
    email: '',
    phone: '',
    quantity: mode === 'sample' ? '1' : '',
    customizationNotes: '',
  })

  // Auto-fill from logged-in user & saved address; keep blank for guests
  useEffect(() => {
    if (!isOpen) return

    if (user) {
      const savedAddress = addresses?.[0] as { phone?: string | null; company?: string | null } | undefined
      setFormData((prev) => ({
        ...prev,
        customerName: prev.customerName || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || (savedAddress?.phone ? toE164Phone(savedAddress.phone) : ''),
        companyName: prev.companyName || savedAddress?.company || '',
      }))
    } else {
      setFormData({
        customerName: '',
        companyName: '',
        gstin: '',
        email: '',
        phone: '',
        quantity: mode === 'sample' ? '1' : '',
        customizationNotes: '',
      })
      setPhoneTouched(false)
    }
  }, [isOpen, user, addresses, mode])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  const phoneError =
    phoneTouched && (!formData.phone || !isValidPhoneNumber(formData.phone))
      ? 'Please enter a valid phone number for the selected country.'
      : null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setPhoneTouched(true)

    if (!formData.phone || !isValidPhoneNumber(formData.phone)) {
      toast.error('Please enter a valid phone number for the selected country.')
      return
    }

    setIsSubmitting(true)

    try {
      const res = await fetch('/api/b2b-quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          customerType,
          product: typeof product === 'object' ? product.id : product,
        }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to submit quote.')
      }

      setIsSuccess(true)
      toast.success('Your bulk order inquiry has been sent to our team!')
    } catch (err: any) {
      toast.error(err.message || 'An error occurred while submitting.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto bg-card p-0 border-border rounded-sm shadow-sm">
        <div className="p-8">
          {isSuccess ? (
            <div className="flex flex-col items-center justify-center text-center py-10 space-y-4">
              <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-sm flex items-center justify-center mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <DialogTitle className="font-serif italic text-3xl text-foreground">Request Received</DialogTitle>
              <DialogDescription className="text-base text-muted-foreground max-w-sm">
                Thank you for your inquiry. Our team will contact you shortly to confirm final quantity,
                pricing, and share a 100% advance payment link. Your tax invoice will be issued once
                payment is complete.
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
                    {mode === 'sample' ? 'Direct Order Enquiry' : 'Personal & Corporate Bulk Orders'}
                  </span>
                </div>
                <DialogTitle className="font-serif italic text-3xl text-foreground">
                  {mode === 'sample' ? 'Quick Order Enquiry' : 'Request a Bulk Order'}
                </DialogTitle>
                <DialogDescription className="text-sm text-muted-foreground">
                  {mode === 'sample' ? (
                    <>
                      Ordering a single or small quantity of <strong className="text-foreground">{product.title}</strong>? Share your details and our team will send a quick payment link and dispatch timeline.
                    </>
                  ) : (
                    <>
                      Ordering <strong className="text-foreground">{product.title}</strong> in bulk for personal events or corporate gifting? Share your requirements below.
                    </>
                  )}
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="space-y-5">
                {mode === 'bulk' && (
                  <div className="space-y-2">
                    <Label>Order Type *</Label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setCustomerType('personal')}
                        className={`p-3 border rounded-sm text-left transition-all cursor-pointer ${
                          customerType === 'personal'
                            ? 'border-primary bg-primary/5 ring-1 ring-primary'
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <span className="text-xs font-semibold uppercase tracking-wider text-foreground block">
                          Personal (B2C)
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          Weddings, events &amp; personal use
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setCustomerType('corporate')}
                        className={`p-3 border rounded-sm text-left transition-all cursor-pointer ${
                          customerType === 'corporate'
                            ? 'border-primary bg-primary/5 ring-1 ring-primary'
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <span className="text-xs font-semibold uppercase tracking-wider text-foreground block">
                          Corporate (B2B)
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          Companies, teams &amp; GST billing
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                <div className={mode === 'bulk' && customerType === 'corporate' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-2'}>
                  <div className="space-y-2">
                    <Label htmlFor="customerName">Full Name *</Label>
                    <Input id="customerName" name="customerName" required value={formData.customerName} onChange={handleChange} placeholder="John Doe" />
                  </div>
                  {mode === 'bulk' && customerType === 'corporate' && (
                    <div className="space-y-2">
                      <Label htmlFor="companyName">Company Name *</Label>
                      <Input id="companyName" name="companyName" required value={formData.companyName} onChange={handleChange} placeholder="Acme Corp" />
                    </div>
                  )}
                </div>

                {mode === 'bulk' && customerType === 'corporate' && (
                  <div className="space-y-2">
                    <Label htmlFor="gstin">GSTIN (Optional)</Label>
                    <Input id="gstin" name="gstin" value={formData.gstin} onChange={handleChange} placeholder="22AAAAA0000A1Z5" />
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input id="email" type="email" name="email" required value={formData.email} onChange={handleChange} placeholder="john@company.com" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number *</Label>
                    <PhoneInput
                      id="phone"
                      value={formData.phone}
                      onChange={(val) => {
                        setPhoneTouched(true)
                        setFormData((prev) => ({ ...prev, phone: val }))
                      }}
                      required
                    />
                    {phoneError && <p className="text-xs text-destructive">{phoneError}</p>}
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

                <div className="rounded-sm border border-primary/30 bg-primary/5 p-3.5 text-xs text-muted-foreground space-y-1">
                  <p className="font-semibold text-foreground">
                    Note: For bulk orders, our team will contact you.
                  </p>
                  <p>
                    Bulk quantity and pricing are finalized directly by our team. 100% advance payment is
                    collected to confirm the order, and your invoice will be issued once payment is complete.
                  </p>
                </div>

                <div className="pt-2 border-t border-border/60">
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
