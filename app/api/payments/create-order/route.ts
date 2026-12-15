import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createPhonePePayment } from '@/lib/payments/phonepe'
import { COUPON_DISCOUNTS, type CartItem } from '@/lib/cart/cart-store'
import { calculateOrderPricing, getUnitPrice } from '@/lib/pricing/catalog'
import type { ServiceType } from '@/lib/types/database.types'

function getRequestOrigin(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (configured) return configured.replace(/\/$/, '')

  const forwardedHost = request.headers.get('x-forwarded-host')
  const forwardedProto = request.headers.get('x-forwarded-proto') || 'https'
  if (forwardedHost) return `${forwardedProto}://${forwardedHost}`

  const originHeader = request.headers.get('origin')
  if (originHeader) return originHeader.replace(/\/$/, '')

  return new URL(request.url).origin
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: 'Please log in to proceed with payment.' },
        { status: 401 }
      )
    }

    // Fetch user profile for contact information
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, email, phone')
      .eq('id', user.id)
      .single()

    const body = await request.json()
    const { items, couponCode, orderId } = body as {
      items?: CartItem[]
      couponCode?: string | null
      orderId?: string
    }

    let targetOrderId = orderId
    let finalAmountINR = 0
    let orderTitle = 'Design Service'

    // Scenario A: Existing unpaid order being paid from dashboard
    if (orderId) {
      const { data: existingOrder, error: orderErr } = await supabase
        .from('orders')
        .select('*')
        .eq('id', orderId)
        .single()

      if (orderErr || !existingOrder) {
        return NextResponse.json({ error: 'Order not found.' }, { status: 404 })
      }

      if (existingOrder.payment_status === 'paid') {
        return NextResponse.json(
          { error: 'This order is already paid.' },
          { status: 400 }
        )
      }

      if (!existingOrder.amount || existingOrder.amount <= 0) {
        return NextResponse.json(
          { error: 'Order amount has not been configured yet.' },
          { status: 400 }
        )
      }

      finalAmountINR = existingOrder.amount
      orderTitle = existingOrder.title
      targetOrderId = existingOrder.id
    }
    // Scenario B: Cart Checkout
    else if (items && items.length > 0) {
      // Calculate server-side total using authoritative catalog unit prices + add-ons
      const subtotal = items.reduce((acc, item) => {
        const unitPrice = getUnitPrice(item.serviceSlug, item.whatYouWant)
        const qty = Math.max(1, Number(item.quantity) || 1)
        const urgentCharge = Number(item.urgentCharge) || 0
        const contentHelpCharge = Number(item.contentHelpCharge) || 0
        return acc + unitPrice * qty + urgentCharge + contentHelpCharge
      }, 0)

      let discountRate = 0
      if (couponCode && COUPON_DISCOUNTS[couponCode.toUpperCase()]) {
        discountRate = COUPON_DISCOUNTS[couponCode.toUpperCase()]
      }

      const discount = Math.round(subtotal * discountRate)
      finalAmountINR = Math.max(1, subtotal - discount) // Minimum ₹1 for gateway

      const mainItem = items[0]
      orderTitle = items.length === 1 ? mainItem.title : `${mainItem.serviceType} + ${items.length - 1} more`

      const dbServiceTypeMap: Record<string, ServiceType> = {
        banners_flex: 'graphic_design',
        social_media: 'graphic_design',
        business_card: 'graphic_design',
        poster: 'graphic_design',
        brochure: 'graphic_design',
        graphic_design: 'graphic_design',
        video_editing: 'video_editing',
        ppt_design: 'ppt_design',
        branding_kit: 'branding_kit',
        thumbnail: 'thumbnail',
        '3d_motion': '3d_motion',
      }
      const serviceType: ServiceType =
        (mainItem.serviceSlug && dbServiceTypeMap[mainItem.serviceSlug]) || 'graphic_design'

      // Check if this is an already created order from the request page
      let existingOrderRow: any = null
      if (items.length === 1 && items[0].id && !items[0].id.startsWith('req-')) {
        const { data: found } = await supabase
          .from('orders')
          .select('id, payment_status, service_type, title, deadline_pref, need_content_help')
          .eq('id', items[0].id)
          .maybeSingle()
        if (found) {
          existingOrderRow = found
          // Recompute authoritative total against the persisted DB order attributes
          const serverPricing = calculateOrderPricing({
            serviceSlug: items[0].serviceSlug || found.service_type,
            whatYouWant: items[0].whatYouWant || found.title?.split(' for ')[0],
            quantity: items[0].quantity,
            numSlides: items[0].quantity,
            deadlinePref: found.deadline_pref,
            needContentHelp: found.need_content_help,
          })
          const serverSubtotal = serverPricing.total
          const serverDiscount = Math.round(serverSubtotal * discountRate)
          finalAmountINR = Math.max(1, serverSubtotal - serverDiscount)

          await supabase
            .from('orders')
            .update({ amount: finalAmountINR })
            .eq('id', found.id)
          targetOrderId = found.id
        }
      }

      if (!existingOrderRow) {
        // Insert new order in Supabase with standard schema columns
        const insertPayload = {
          customer_id: user.id,
          service_type: serviceType,
          title: orderTitle,
          brief: `Cart Checkout (${items.length} item${items.length > 1 ? 's' : ''})`,
          amount: finalAmountINR,
          payment_status: 'unpaid' as const,
          status: 'pending' as const,
        }

        let { data: newOrder, error: createErr } = await supabase
          .from('orders')
          .insert(insertPayload)
          .select()
          .single()

        // Robust fallback using service role client if RLS or session cookies are stripped on API fetch
        if (createErr && process.env.SUPABASE_SERVICE_ROLE_KEY) {
          console.warn('Retrying order creation with elevated service client:', createErr.message)
          const { createClient: createAdminClient } = await import('@supabase/supabase-js')
          const adminSupabase = createAdminClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
          )
          const adminRes = await adminSupabase
            .from('orders')
            .insert(insertPayload)
            .select()
            .single()

          newOrder = adminRes.data
          createErr = adminRes.error
        }

        if (createErr || !newOrder) {
          console.error('Failed to create order in DB:', createErr)
          return NextResponse.json(
            { error: createErr?.message || 'Failed to create order record. Please try again.' },
            { status: 500 }
          )
        }

        targetOrderId = newOrder.id
      }
    } else {
      return NextResponse.json(
        { error: 'No order or cart items provided.' },
        { status: 400 }
      )
    }

    if (!targetOrderId) {
      return NextResponse.json(
        { error: 'Failed to identify target order for checkout.' },
        { status: 500 }
      )
    }

    // Initialize PhonePe Standard Checkout v2 and create payment session
    const amountInPaise = Math.round(finalAmountINR * 100)
    const merchantOrderId = `MNW_${targetOrderId.replace(/-/g, '').slice(0, 20)}_${Date.now().toString(36)}`
    const origin = getRequestOrigin(request)
    const redirectUrl = `${origin}/order/callback?orderId=${encodeURIComponent(targetOrderId)}&merchantOrderId=${encodeURIComponent(merchantOrderId)}`

    const phonepePayment = await createPhonePePayment({
      merchantOrderId,
      amountInPaise,
      redirectUrl,
      message: orderTitle.slice(0, 100),
      metaInfo: {
        udf1: targetOrderId,
        udf2: user.id,
        udf3: (user.email || profile?.email || '').slice(0, 250),
      },
    })

    // Save merchantOrderId in orders.gateway_order_id for reconciliation & callbacks
    const { error: updateErr } = await supabase
      .from('orders')
      .update({ gateway_order_id: merchantOrderId })
      .eq('id', targetOrderId)

    if (updateErr && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const { createClient: createAdminClient } = await import('@supabase/supabase-js')
      const adminSupabase = createAdminClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
      )
      await adminSupabase
        .from('orders')
        .update({ gateway_order_id: merchantOrderId })
        .eq('id', targetOrderId)
    }

    return NextResponse.json({
      success: true,
      orderId: targetOrderId,
      merchantOrderId,
      phonepeOrderId: phonepePayment.orderId,
      redirectUrl: phonepePayment.redirectUrl,
      amount: amountInPaise,
      currency: 'INR',
      title: orderTitle,
      customer: {
        name: profile?.full_name || user.user_metadata?.full_name || 'Customer',
        email: user.email || profile?.email || '',
        phone: profile?.phone || '',
      },
    })
  } catch (err: any) {
    console.error('PhonePe payment initiation error:', err)
    return NextResponse.json(
      { error: err.message || 'Error initiating PhonePe payment' },
      { status: 500 }
    )
  }
}
