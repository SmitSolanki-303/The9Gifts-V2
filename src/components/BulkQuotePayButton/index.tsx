'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { LoadingSpinner } from '@/components/LoadingSpinner'

declare global {
  interface Window {
    Razorpay?: any
  }
}

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false)
    if (window.Razorpay) return resolve(true)
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

type BulkQuotePayButtonProps = {
  quoteId: string | number
  quoteNumber: string
  finalTotalAmount: number
  customerName?: string
  customerEmail?: string
  customerPhone?: string
}

export function BulkQuotePayButton({
  quoteId,
  quoteNumber,
  finalTotalAmount,
  customerName,
  customerEmail,
  customerPhone,
}: BulkQuotePayButtonProps) {
  const router = useRouter()
  const [isPaying, setIsPaying] = useState(false)

  const handlePay = async () => {
    setIsPaying(true)
    try {
      const createRes = await fetch(`/api/b2b-quotes/${quoteId}/create-payment`, {
        method: 'POST',
      })
      const createData = await createRes.json()

      if (!createRes.ok || !createData.success) {
        throw new Error(createData.message || 'Unable to start payment.')
      }

      if (createData.isMock) {
        const verifyRes = await fetch(`/api/b2b-quotes/${quoteId}/verify-payment`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            razorpay_order_id: createData.orderId,
            razorpay_payment_id: `pay_mock_bulk_${Date.now()}`,
            isMock: true,
          }),
        })
        const verifyData = await verifyRes.json()
        if (!verifyRes.ok || !verifyData.success) {
          throw new Error(verifyData.message || 'Payment verification failed.')
        }
        toast.success('100% payment completed! Your invoice is now ready.')
        router.refresh()
        return
      }

      const loaded = await loadRazorpayScript()
      if (!loaded || !window.Razorpay) {
        throw new Error('Failed to load Razorpay checkout. Please try again.')
      }

      const rzp = new window.Razorpay({
        key: createData.keyId,
        amount: createData.amount,
        currency: createData.currency || 'INR',
        name: 'The9Gifts',
        description: `100% Payment for Bulk Order ${quoteNumber}`,
        order_id: createData.orderId,
        prefill: {
          name: customerName || '',
          email: customerEmail || '',
          contact: customerPhone || '',
        },
        handler: async (response: {
          razorpay_order_id: string
          razorpay_payment_id: string
          razorpay_signature: string
        }) => {
          try {
            const verifyRes = await fetch(`/api/b2b-quotes/${quoteId}/verify-payment`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                isMock: false,
              }),
            })
            const verifyData = await verifyRes.json()
            if (!verifyRes.ok || !verifyData.success) {
              throw new Error(verifyData.message || 'Payment verification failed.')
            }
            toast.success('100% payment completed! Your invoice is now ready.')
            router.refresh()
          } catch (err: any) {
            toast.error(err.message || 'Payment verification failed.')
          } finally {
            setIsPaying(false)
          }
        },
        modal: {
          ondismiss: () => {
            setIsPaying(false)
          },
        },
      })

      rzp.open()
    } catch (err: any) {
      toast.error(err.message || 'Could not initiate payment.')
      setIsPaying(false)
    }
  }

  return (
    <Button
      type="button"
      onClick={() => void handlePay()}
      disabled={isPaying}
      className="rounded-sm uppercase tracking-wider text-xs font-semibold"
    >
      {isPaying ? (
        <span className="flex items-center gap-2">
          <LoadingSpinner /> Processing...
        </span>
      ) : (
        `Pay ₹${Number(finalTotalAmount).toLocaleString('en-IN')} (100%) Now`
      )}
    </Button>
  )
}
