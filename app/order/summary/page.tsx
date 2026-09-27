'use client'

import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  getCartItems,
  saveCartItems,
  updateCartItemQuantity,
  getServiceBasePrice,
  removeCartItem,
  getAppliedCoupon,
  setAppliedCoupon,
  COUPON_DISCOUNTS,
  type CartItem,
} from '@/lib/cart/cart-store'
import { loadRazorpayScript } from '@/lib/payments/load-razorpay'
import { createClient } from '@/lib/supabase/client'

function OrderSummaryContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [items, setItems] = useState<CartItem[]>([])
  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setApplied] = useState<string | null>(null)
  const [couponError, setCouponError] = useState('')
  const [checkoutError, setCheckoutError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    async function loadData() {
      const orderIdParam = searchParams.get('orderId')
      if (orderIdParam) {
        try {
          const supabase = createClient()
          const { data: dbOrder } = await supabase
            .from('orders')
            .select('*')
            .eq('id', orderIdParam)
            .maybeSingle()

          if (dbOrder) {
            const basePrice = getServiceBasePrice(dbOrder.service_type)
            const qtyParam = searchParams.get('qty')
            const localSaved = getCartItems()
            const matchingLocalById = localSaved.find(
              (i) => i.id === dbOrder.id || i.orderId === dbOrder.id.slice(0, 8).toUpperCase()
            )
            const latestLocal = matchingLocalById || (localSaved.length === 1 ? localSaved[0] : null)

            const qtyFromParam = qtyParam ? parseInt(qtyParam, 10) : 0
            const qtyFromDb = parseInt((dbOrder as any).quantity || '0', 10)
            const qtyFromAmount =
              dbOrder.amount && basePrice > 0 ? Math.round(dbOrder.amount / basePrice) : 0
            const qtyFromLocal = latestLocal?.quantity || 0

            // Respect user modifications or form submission quantity accurately
            const qty = Math.max(
              1,
              matchingLocalById?.quantity ||
              qtyFromParam ||
              qtyFromAmount ||
              qtyFromDb ||
              qtyFromLocal ||
              1
            )

            const futureDays = dbOrder.service_type === 'graphic_design' ? 1 : 2
            const futureDate = new Date(Date.now() + futureDays * 86400000).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })

            const serviceNames: Record<string, string> = {
              graphic_design: 'Graphic Design',
              banners_flex: 'Banners & Flex',
              social_media: 'Social Media',
              business_card: 'Business Card',
              poster: 'Poster',
              brochure: 'Brochure',
              video_editing: 'Video Editing',
              ppt_design: 'PPT Design',
              branding_kit: 'Branding Kit',
              thumbnail: 'Thumbnail',
              '3d_motion': '3D / Motion Design',
            }

            const loadedItem: CartItem = {
              id: dbOrder.id,
              serviceType: serviceNames[dbOrder.service_type] || 'Design Request',
              serviceSlug: dbOrder.service_type || 'graphic_design',
              title:
                dbOrder.brief && dbOrder.brief !== 'Design request'
                  ? dbOrder.brief
                  : dbOrder.title || 'Creative Service Request',
              whatYouWant: dbOrder.title?.split(' for ')[0] || undefined,
              orderId: dbOrder.id.slice(0, 8).toUpperCase(),
              expectedDelivery: futureDate,
              price: basePrice,
              quantity: qty,
            }

            setItems([loadedItem])
            saveCartItems([loadedItem])
            return
          }
        } catch (err) {
          console.error('Error fetching order by ID:', err)
        }
      }

      // Otherwise load from local storage
      const loaded = getCartItems()
      setItems(loaded)
    }

    loadData()

    const savedCoupon = getAppliedCoupon()
    if (savedCoupon && COUPON_DISCOUNTS[savedCoupon]) {
      setApplied(savedCoupon)
    }
  }, [searchParams])

  // Calculate totals
  const rawSubtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0)
  const discountRate = appliedCoupon ? COUPON_DISCOUNTS[appliedCoupon] || 0 : 0
  const discountAmount = Math.round(rawSubtotal * discountRate)
  const finalTotal = Math.max(0, rawSubtotal - discountAmount)

  function handleApplyCoupon(e?: React.FormEvent) {
    if (e) e.preventDefault()
    setCouponError('')
    const code = couponCode.trim().toUpperCase()
    if (!code) return

    if (COUPON_DISCOUNTS[code]) {
      setApplied(code)
      setAppliedCoupon(code)
      setCouponCode('')
    } else {
      setCouponError('Invalid coupon code. Try PILOT10, FIRST20, or MENEW15')
    }
  }

  function handleRemoveCoupon() {
    setApplied(null)
    setAppliedCoupon(null)
  }

  function handleUpdateQuantity(id: string, newQty: number) {
    if (newQty < 1) return
    const updated = updateCartItemQuantity(id, newQty)
    setItems(updated)
  }

  function handleAddAnotherRequest() {
    // Navigate to services page to select and configure another request
    router.push('/services')
  }

  function handleRemoveItem(id: string) {
    const updated = removeCartItem(id)
    setItems(updated)
  }

  async function handleCheckout() {
    if (items.length === 0) return
    setIsSubmitting(true)
    setCheckoutError(null)

    try {
      // 1. Ensure Razorpay checkout script is loaded
      const isScriptLoaded = await loadRazorpayScript()
      if (!isScriptLoaded) {
        throw new Error('Could not load payment gateway script. Please check your internet connection.')
      }

      // 2. Call server API to create Razorpay Order
      const res = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          couponCode: appliedCoupon,
        }),
      })

      const data = await res.json()

      if (res.status === 401) {
        // User not logged in: redirect to login
        router.push(`/login?redirectTo=${encodeURIComponent('/order/summary')}`)
        return
      }

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to initialize payment.')
      }

      // 3. Launch Razorpay modal
      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency || 'INR',
        name: 'Menew Design',
        description: data.title || 'Creative Design Service Order',
        order_id: data.razorpayOrderId,
        prefill: {
          name: data.customer?.name || '',
          email: data.customer?.email || '',
          contact: data.customer?.phone || '',
        },
        theme: {
          color: '#2952E1',
        },
        modal: {
          ondismiss: function () {
            setIsSubmitting(false)
          },
        },
        handler: async function (response: any) {
          setIsSubmitting(true)
          try {
            // 4. Verify HMAC SHA256 signature on backend
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                orderId: data.orderId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            })

            const verifyData = await verifyRes.json()

            if (verifyRes.ok && verifyData.success) {
              // Clear cart in local storage
              saveCartItems([])
              // Redirect to dashboard with payment_success flag to trigger celebration modal
              router.push('/dashboard?payment_success=true')
            } else {
              setCheckoutError(verifyData.error || 'Payment verification could not be confirmed.')
              setIsSubmitting(false)
            }
          } catch (verifyErr: any) {
            console.error('Verification error:', verifyErr)
            setCheckoutError(verifyErr.message || 'Error communicating with verification server.')
            setIsSubmitting(false)
          }
        },
      }

      const rzpInstance = new (window as any).Razorpay(options)

      rzpInstance.on('payment.failed', function (failureRes: any) {
        console.error('Payment failure:', failureRes.error)
        setCheckoutError(
          failureRes.error?.description || 'Payment was cancelled or failed. Please try again.'
        )
        setIsSubmitting(false)
      })

      rzpInstance.open()
    } catch (err: any) {
      console.error('Checkout error:', err)
      setCheckoutError(err.message || 'Something went wrong starting checkout.')
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24">
      {/* ── Top Back Navigation Bar ── */}
      <header className="bg-white border-b border-[#EDEDED] py-3.5 px-4 sm:px-8 sticky top-0 z-30">
        <div className="max-w-[480px] sm:max-w-[540px] mx-auto flex items-center justify-start">
          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined' && window.history.length > 1) {
                router.back()
              } else {
                router.push(items[0]?.serviceSlug ? `/order?service=${items[0].serviceSlug}` : '/services')
              }
            }}
            className="inline-flex items-center gap-2 font-inter text-[14px] font-medium text-[#49454f] hover:text-[#2952E1] transition-colors cursor-pointer"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            <span>Back</span>
          </button>
        </div>
      </header>

      {/* ── Order Summary Main Content ── */}
      <main className="max-w-[480px] sm:max-w-[540px] mx-auto px-4 py-8">
        {/* Title */}
        <h1 className="font-serif text-[28px] sm:text-[32px] text-[#191919] font-normal mb-6 tracking-[-0.25px]">
          Order Summary
        </h1>

        {/* List of Order Request Cards or Empty State */}
        {items.length === 0 ? (
          <div className="rounded-[16px] border border-[#E5E7EB] bg-white p-8 text-center shadow-xs">
            <div className="w-12 h-12 rounded-full bg-[#2952E1]/10 text-[#2952E1] flex items-center justify-center mx-auto mb-3">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
            </div>
            <h3 className="font-serif text-lg font-medium text-[#191919] mb-1">Your order summary is empty</h3>
            <p className="font-inter text-sm text-[#6f6f6f] mb-6">
              You haven&apos;t added any design or editing requests yet.
            </p>
            <Link
              href="/services"
              className="inline-flex items-center justify-center rounded-full bg-[#2952E1] px-6 py-2.5 font-inter text-sm font-medium text-white shadow-xs hover:bg-[#1e42c7] transition-all"
            >
              Browse Services
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item, idx) => {
              const itemTotal = item.price * item.quantity
              return (
                <div
                  key={item.id || idx}
                  className="rounded-[16px] border border-[#E5E7EB] bg-white p-5 sm:p-6 shadow-2xs relative transition-all"
                >
                  {/* Header Box with Service & Icon */}
                  <div className="rounded-[12px] border border-[#EDEDED] p-4 bg-white mb-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-serif text-[18px] sm:text-[20px] font-normal text-[#191919] tracking-[-0.25px]">
                          {item.serviceType}
                        </h3>
                        {item.whatYouWant && (
                          <span className="inline-block mt-1 text-[12px] font-inter font-medium text-[#2952E1] bg-[#2952E1]/8 px-2 py-0.5 rounded">
                            {item.whatYouWant}
                          </span>
                        )}
                      </div>
                      <div className="text-[#191919] shrink-0 p-0.5">
                        {item.serviceSlug.includes('video') ? (
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
                            <line x1="7" y1="2" x2="7" y2="22" />
                            <line x1="17" y1="2" x2="17" y2="22" />
                            <line x1="2" y1="12" x2="22" y2="12" />
                            <polygon points="10 8 16 12 10 16 10 8" fill="currentColor" />
                          </svg>
                        ) : item.serviceSlug.includes('ppt') ? (
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M2 3h20v14H2z" />
                            <path d="M8 21h8" />
                            <path d="M12 17v4" />
                            <path d="M7 8h5a2 2 0 0 1 0 4H7V8z" />
                          </svg>
                        ) : item.serviceSlug.includes('branding') ? (
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
                          </svg>
                        ) : (
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 19l7-7 3 3-7 7-3-3z" />
                            <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L11 18l7-5z" />
                          </svg>
                        )}
                      </div>
                    </div>
                    <p className="font-inter text-[13px] text-[#6f6f6f] mt-2 line-clamp-2 leading-relaxed">
                      {item.title}
                    </p>
                  </div>

                  {/* Details Breakdown */}
                  <div className="space-y-2.5 font-inter text-[14px]">
                    <div className="flex items-center justify-between text-[#191919]">
                      <span className="text-[#6f6f6f]">Order ID:</span>
                      <span className="font-medium">{item.orderId}</span>
                    </div>
                    <div className="flex items-center justify-between text-[#191919]">
                      <span className="text-[#6f6f6f]">Expected Delivery:</span>
                      <span className="font-medium">{item.expectedDelivery}</span>
                    </div>

                    <div className="border-t border-[#F0F0F0] my-2" />

                    <div className="flex items-center justify-between text-[#191919]">
                      <span className="text-[#6f6f6f]">Price</span>
                      <span className="font-medium">₹{item.price.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex items-center justify-between text-[#191919]">
                      <span className="text-[#6f6f6f]">Quantity:</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="w-7 h-7 rounded-md border border-[#E5E7EB] bg-white flex items-center justify-center text-[#4B5563] hover:bg-gray-50 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed transition-all font-bold text-sm cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="font-medium text-[14px] min-w-[20px] text-center">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                          className="w-7 h-7 rounded-md border border-[#E5E7EB] bg-white flex items-center justify-center text-[#4B5563] hover:bg-gray-50 active:scale-95 transition-all font-bold text-sm cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="border-t border-[#F0F0F0] my-2" />

                    <div className="flex items-center justify-between text-[#191919] pt-0.5">
                      <span className="font-semibold text-[15px]">Total</span>
                      <span className="font-bold text-[16px]">₹{itemTotal.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  {/* Remove button if multiple items */}
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      className="absolute top-2 right-2 text-xs text-[#DC2626] hover:underline p-1 cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* ── Add Request Button ── */}
        <div className="mt-5 mb-6">
          <button
            type="button"
            onClick={handleAddAnotherRequest}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#DCE6FF] hover:bg-[#CADBFF] px-5 py-2.5 font-inter text-[14px] font-medium text-[#2952E1] transition-all active:scale-95"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>Add Request</span>
          </button>
        </div>

        {/* ── Coupon / Promo Box ── */}
        <div className="rounded-[16px] border border-[#E5E7EB] bg-white p-4 sm:p-5 shadow-2xs space-y-3 mb-6">
          {/* Pink Coupon Suggestions */}
          <div className="rounded-[10px] bg-[#FFF1F5] border border-[#FBCFE8] p-3 text-[#BE185D] flex items-center gap-2 font-inter text-[13px] font-medium">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
              <line x1="7" y1="7" x2="7.01" y2="7" />
            </svg>
            <span>First time? <strong className="font-bold">Try: PILOT10, FIRST20, MENEW15</strong></span>
          </div>

          {/* Coupon Input Form */}
          <form onSubmit={handleApplyCoupon} className="flex items-center gap-2">
            <div className="relative flex-1">
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                  <line x1="7" y1="7" x2="7.01" y2="7" />
                </svg>
              </div>
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Add Coupon/Promotional Code"
                className="w-full rounded-[10px] border border-[#EDEDED] bg-white pl-10 pr-4 py-2.5 font-inter text-[14px] text-[#191919] placeholder:text-[#9CA3AF] outline-none focus:border-[#2952E1] uppercase"
              />
            </div>
            <button
              type="submit"
              className="font-inter text-[14px] font-medium text-[#737373] hover:text-[#2952E1] px-4 py-2.5 rounded-[10px] border border-[#EDEDED] hover:border-[#2952E1]/40 transition-colors shrink-0"
            >
              Apply
            </button>
          </form>

          {couponError && (
            <p className="font-inter text-xs text-[#DC2626]">{couponError}</p>
          )}

          {appliedCoupon && (
            <div className="flex items-center justify-between text-xs font-inter text-[#059669] bg-[#ECFDF5] border border-[#A7F3D0] p-2.5 rounded-[8px]">
              <span>Coupon <strong>{appliedCoupon}</strong> applied (-₹{discountAmount})</span>
              <button
                type="button"
                onClick={handleRemoveCoupon}
                className="text-[#DC2626] font-medium hover:underline ml-2"
              >
                Remove
              </button>
            </div>
          )}
        </div>

        {/* ── Error Banner if any ── */}
        {checkoutError && (
          <div className="rounded-[12px] bg-[#FEF2F2] border border-[#FCA5A5] p-3.5 text-xs font-inter text-[#991B1B] flex items-center gap-2 mb-4">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{checkoutError}</span>
          </div>
        )}

        {/* ── Real-Time Secure Payment Info Box ── */}
        <div className="rounded-[12px] bg-[#F0FDF4] border border-[#BBF7D0] p-4 flex items-start gap-3 text-[#166534] mb-4">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#DCFCE7] text-[#15803D] mt-0.5">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="5" width="20" height="14" rx="2" />
              <line x1="2" y1="10" x2="22" y2="10" />
            </svg>
          </div>
          <p className="font-inter text-[13px] leading-relaxed">
            <strong className="font-semibold">Instant Real-Time Payment:</strong> Pay securely using <strong>UPI (GPay, PhonePe, Paytm, QR)</strong>, Cards, or NetBanking. Once paid, your designer will start working on your project immediately!
          </p>
        </div>

        {/* ── Satisfaction & Refund Guarantee Note ── */}
        <div className="rounded-[12px] bg-[#F0F5FF] border border-[#BFDBFE] p-4 flex items-start gap-3 text-[#1E40AF] mb-8">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#DBEAFE] text-[#2563EB] mt-0.5">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </div>
          <div className="flex flex-col gap-1">
            <p className="font-inter text-[13.5px] font-semibold text-[#1E3A8A]">
              Not happy with the final output?
            </p>
            <p className="font-inter text-[12.5px] text-[#1E40AF] leading-relaxed">
              We’ll give you the applicable revision rounds to get it right. If you&apos;re still not satisfied after all revisions, Menew will refund 50% of your order amount.
            </p>
            <p className="font-inter text-[11.5px] text-[#3B82F6] mt-0.5">
              The refund applies when the request is within the original brief and scope and is made before the order is approved or closed.{" "}
              <Link href="/refund-policy" target="_blank" className="underline font-medium hover:text-[#1D4ED8]">
                Read full policy
              </Link>
            </p>
          </div>
        </div>

        {/* ── Bottom SubTotal & Action Buttons Bar ── */}
        <div className="border-t border-[#E5E7EB] pt-6 flex flex-col gap-4">
          <div className="flex items-center justify-between font-inter text-[#191919]">
            <span className="text-[20px] sm:text-[22px] font-bold">SubTotal</span>
            <span className="text-[20px] sm:text-[22px] font-bold">₹{finalTotal.toLocaleString('en-IN')}</span>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Link
              href="/order"
              className="inline-flex items-center justify-center rounded-full border border-[#2952E1] bg-white px-8 py-3.5 font-inter font-medium text-[15px] text-[#2952E1] hover:bg-[#2952E1]/5 transition-all flex-1 max-w-[130px] text-center"
            >
              Cancel
            </Link>

            <button
              type="button"
              onClick={handleCheckout}
              disabled={isSubmitting || items.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2952E1] px-10 py-3.5 font-inter font-medium text-[15px] text-white shadow-[0_4px_14px_0_rgba(41,82,225,0.35)] hover:bg-[#1e42c7] active:scale-95 transition-all flex-1 text-center disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Processing…</span>
                </>
              ) : (
                <span>Pay ₹{finalTotal.toLocaleString('en-IN')} Now</span>
              )}
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}

export default function OrderSummaryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-inter text-black/40">Loading Summary…</div>}>
      <OrderSummaryContent />
    </Suspense>
  )
}
