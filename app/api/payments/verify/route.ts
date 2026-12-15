import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getPhonePeOrderStatus } from '@/lib/payments/phonepe'
import { fulfillPaidOrder } from '@/lib/payments/fulfill-order'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { orderId, merchantOrderId: bodyMerchantOrderId } = body as {
      orderId?: string
      merchantOrderId?: string
    }

    let merchantOrderId = bodyMerchantOrderId?.trim()

    if (!merchantOrderId && orderId) {
      const supabase = await createClient()
      const { data: order } = await supabase
        .from('orders')
        .select('gateway_order_id')
        .eq('id', orderId)
        .maybeSingle()

      merchantOrderId = order?.gateway_order_id || undefined
    }

    if (!merchantOrderId) {
      return NextResponse.json(
        { error: 'Missing required merchantOrderId to verify payment status.' },
        { status: 400 }
      )
    }

    // Verify authoritative payment state directly with PhonePe Status API
    const statusRes = await getPhonePeOrderStatus(merchantOrderId)
    const state = statusRes.state?.toUpperCase()

    const latestAttempt = statusRes.paymentDetails?.[0]
    const transactionId = latestAttempt?.transactionId || statusRes.orderId

    if (state === 'COMPLETED') {
      const targetOrderId = orderId || statusRes.metaInfo?.udf1 || null
      const result = await fulfillPaidOrder({
        orderId: targetOrderId,
        merchantOrderId,
        paymentId: transactionId,
        verifiedAmountInPaise: statusRes.amount,
        gatewayName: 'PhonePe',
      })

      return NextResponse.json({
        success: true,
        state: 'COMPLETED',
        orderId: result.orderId || targetOrderId,
        paymentId: transactionId,
        merchantOrderId,
      })
    }

    if (state === 'PENDING') {
      return NextResponse.json(
        {
          success: false,
          state: 'PENDING',
          error: 'Payment is still pending confirmation. Please refresh in a moment.',
        },
        { status: 202 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        state: state || 'FAILED',
        error: 'Payment was cancelled or failed. Please try again.',
      },
      { status: 400 }
    )
  } catch (err: any) {
    console.error('[PhonePe Verify] Server error:', err)
    return NextResponse.json(
      { error: err.message || 'Payment verification failed' },
      { status: 500 }
    )
  }
}
