'use client'

import { Suspense, useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { saveCartItems } from '@/lib/cart/cart-store'

type CallbackState = 'verifying' | 'completed' | 'pending' | 'failed'

function PaymentCallbackContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const orderId = searchParams.get('orderId')
  const merchantOrderId = searchParams.get('merchantOrderId')

  const [status, setStatus] = useState<CallbackState>('verifying')
  const [message, setMessage] = useState('Confirming your payment with PhonePe…')

  const verifyPayment = useCallback(async () => {
    if (!orderId && !merchantOrderId) {
      setStatus('failed')
      setMessage('Missing payment reference parameters.')
      return
    }

    setStatus('verifying')
    setMessage('Confirming your payment with PhonePe…')

    try {
      const res = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, merchantOrderId }),
      })

      const data = await res.json()

      if (res.ok && data.success) {
        saveCartItems([])
        setStatus('completed')
        setMessage('Payment confirmed! Redirecting to your dashboard…')
        router.replace('/dashboard?payment_success=true')
        return
      }

      if (res.status === 202 || data.state === 'PENDING') {
        setStatus('pending')
        setMessage(
          data.error ||
            'Your payment is still being processed by PhonePe. Please check again in a few seconds.'
        )
        return
      }

      setStatus('failed')
      setMessage(
        data.error || 'Payment could not be completed or was cancelled. Please try again.'
      )
    } catch (err: any) {
      setStatus('failed')
      setMessage(err.message || 'Unable to verify payment status right now.')
    }
  }, [orderId, merchantOrderId, router])

  useEffect(() => {
    verifyPayment()
  }, [verifyPayment])

  const retryHref = orderId ? `/order/summary?orderId=${encodeURIComponent(orderId)}` : '/order/summary'

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4">
      <div className="max-w-md w-full rounded-[20px] border border-[#EDEDED] bg-white p-8 shadow-sm text-center">
        {status === 'verifying' && (
          <>
            <div className="mx-auto mb-5 h-12 w-12 rounded-full border-4 border-[#E5E7EB] border-t-[#2952E1] animate-spin" />
            <h1 className="font-serif text-[26px] text-[#191919] mb-2">Verifying Payment</h1>
            <p className="font-inter text-[14px] text-[#6f6f6f]">{message}</p>
          </>
        )}

        {status === 'completed' && (
          <>
            <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#DCFCE7] text-[#16A34A]">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h1 className="font-serif text-[26px] text-[#191919] mb-2">Payment Successful</h1>
            <p className="font-inter text-[14px] text-[#6f6f6f] mb-6">{message}</p>
            <Link
              href="/dashboard?payment_success=true"
              className="inline-flex items-center justify-center rounded-full bg-[#2952E1] px-7 py-3 font-inter text-[14px] font-medium text-white hover:bg-[#1e42c7] transition-colors"
            >
              Go to Dashboard
            </Link>
          </>
        )}

        {status === 'pending' && (
          <>
            <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF3C7] text-[#D97706]">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            <h1 className="font-serif text-[26px] text-[#191919] mb-2">Payment Pending</h1>
            <p className="font-inter text-[14px] text-[#6f6f6f] mb-6">{message}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={verifyPayment}
                className="inline-flex items-center justify-center rounded-full bg-[#2952E1] px-6 py-3 font-inter text-[14px] font-medium text-white hover:bg-[#1e42c7] transition-colors cursor-pointer"
              >
                Check Status Again
              </button>
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center rounded-full border border-[#E5E7EB] px-6 py-3 font-inter text-[14px] font-medium text-[#191919] hover:bg-[#F9FAFB] transition-colors"
              >
                Go to Dashboard
              </Link>
            </div>
          </>
        )}

        {status === 'failed' && (
          <>
            <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626]">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
            </div>
            <h1 className="font-serif text-[26px] text-[#191919] mb-2">Payment Not Completed</h1>
            <p className="font-inter text-[14px] text-[#6f6f6f] mb-6">{message}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href={retryHref}
                className="inline-flex items-center justify-center rounded-full bg-[#2952E1] px-6 py-3 font-inter text-[14px] font-medium text-white hover:bg-[#1e42c7] transition-colors"
              >
                Try Payment Again
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center rounded-full border border-[#E5E7EB] px-6 py-3 font-inter text-[14px] font-medium text-[#191919] hover:bg-[#F9FAFB] transition-colors"
              >
                Go to Dashboard
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function PaymentCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center font-inter text-black/40">
          Verifying Payment…
        </div>
      }
    >
      <PaymentCallbackContent />
    </Suspense>
  )
}
