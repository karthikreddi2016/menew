import { NextResponse } from 'next/server'
import { verifyPhonePeWebhookAuth } from '@/lib/payments/phonepe'
import { fulfillPaidOrder } from '@/lib/payments/fulfill-order'

export async function POST(request: Request) {
  try {
    const rawBody = await request.text()
    const authHeader = request.headers.get('authorization')

    const isValid = verifyPhonePeWebhookAuth(authHeader)
    if (!isValid) {
      console.error('[PhonePe Webhook] Invalid webhook Authorization header')
      return NextResponse.json({ error: 'Unauthorized webhook request' }, { status: 401 })
    }

    const body = JSON.parse(rawBody) as {
      event?: string
      type?: string
      payload?: {
        orderId?: string
        merchantOrderId?: string
        state?: string
        amount?: number
        metaInfo?: Record<string, string>
        paymentDetails?: Array<{
          transactionId?: string
          state?: string
        }>
      }
    }

    const eventName = (body.event || body.type || '').toLowerCase()
    const payload = body.payload || {}
    const state = (payload.state || '').toUpperCase()

    console.log(`[PhonePe Webhook] Received verified event: ${eventName || state}`)

    const isCompleted =
      state === 'COMPLETED' ||
      eventName === 'checkout.order.completed' ||
      eventName === 'checkout_order_completed'

    if (isCompleted) {
      const merchantOrderId = payload.merchantOrderId
      const phonepeOrderId = payload.orderId
      const metaOrderId = payload.metaInfo?.udf1
      const transactionId = payload.paymentDetails?.[0]?.transactionId || phonepeOrderId

      if (merchantOrderId || metaOrderId) {
        const result = await fulfillPaidOrder({
          orderId: metaOrderId,
          merchantOrderId,
          paymentId: transactionId,
          verifiedAmountInPaise: payload.amount,
          gatewayName: 'PhonePe',
        })

        console.log(
          `[PhonePe Webhook] Order ${result.orderId || merchantOrderId} processed (alreadyPaid=${result.alreadyPaid})`
        )
      }
    }

    return NextResponse.json({ status: 'ok' })
  } catch (err: any) {
    console.error('[PhonePe Webhook Error]:', err)
    return NextResponse.json(
      { error: err.message || 'Webhook processing error' },
      { status: 500 }
    )
  }
}
