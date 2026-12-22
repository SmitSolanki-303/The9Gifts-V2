'use client'

import { Media } from '@/components/Media'
import { Message } from '@/components/Message'
import { Price } from '@/components/Price'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/providers/Auth'
import { useTheme } from '@/providers/Theme'
import { Elements } from '@stripe/react-stripe-js'
import { loadStripe } from '@stripe/stripe-js'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { Suspense, useCallback, useEffect, useState, useMemo } from 'react'

import { cssVariables } from '@/cssVariables'
import { CheckoutForm } from '@/components/forms/CheckoutForm'
import { useAddresses, useCart, useCurrency, usePayments } from '@payloadcms/plugin-ecommerce/client/react'
import { useCartUI } from '@/providers/CartUI'
import { EditItemQuantityButton } from '@/components/Cart/EditItemQuantityButton'
import { DeleteItemButton } from '@/components/Cart/DeleteItemButton'
import { CheckoutAddresses } from '@/components/checkout/CheckoutAddresses'
import { CreateAddressModal } from '@/components/addresses/CreateAddressModal'
import { Address, Product } from '@/payload-types'
import { Checkbox } from '@/components/ui/checkbox'
import { AddressItem } from '@/components/addresses/AddressItem'
import { FormItem } from '@/components/forms/FormItem'
import { toast } from 'sonner'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { PhoneInput, isValidPhoneNumber } from '@/components/ui/phone-input'
import { CreditCard, QrCode, Truck, Tag, Check, X, ShieldCheck, Smartphone, CheckCircle2, Building2, User as UserIcon } from 'lucide-react'
import { calculateGiftWrapFee, calculateOrderBreakdown } from '@/lib/pricing'

const apiKey = `${process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || ''}`
const stripe = apiKey && apiKey !== 'undefined' ? loadStripe(apiKey) : null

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

export const CheckoutPage: React.FC = () => {
  const { user, setUser } = useAuth()
  const router = useRouter()
  const { cart: serverCart, clearCart } = useCart()
  const { displayCart } = useCartUI()
  const cart = displayCart ?? serverCart
  const { formatCurrency, currency } = useCurrency()
  const [error, setError] = useState<null | string>(null)
  const { theme } = useTheme()

  // Guest contact & inline delivery fields
  const [guestName, setGuestName] = useState('')
  const [email, setEmail] = useState(user?.email || '')
  const [guestPhone, setGuestPhone] = useState('')
  const [guestAddressLine1, setGuestAddressLine1] = useState('')
  const [guestAddressLine2, setGuestAddressLine2] = useState('')
  const [guestPostalCode, setGuestPostalCode] = useState('')
  const [guestCity, setGuestCity] = useState('')
  const [guestState, setGuestState] = useState('')
  const [isLookingUpPincode, setIsLookingUpPincode] = useState(false)

  // Payment states
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'stripe'>('razorpay')
  const [paymentData, setPaymentData] = useState<null | Record<string, unknown>>(null)
  const [isProcessingPayment, setProcessingPayment] = useState(false)
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false)
  const [showSimulatedModal, setShowSimulatedModal] = useState(false)
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null)
  const [pendingPaymentProof, setPendingPaymentProof] = useState<{
    razorpay_order_id?: string
    razorpay_payment_id?: string
    razorpay_signature?: string
    isMock?: boolean
  } | null>(null)

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('the9gifts_pending_payment')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed?.razorpay_payment_id) {
          setPendingPaymentProof(parsed)
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, [])

  // Address states
  const { initiatePayment } = usePayments()
  const { addresses } = useAddresses()
  const [shippingAddress, setShippingAddress] = useState<Partial<Address>>()
  const [billingAddress, setBillingAddress] = useState<Partial<Address>>()
  const [billingAddressSameAsShipping, setBillingAddressSameAsShipping] = useState(true)

  // Order Type & B2B Details
  const [orderType, setOrderType] = useState<'personal' | 'corporate'>('personal')
  const [hasSetOrderTypeManually, setHasSetOrderTypeManually] = useState(false)
  const [needPersonalGstInvoice, setNeedPersonalGstInvoice] = useState(false)
  const [companyName, setCompanyName] = useState('')
  const [gstin, setGstin] = useState('')

  // Coupon states
  const [couponCodeInput, setCouponCodeInput] = useState('')
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false)
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string
    discountAmount: number
    discountType: string
    discountValue: number
    message: string
  } | null>(null)

  const cartIsEmpty = !cart || !cart.items || !cart.items.length

  const effectiveEmail = user?.email || email
  const activeAddress = shippingAddress
  const activeBillingAddress = billingAddressSameAsShipping ? shippingAddress : billingAddress

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(effectiveEmail.trim())
  const isGuestPhoneValid = Boolean(guestPhone && isValidPhoneNumber(guestPhone))
  const isGuestPincodeValid = /^\d{6}$/.test(guestPostalCode.trim())

  const emailError =
    !user && email.trim().length > 0 && !isEmailValid
      ? 'Please enter a valid email address.'
      : null
  const phoneError =
    !user && guestPhone.trim().length > 0 && !isGuestPhoneValid
      ? 'Please enter a valid phone number for the selected country.'
      : null
  const pincodeError =
    !user && guestPostalCode.trim().length > 0 && !isGuestPincodeValid
      ? 'Please enter a valid 6-digit PIN code.'
      : null

  const canGoToPayment = Boolean(
    effectiveEmail &&
      isEmailValid &&
      (user || (isGuestPhoneValid && isGuestPincodeValid)) &&
      shippingAddress &&
      (billingAddressSameAsShipping || billingAddress),
  )

  const subtotal = cart?.subtotal || 0
  
  // Bulk quantity pricing is handled manually outside the website.
  const volumeDiscountAmount = 0

  const couponDiscountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0
  const giftWrapFee = useMemo(
    () => calculateGiftWrapFee((cart?.items as any[]) || []),
    [cart?.items],
  )
  const breakdown = useMemo(
    () =>
      calculateOrderBreakdown({
        subtotal,
        volumeDiscount: volumeDiscountAmount,
        couponDiscount: couponDiscountAmount,
        giftWrapFee,
        isFreeShippingCoupon: appliedCoupon?.discountType === 'free_shipping',
        shippingState: activeAddress?.state,
      }),
    [
      subtotal,
      volumeDiscountAmount,
      couponDiscountAmount,
      giftWrapFee,
      appliedCoupon?.discountType,
      activeAddress?.state,
    ],
  )
  const grandTotal = breakdown.grandTotal

  const totalItemCount = useMemo(
    () => (cart?.items || []).reduce((sum: number, item: any) => sum + (item?.quantity || 0), 0),
    [cart?.items],
  )

  useEffect(() => {
    if (!hasSetOrderTypeManually) {
      if (volumeDiscountAmount > 0 || totalItemCount >= 10) {
        setOrderType('corporate')
      } else {
        setOrderType('personal')
      }
    }
  }, [volumeDiscountAmount, totalItemCount, hasSetOrderTypeManually])

  const showB2BInvoicing = orderType === 'corporate' || needPersonalGstInvoice
  const effectiveCompanyName = showB2BInvoicing ? companyName.trim() : ''
  const effectiveGstin = showB2BInvoicing ? gstin.trim() : ''

  // Pre-load Razorpay script on mount
  useEffect(() => {
    void loadRazorpayScript()
  }, [])

  // Sync logged in user email & reset guest-only state
  useEffect(() => {
    if (user?.email) {
      setEmail(user.email)
    }
  }, [user])

  // Prefill default address ONLY for logged-in users (never leak saved addresses to guests)
  useEffect(() => {
    if (user && !shippingAddress && addresses && addresses.length > 0) {
      const defaultAddress = addresses[0]
      if (defaultAddress) {
        setShippingAddress(defaultAddress)
      }
    } else if (!user && shippingAddress && (shippingAddress as any).id) {
      setShippingAddress(undefined)
      setBillingAddress(undefined)
    }
  }, [user, addresses, shippingAddress])

  // Keep guest inline contact & address synced to shippingAddress
  useEffect(() => {
    if (user) return
    const nameParts = guestName.trim().split(/\s+/)
    const firstName = nameParts[0] || ''
    const lastName = nameParts.slice(1).join(' ')
    if (
      guestName.trim() &&
      guestPhone.trim() &&
      guestAddressLine1.trim() &&
      guestPostalCode.trim() &&
      guestCity.trim() &&
      guestState.trim()
    ) {
      setShippingAddress({
        firstName,
        lastName,
        phone: guestPhone.trim(),
        addressLine1: guestAddressLine1.trim(),
        addressLine2: guestAddressLine2.trim() || undefined,
        postalCode: guestPostalCode.trim(),
        city: guestCity.trim(),
        state: guestState.trim(),
        country: 'IN',
      })
    } else {
      setShippingAddress(undefined)
    }
  }, [
    user,
    guestName,
    guestPhone,
    guestAddressLine1,
    guestAddressLine2,
    guestPostalCode,
    guestCity,
    guestState,
  ])

  const handleGuestPincodeChange = async (value: string) => {
    const clean = value.replace(/\D/g, '').slice(0, 6)
    setGuestPostalCode(clean)
    if (clean.length === 6) {
      setIsLookingUpPincode(true)
      try {
        const res = await fetch(`/api/pincode/${clean}`)
        if (res.ok) {
          const data = await res.json()
          if (data.success) {
            if (data.city) setGuestCity(data.city)
            if (data.state) setGuestState(data.state)
          }
        }
      } catch {
        // Ignore network error; user can type city/state manually
      } finally {
        setIsLookingUpPincode(false)
      }
    }
  }

  // Apply Coupon Handler
  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!couponCodeInput.trim()) return

    setIsApplyingCoupon(true)
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: couponCodeInput.trim(),
          cartSubtotal: subtotal,
        }),
      })

      const data = await res.json()
      if (res.ok && data.valid) {
        setAppliedCoupon({
          code: data.code,
          discountAmount: data.discountAmount,
          discountType: data.discountType,
          discountValue: data.discountValue,
          message: data.message,
        })
        toast.success(data.message)
      } else {
        toast.error(data.message || 'Invalid coupon code.')
      }
    } catch (err) {
      toast.error('Failed to validate coupon code.')
    } finally {
      setIsApplyingCoupon(false)
    }
  }

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null)
    setCouponCodeInput('')
    toast.info('Coupon removed.')
  }

  // Complete Payment Verification helper
  const completePaymentVerification = async (paymentDetails: {
    razorpay_order_id?: string
    razorpay_payment_id?: string
    razorpay_signature?: string
    isMock?: boolean
  }) => {
    setPendingPaymentProof(paymentDetails)
    try {
      sessionStorage.setItem('the9gifts_pending_payment', JSON.stringify(paymentDetails))
    } catch {
      // Ignore storage errors
    }

    setIsVerifyingPayment(true)
    try {
      const verifyRes = await fetch('/api/payments/razorpay/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...paymentDetails,
          cart,
          customerEmail: effectiveEmail,
          shippingAddress: activeAddress,
          billingAddress: activeBillingAddress,
          couponCode: appliedCoupon?.code,
          couponDiscount: couponDiscountAmount,
          volumeDiscount: volumeDiscountAmount,
          totalAmount: grandTotal,
          companyName: effectiveCompanyName,
          gstin: effectiveGstin,
        }),
      })

      const verifyData = await verifyRes.json()
      toast.dismiss()
      if (verifyRes.ok && verifyData.success) {
        setPendingPaymentProof(null)
        try {
          sessionStorage.removeItem('the9gifts_pending_payment')
        } catch {
          // Ignore storage errors
        }
        toast.success('Payment verified! Order placed successfully.')
        if (clearCart) clearCart()
        const queryParams = new URLSearchParams()
        if (effectiveEmail) queryParams.set('email', effectiveEmail)
        if (verifyData.accessToken) queryParams.set('accessToken', verifyData.accessToken)
        queryParams.set('confirmed', 'true')
        const targetUrl = `/orders/${verifyData.orderId}?${queryParams.toString()}`
        if (verifyData.user) {
          setUser(verifyData.user)
          window.location.assign(targetUrl)
        } else {
          router.push(targetUrl)
          router.refresh()
        }
      } else {
        throw new Error(verifyData.message || 'Payment verification failed.')
      }
    } catch (err: any) {
      toast.dismiss()
      toast.error(err.message || 'Payment verification failed. Use "Retry Order Confirmation" below.')
      setIsVerifyingPayment(false)
      setProcessingPayment(false)
    }
  }

  // --- 1. Razorpay Payment Handler ---
  const handleRazorpayPayment = async () => {
    if (pendingPaymentProof?.razorpay_payment_id) {
      await completePaymentVerification(pendingPaymentProof)
      return
    }

    if (!canGoToPayment) {
      toast.error('Please provide your contact email and delivery address.')
      return
    }

    setProcessingPayment(true)
    setError(null)

    try {
      // 1. Create order on backend (also persists pending order snapshot for webhook recovery)
      const orderRes = await fetch('/api/payments/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cart,
          couponCode: appliedCoupon?.code,
          shippingState: activeAddress?.state,
          shippingAddress: activeAddress,
          billingAddress: activeBillingAddress,
          companyName: effectiveCompanyName,
          gstin: effectiveGstin,
          customerEmail: effectiveEmail,
          customerPhone: (activeAddress as any)?.phone || '',
          notes: {
            volumeDiscountAmount,
            companyName: effectiveCompanyName,
            gstin: effectiveGstin,
          },
        }),
      })

      const orderData = await orderRes.json()
      if (!orderRes.ok || !orderData.success) {
        throw new Error(orderData.message || 'Failed to initiate payment.')
      }

      setPendingOrderId(orderData.orderId)

      // 2. Sandbox / Dev Mock Mode (never triggered in production)
      if (orderData.isMock) {
        setShowSimulatedModal(true)
        return
      }

      // 3. Load Razorpay Checkout Script
      const isScriptLoaded = await loadRazorpayScript()
      if (!isScriptLoaded || typeof window === 'undefined' || !window.Razorpay) {
        throw new Error(
          'Unable to load Razorpay checkout. Please check your internet connection or disable script blockers and try again.',
        )
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'The 9 Gifts',
        description: 'Luxury Bespoke Gifting & Merchandise',
        order_id: orderData.orderId,
        prefill: {
          email: effectiveEmail,
          contact: (activeAddress as any)?.phone || '',
          name: `${(activeAddress as any)?.firstName || ''} ${(activeAddress as any)?.lastName || ''}`.trim(),
        },
        theme: {
          color: '#c79a42', // The9Gifts Gold
        },
        handler: async function (response: any) {
          await completePaymentVerification({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          })
        },
        modal: {
          ondismiss: function () {
            setProcessingPayment(false)
            toast.info('Payment cancelled.')
          },
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.open()
    } catch (err: any) {
      const msg = err.message || 'Payment processing failed.'
      setError(msg)
      toast.error(msg)
      setProcessingPayment(false)
    }
  }

  // --- 3. Stripe Payment Initiation ---
  const initiateStripePayment = useCallback(
    async (paymentID: string) => {
      try {
        const pData = (await initiatePayment(paymentID, {
          additionalData: {
            ...(effectiveEmail ? { customerEmail: effectiveEmail } : {}),
            billingAddress: activeBillingAddress,
            shippingAddress: activeAddress,
          },
        })) as Record<string, unknown>
        if (pData) {
          setPaymentData(pData)
        }
      } catch (error) {
        const errorData = error instanceof Error ? JSON.parse(error.message) : {}
        let errorMessage = 'An error occurred while initiating Stripe payment.'

        if (errorData?.cause?.code === 'OutOfStock') {
          errorMessage = 'One or more items in your cart are out of stock.'
        }

        setError(errorMessage)
        toast.error(errorMessage)
      }
    },
    [activeBillingAddress, activeAddress, effectiveEmail, initiatePayment],
  )

  if (isVerifyingPayment || (cartIsEmpty && isProcessingPayment)) {
    return (
      <div className="py-28 w-full flex flex-col items-center justify-center text-center gap-4">
        <LoadingSpinner />
        <h2 className="font-serif italic text-3xl text-foreground">
          Confirming Your Order...
        </h2>
        <p className="text-sm text-muted-foreground max-w-md">
          Your payment has been received. Please wait a moment while we verify the transaction and prepare your order confirmation—do not refresh or close this page.
        </p>
      </div>
    )
  }

  if (cartIsEmpty) {
    return (
      <div className="py-20 w-full text-center flex flex-col items-center justify-center gap-4">
        <h2 className="font-serif italic text-3xl md:text-4xl text-foreground">Your Cart is Empty</h2>
        <p className="text-muted-foreground max-w-md">
          Explore our collection of bespoke corporate gifts, customized merchandise, and festive hampers.
        </p>
        <Button asChild className="mt-4">
          <Link href="/shop">Explore Collection</Link>
        </Button>
      </div>
    )
  }

  return (
    <>
      <div className="flex flex-col items-stretch justify-stretch my-8 md:flex-row grow gap-10 md:gap-8 lg:gap-12">
        {/* Left Column: Customer Details, Addresses & Payment */}
        <div className="basis-full lg:basis-2/3 flex flex-col gap-8 justify-stretch">
          {/* Order Type Selector: Personal vs Corporate / Bulk */}
          <div className="border border-border/80 rounded-sm p-6 bg-card">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
              <div>
                <h2 className="font-serif italic text-2xl text-foreground">Order &amp; Delivery Type</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Choose whether this is a personal gift order or a corporate / bulk order.
                </p>
              </div>
              {totalItemCount >= 10 && (
                <span className="inline-flex items-center self-start px-2.5 py-1 text-[10px] uppercase tracking-widest font-semibold bg-primary/10 text-primary rounded-sm">
                  Bulk Quantity ({totalItemCount} pcs)
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setHasSetOrderTypeManually(true)
                  setOrderType('personal')
                }}
                className={`flex items-start gap-3 p-4 border rounded-sm text-left transition-all cursor-pointer ${
                  orderType === 'personal'
                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <UserIcon className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-sm text-foreground block">
                    Personal / Individual
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Standard doorstep delivery for individual gifts &amp; hampers.
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setHasSetOrderTypeManually(true)
                  setOrderType('corporate')
                }}
                className={`flex items-start gap-3 p-4 border rounded-sm text-left transition-all cursor-pointer ${
                  orderType === 'corporate'
                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <Building2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-sm text-foreground block">
                    Corporate / Business (B2B)
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Company orders &amp; GST tax invoicing with Company Name / GSTIN.
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* 1. Contact Section */}
          <div className="border border-border/80 rounded-sm p-6 bg-card">
            <h2 className="font-serif italic text-2xl text-foreground mb-4">1. Contact Information</h2>
            {!user ? (
              <div className="flex flex-col gap-4">
                <p className="text-sm text-muted-foreground">
                  Enter your contact details for order confirmation, courier updates, and instant account creation.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5 md:col-span-2">
                    <Label htmlFor="guestName">Full Name *</Label>
                    <Input
                      id="guestName"
                      name="guestName"
                      placeholder="e.g. Aarav Sharma"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      name="email"
                      autoComplete="email"
                      placeholder={orderType === 'corporate' ? 'name@company.com' : 'name@example.com'}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      type="email"
                      aria-invalid={Boolean(emailError)}
                    />
                    {emailError && <p className="text-xs text-destructive">{emailError}</p>}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="guestPhone">Phone Number *</Label>
                    <PhoneInput
                      id="guestPhone"
                      value={guestPhone}
                      onChange={setGuestPhone}
                      required
                    />
                    {phoneError && <p className="text-xs text-destructive">{phoneError}</p>}
                  </div>
                </div>
                <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                  <span>Already have an account?</span>
                  <Link href="/login" className="text-primary hover:underline font-semibold">
                    Log in
                  </Link>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">{user.email}</p>
                  <p className="text-xs text-muted-foreground">Logged in account</p>
                </div>
                <Link href="/logout" className="text-xs text-muted-foreground hover:text-foreground underline">
                  Log out
                </Link>
              </div>
            )}
          </div>

          {/* 2. Shipping & Billing Address Section */}
          <div className="border border-border/80 rounded-sm p-6 bg-card">
            <h2 className="font-serif italic text-2xl text-foreground mb-4">2. Delivery Address</h2>
            {orderType === 'corporate' && (
              <div className="mb-4 flex items-start gap-2.5 rounded-sm border border-border/70 bg-muted/40 p-3 text-xs text-muted-foreground">
                <Truck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>
                  Bulk orders are dispatched with dedicated courier tracking. Ensure the office/warehouse PIN code and recipient phone number are accurate.
                </span>
              </div>
            )}
            {!user ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label htmlFor="guestAddressLine1">Address Line 1 *</Label>
                  <Input
                    id="guestAddressLine1"
                    name="guestAddressLine1"
                    autoComplete="address-line1"
                    placeholder="House / Flat No., Building, Street"
                    value={guestAddressLine1}
                    onChange={(e) => setGuestAddressLine1(e.target.value)}
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label htmlFor="guestAddressLine2">Address Line 2 (Optional)</Label>
                  <Input
                    id="guestAddressLine2"
                    name="guestAddressLine2"
                    autoComplete="address-line2"
                    placeholder="Area, Landmark"
                    value={guestAddressLine2}
                    onChange={(e) => setGuestAddressLine2(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="guestPostalCode">
                    PIN Code * {isLookingUpPincode && <span className="text-[11px] text-primary">(Looking up...)</span>}
                  </Label>
                  <Input
                    id="guestPostalCode"
                    name="guestPostalCode"
                    autoComplete="postal-code"
                    placeholder="6-digit PIN code"
                    value={guestPostalCode}
                    onChange={(e) => void handleGuestPincodeChange(e.target.value)}
                    maxLength={6}
                    required
                    aria-invalid={Boolean(pincodeError)}
                  />
                  {pincodeError && <p className="text-xs text-destructive">{pincodeError}</p>}
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="guestCity">City *</Label>
                  <Input
                    id="guestCity"
                    name="guestCity"
                    autoComplete="address-level2"
                    placeholder="City"
                    value={guestCity}
                    onChange={(e) => setGuestCity(e.target.value)}
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label htmlFor="guestState">State *</Label>
                  <Input
                    id="guestState"
                    name="guestState"
                    autoComplete="address-level1"
                    placeholder="State"
                    value={guestState}
                    onChange={(e) => setGuestState(e.target.value)}
                    required
                  />
                </div>
              </div>
            ) : shippingAddress ? (
              <div className="mb-4">
                <AddressItem
                  actions={
                    <CheckoutAddresses
                      heading="Shipping address"
                      setAddress={setShippingAddress}
                      triggerLabel="Change Address"
                    />
                  }
                  address={shippingAddress}
                />
              </div>
            ) : (
              <CheckoutAddresses heading="Shipping address" setAddress={setShippingAddress} />
            )}

            {shippingAddress && (
              <div className="flex gap-3 items-center mt-4 pt-4 border-t border-border/60">
                <Checkbox
                  id="shippingTheSameAsBilling"
                  checked={billingAddressSameAsShipping}
                  disabled={isProcessingPayment}
                  onCheckedChange={(state) => {
                    setBillingAddressSameAsShipping(state as boolean)
                  }}
                />
                <Label htmlFor="shippingTheSameAsBilling" className="text-sm cursor-pointer">
                  Billing address is the same as shipping address
                </Label>
              </div>
            )}

            {!billingAddressSameAsShipping && (
              <div className="mt-6 pt-4 border-t border-border/60">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                  Billing Address
                </h3>
                {billingAddress ? (
                  <AddressItem
                    actions={
                      <Button
                        variant={'outline'}
                        size="sm"
                        disabled={isProcessingPayment}
                        onClick={(e) => {
                          e.preventDefault()
                          setBillingAddress(undefined)
                        }}
                      >
                        Change
                      </Button>
                    }
                    address={billingAddress}
                  />
                ) : (
                  <CreateAddressModal
                    buttonText="Add Separate Billing Address"
                    modalTitle="Add Billing Address"
                    callback={(address) => setBillingAddress(address)}
                    skipSubmission={true}
                  />
                )}
              </div>
            )}
          </div>

          {/* 3. Corporate B2B Invoicing (shown for Corporate/Bulk or when opted in) */}
          {orderType === 'personal' && !needPersonalGstInvoice ? (
            <button
              type="button"
              onClick={() => setNeedPersonalGstInvoice(true)}
              className="w-full flex items-center justify-between gap-4 border border-border/80 rounded-sm bg-card p-4 text-left hover:border-primary/60 hover:bg-accent/30 transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border-2 border-foreground/40 bg-background group-hover:border-primary transition-colors" />
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Need a GST tax invoice for a business?
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Optional — add your Company Name &amp; GSTIN to this order.
                  </p>
                </div>
              </div>
              <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-primary group-hover:underline">
                + Add GSTIN
              </span>
            </button>
          ) : (
            <div className="border border-border/80 rounded-sm p-6 bg-card">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="font-serif italic text-2xl text-foreground">
                  3. Corporate B2B Invoicing {orderType === 'personal' ? '(Optional)' : ''}
                </h2>
                {orderType === 'personal' && (
                  <button
                    type="button"
                    onClick={() => setNeedPersonalGstInvoice(false)}
                    className="text-xs text-muted-foreground hover:text-foreground underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="flex flex-col gap-4">
                <p className="text-sm text-muted-foreground">
                  Enter your company details to include your Business Name and GSTIN on the GST tax invoice.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="companyName">Company Name</Label>
                    <Input
                      id="companyName"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Acme Corp"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="gstin">GSTIN</Label>
                    <Input
                      id="gstin"
                      value={gstin}
                      onChange={(e) => setGstin(e.target.value.toUpperCase())}
                      placeholder="22AAAAA0000A1Z5"
                      maxLength={15}
                      className="uppercase"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Payment Method Selection */}
          <div className="border border-border/80 rounded-sm p-6 bg-card">
            <h2 className="font-serif italic text-2xl text-foreground mb-4">
              {showB2BInvoicing ? '4. Payment Method' : '3. Payment Method'}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
              {/* Razorpay Option */}
              <button
                type="button"
                onClick={() => setPaymentMethod('razorpay')}
                className={`flex flex-col items-start p-4 border rounded-sm transition-all text-left ${
                  paymentMethod === 'razorpay'
                    ? 'border-primary bg-primary/5 shadow-sm ring-1 ring-primary'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <QrCode className="w-5 h-5 text-primary" />
                  <span className="font-semibold text-sm">UPI & Cards (India)</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  GPay, PhonePe, Paytm, NetBanking & Indian Cards.
                </p>
              </button>


              {/* Stripe Option */}
              <button
                type="button"
                onClick={() => setPaymentMethod('stripe')}
                className={`flex flex-col items-start p-4 border rounded-sm transition-all text-left ${
                  paymentMethod === 'stripe'
                    ? 'border-primary bg-primary/5 shadow-sm ring-1 ring-primary'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <CreditCard className="w-5 h-5 text-primary" />
                  <span className="font-semibold text-sm">International Cards</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Visa, MasterCard & Amex via Stripe.
                </p>
              </button>
            </div>

            {/* Payment Action Buttons */}
            {paymentMethod === 'razorpay' && (
              <div className="flex flex-col gap-3">
                {pendingPaymentProof?.razorpay_payment_id && (
                  <div className="rounded-sm border border-warning/40 bg-warning/10 p-3.5 text-xs text-foreground space-y-1">
                    <p className="font-semibold text-warning">
                      Payment Received — Confirmation Pending
                    </p>
                    <p className="text-muted-foreground">
                      Your payment (<span className="font-mono">{pendingPaymentProof.razorpay_payment_id}</span>) was captured, but confirmation was interrupted. Click below to finish confirming your order without being charged again.
                    </p>
                  </div>
                )}
                <Button
                  size="lg"
                  disabled={!canGoToPayment || isProcessingPayment}
                  onClick={handleRazorpayPayment}
                  className="w-full py-6 text-base tracking-wider uppercase font-semibold cursor-pointer"
                >
                  {isProcessingPayment ? (
                    <div className="flex items-center gap-2">
                      <LoadingSpinner /> Processing...
                    </div>
                  ) : pendingPaymentProof?.razorpay_payment_id ? (
                    'Retry Order Confirmation'
                  ) : (
                    `Pay ${formatCurrency(grandTotal)} with UPI / Cards`
                  )}
                </Button>
                {(totalItemCount >= 10 || orderType === 'corporate') && (
                  <div className="rounded-sm border border-primary/30 bg-primary/5 p-3.5 text-xs text-muted-foreground space-y-1">
                    <p className="font-semibold text-foreground">
                      Note: For bulk orders, our team will contact you.
                    </p>
                    <p>
                      100% payment is required upfront to confirm your order. Your invoice will be
                      available immediately once payment is complete.
                    </p>
                  </div>
                )}
                <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                  <ShieldCheck className="w-4 h-4 text-success" />
                  <span>100% Encrypted &amp; Bank-Grade Secure Payment</span>
                </div>
              </div>
            )}


            {paymentMethod === 'stripe' && (
              <div className="flex flex-col gap-4">
                {!paymentData && (
                  <Button
                    size="lg"
                    disabled={!canGoToPayment || isProcessingPayment}
                    onClick={() => void initiateStripePayment('stripe')}
                    className="w-full py-6 text-base tracking-wider uppercase font-semibold cursor-pointer"
                  >
                    Continue to Card Payment
                  </Button>
                )}

                <Suspense fallback={<LoadingSpinner />}>
                  {paymentData && typeof paymentData.clientSecret === 'string' && stripe && (
                    <div className="pt-4">
                      <Elements
                        options={{
                          appearance: {
                            theme: 'stripe',
                            variables: {
                              borderRadius: '4px',
                              colorPrimary: '#c79a42',
                              colorBackground: theme === 'dark' ? '#0a0a0a' : cssVariables.colors.base0,
                              colorText: theme === 'dark' ? '#ffffff' : cssVariables.colors.base1000,
                            },
                          },
                          clientSecret: paymentData.clientSecret as string,
                        }}
                        stripe={stripe}
                      >
                        <div className="flex flex-col gap-6">
                          <CheckoutForm
                            customerEmail={effectiveEmail}
                            billingAddress={activeBillingAddress}
                            setProcessingPayment={setProcessingPayment}
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            className="self-start"
                            onClick={() => setPaymentData(null)}
                          >
                            Cancel & Choose another payment method
                          </Button>
                        </div>
                      </Elements>
                    </div>
                  )}
                </Suspense>
              </div>
            )}

            {error && (
              <div className="mt-4">
                <Message error={error} />
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Order Summary & Promo Code Engine */}
        <div className="basis-full lg:basis-1/3 flex flex-col gap-6">
          <div className="border border-border/80 rounded-sm p-6 bg-card sticky top-24">
            <h2 className="font-serif italic text-2xl text-foreground mb-6">Order Summary</h2>

            {/* Cart Items List */}
            <div className="flex flex-col gap-4 max-h-[380px] overflow-y-auto pr-1 mb-4 divide-y divide-border/40">
              {cart?.items?.map((item, index) => {
                if (typeof item.product === 'object' && item.product) {
                  const {
                    product,
                    product: { meta, title, gallery },
                    quantity,
                    variant,
                  } = item

                  if (!quantity) return null

                  let image = gallery?.[0]?.image || meta?.image
                  let price = product?.priceInINR

                  const isVariant = Boolean(variant) && typeof variant === 'object'
                  if (isVariant && typeof variant?.priceInINR === 'number') {
                    price = variant.priceInINR
                  }

                  return (
                    <div className="flex items-start gap-3 pt-3 first:pt-0" key={item.id || index}>
                      <div className="relative h-16 w-16 shrink-0 rounded-sm border border-border overflow-hidden bg-muted">
                        {image && typeof image !== 'string' && (
                          <Media fill size="80px" imgClassName="object-contain p-1" resource={image} />
                        )}
                      </div>
                      <div className="flex grow justify-between items-start gap-2 min-w-0">
                        <div className="flex flex-col min-w-0">
                          <p className="font-medium text-sm text-foreground line-clamp-1">{title}</p>
                          {isVariant && (
                            <p className="text-xs text-muted-foreground">
                              {variant?.options
                                ?.map((opt: any) => (typeof opt === 'object' ? opt?.label : opt))
                                .filter(Boolean)
                                .join(', ')}
                            </p>
                          )}
                          {(item as any).customizationData && (
                            <div className="mt-1 flex flex-col gap-0.5 text-[11px] text-muted-foreground">
                              {Object.entries((item as any).customizationData.fields || {}).map(
                                ([key, val]) =>
                                  val ? (
                                    <span key={key}>
                                      {key}: <strong className="text-foreground">{String(val)}</strong>
                                    </span>
                                  ) : null,
                              )}
                              {Object.entries((item as any).customizationData.uploadedFiles || {}).map(
                                ([key, file]: [string, any]) =>
                                  file?.filename ? (
                                    <span key={key}>
                                      {key}: <strong className="text-foreground">{file.filename}</strong>
                                    </span>
                                  ) : null,
                              )}
                              {(item as any).customizationData.giftWrap && (
                                <span className="text-primary font-medium">+ Luxury Gift Wrap</span>
                              )}
                            </div>
                          )}
                          <div className="mt-2 flex items-center gap-2">
                            <div className="inline-flex h-7 items-center rounded-sm border border-border bg-background">
                              <EditItemQuantityButton item={item} type="minus" />
                              <span className="w-6 text-center text-xs font-semibold">{quantity}</span>
                              <EditItemQuantityButton item={item} type="plus" />
                            </div>
                            <DeleteItemButton item={item} />
                          </div>
                        </div>
                        {typeof price === 'number' && (
                          <span className="text-sm font-semibold text-foreground shrink-0">
                            {formatCurrency(price * quantity)}
                          </span>
                        )}
                      </div>
                    </div>
                  )
                }
                return null
              })}
            </div>

            <Button
              asChild
              variant="outline"
              size="sm"
              className="w-full mb-5 rounded-sm uppercase tracking-widest text-xs font-semibold"
            >
              <Link href="/shop">+ Add Another Product</Link>
            </Button>

            {/* Promo Code Input Form */}
            <div className="pt-4 border-t border-border/60 mb-6">
              <label
                htmlFor="couponCodeInput"
                className="text-xs uppercase tracking-wider font-semibold text-muted-foreground block mb-2"
              >
                Have a Promo Code?
              </label>
              {appliedCoupon ? (
                <div className="flex items-center justify-between p-3 rounded-sm bg-emerald-500/10 border border-emerald-500/30">
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-emerald-600" />
                    <div>
                      <span className="font-mono font-bold text-xs text-emerald-700 dark:text-emerald-400">
                        {appliedCoupon.code}
                      </span>
                      <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                        -{formatCurrency(appliedCoupon.discountAmount)} Discount Applied
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="text-muted-foreground hover:text-destructive p-1 cursor-pointer"
                    title="Remove coupon"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <Input
                    id="couponCodeInput"
                    name="couponCode"
                    placeholder="Enter code (e.g. WELCOME10)"
                    value={couponCodeInput}
                    onChange={(e) => setCouponCodeInput(e.target.value.toUpperCase())}
                    className="font-mono uppercase text-xs"
                  />
                  <Button
                    type="submit"
                    variant="outline"
                    disabled={!couponCodeInput.trim() || isApplyingCoupon}
                    size="sm"
                    className="shrink-0"
                  >
                    {isApplyingCoupon ? '...' : 'Apply'}
                  </Button>
                </form>
              )}
            </div>

            {/* Calculations Breakdown */}
            <div className="flex flex-col gap-2.5 pt-4 border-t border-border/60 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>

              {volumeDiscountAmount > 0 && (
                <div className="flex justify-between text-primary font-medium">
                  <span>Volume Discount (Bulk Pricing)</span>
                  <span>-{formatCurrency(volumeDiscountAmount)}</span>
                </div>
              )}

              {appliedCoupon && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Coupon Discount ({appliedCoupon.code})</span>
                  <span>-{formatCurrency(couponDiscountAmount)}</span>
                </div>
              )}

              {giftWrapFee > 0 && (
                <div className="flex justify-between text-muted-foreground">
                  <span>Luxury Gift Packaging</span>
                  <span>{formatCurrency(giftWrapFee)}</span>
                </div>
              )}

              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                {breakdown.shippingAmount === 0 ? (
                  <span className="text-emerald-600 font-medium">FREE (Complimentary)</span>
                ) : (
                  <span>{formatCurrency(breakdown.shippingAmount)}</span>
                )}
              </div>

              {breakdown.isIntraState ? (
                <>
                  <div className="flex justify-between text-muted-foreground text-xs">
                    <span>CGST (9%)</span>
                    <span>{formatCurrency(breakdown.cgstAmount)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground text-xs">
                    <span>SGST (9%)</span>
                    <span>{formatCurrency(breakdown.sgstAmount)}</span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between text-muted-foreground text-xs">
                  <span>IGST (18%)</span>
                  <span>{formatCurrency(breakdown.igstAmount)}</span>
                </div>
              )}

              <div className="flex justify-between items-baseline pt-4 mt-2 border-t border-border font-serif">
                <span className="text-lg font-bold text-foreground">Total</span>
                <span className="text-2xl font-bold text-primary">
                  {formatCurrency(grandTotal)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Simulated / Sandbox UPI Payment Modal Popup */}
      {showSimulatedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-card border border-border rounded-sm shadow-sm max-w-md w-full p-6 flex flex-col gap-6 relative">
            <button
              onClick={() => {
                setShowSimulatedModal(false)
                setProcessingPayment(false)
              }}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center text-center gap-1">
              <div className="w-12 h-12 rounded-sm bg-primary/10 flex items-center justify-center text-primary mb-1">
                <Smartphone className="w-6 h-6" />
              </div>
              <h3 className="font-serif italic text-2xl text-foreground">Razorpay UPI & Cards</h3>
              <p className="text-xs text-muted-foreground">
                Pay <strong className="text-foreground">{formatCurrency(grandTotal)}</strong> to <span className="text-primary font-semibold">The 9 Gifts</span>
              </p>
            </div>

            {/* UPI Apps Grid */}
            <div className="flex flex-col gap-3">
              <span className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">
                Select UPI App to Authorize:
              </span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { name: 'Google Pay', icon: '🟢' },
                  { name: 'PhonePe', icon: '🟣' },
                  { name: 'Paytm', icon: '🔵' },
                  { name: 'BHIM / Any UPI', icon: '🟠' },
                ].map((app) => (
                  <button
                    key={app.name}
                    type="button"
                    onClick={async () => {
                      setShowSimulatedModal(false)
                      toast.loading('Simulating UPI Authorization...')
                      await completePaymentVerification({
                        razorpay_order_id: pendingOrderId || `order_mock_${Date.now()}`,
                        razorpay_payment_id: `pay_${app.name.toLowerCase().replace(/[^a-z]/g, '')}_${Date.now()}`,
                        razorpay_signature: 'simulated_success_sig',
                        isMock: true,
                      })
                    }}
                    className="flex items-center gap-2.5 p-3 border border-border hover:border-primary/80 hover:bg-primary/5 rounded-md transition-all text-left text-sm font-medium cursor-pointer"
                  >
                    <span className="text-lg">{app.icon}</span>
                    <span>{app.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Test Card Option */}
            <div className="pt-3 border-t border-border flex flex-col gap-2">
              <Button
                variant="outline"
                className="w-full text-xs font-semibold uppercase tracking-wider cursor-pointer"
                onClick={async () => {
                  setShowSimulatedModal(false)
                  toast.loading('Processing Test Card Transaction...')
                  await completePaymentVerification({
                    razorpay_order_id: pendingOrderId || `order_mock_${Date.now()}`,
                    razorpay_payment_id: `pay_card_${Date.now()}`,
                    razorpay_signature: 'simulated_success_sig',
                    isMock: true,
                  })
                }}
              >
                Simulate Instant Test Card Payment
              </Button>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Razorpay Secured 256-bit SSL Gateway</span>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
