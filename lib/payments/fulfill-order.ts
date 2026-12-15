import { createClient as createServerSupabase } from '@/lib/supabase/server'
import { createClient as createAdminSupabase } from '@supabase/supabase-js'
import { appendOrderToGoogleSheet } from '@/lib/services/google-sheets'

async function getSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (supabaseUrl && serviceRoleKey) {
    return createAdminSupabase(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
  }

  return createServerSupabase()
}

/**
 * Marks a Supabase order as paid + in_progress idempotently and syncs to Google Sheets.
 */
export async function fulfillPaidOrder({
  orderId,
  merchantOrderId,
  paymentId,
  verifiedAmountInPaise,
  gatewayName = 'PhonePe',
}: {
  orderId?: string | null
  merchantOrderId?: string | null
  paymentId?: string | null
  verifiedAmountInPaise?: number | null
  gatewayName?: string
}): Promise<{
  found: boolean
  alreadyPaid: boolean
  orderId: string | null
  expectedAmountInPaise: number | null
}> {
  const supabase = await getSupabaseClient()

  let order: any = null

  if (orderId) {
    const { data } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .maybeSingle()
    order = data
  }

  if (!order && merchantOrderId) {
    const { data } = await supabase
      .from('orders')
      .select('*')
      .eq('gateway_order_id', merchantOrderId)
      .maybeSingle()
    order = data
  }

  if (!order) {
    return {
      found: false,
      alreadyPaid: false,
      orderId: orderId || null,
      expectedAmountInPaise: null,
    }
  }

  const expectedAmountInPaise =
    typeof order.amount === 'number' && order.amount > 0
      ? Math.round(order.amount * 100)
      : null

  if (order.payment_status === 'paid') {
    return {
      found: true,
      alreadyPaid: true,
      orderId: order.id,
      expectedAmountInPaise,
    }
  }

  if (
    typeof verifiedAmountInPaise === 'number' &&
    expectedAmountInPaise !== null &&
    verifiedAmountInPaise < expectedAmountInPaise
  ) {
    throw new Error(
      `Payment amount mismatch: expected ${expectedAmountInPaise} paise, got ${verifiedAmountInPaise} paise.`
    )
  }

  const nowIso = new Date().toISOString()
  const finalPaymentId = paymentId || merchantOrderId || order.payment_id

  const { error: updateErr } = await supabase
    .from('orders')
    .update({
      payment_status: 'paid',
      payment_id: finalPaymentId,
      paid_at: nowIso,
      status: 'in_progress',
    })
    .eq('id', order.id)

  if (updateErr) {
    console.error(`[${gatewayName} Fulfill] Failed to update order #${order.id}:`, updateErr)
    throw new Error('Failed to update order payment status.')
  }

  // Sync to Google Sheets in the background without blocking payment confirmation
  try {
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, email, phone')
      .eq('id', order.customer_id)
      .maybeSingle()

    appendOrderToGoogleSheet({
      orderId: order.id,
      createdAt: nowIso,
      serviceType: order.service_type,
      title: order.title,
      creativeType: order.creative_type,
      brief: order.brief,
      copyContent: order.copy_content,
      needContentHelp: order.need_content_help,
      assetLink: order.asset_link,
      referenceLink: order.reference_link,
      stylePref: order.style_pref,
      brandName: order.brand_name,
      industry: order.industry,
      tagline: order.tagline,
      brandPersonality: order.brand_personality,
      quantity: order.quantity,
      numSlides: order.num_slides,
      deadline: order.deadline_pref,
      customerName: profile?.full_name || 'Customer',
      customerEmail: profile?.email || '',
      contactPref: profile?.phone || order.contact_pref || '',
      status: 'in_progress',
      notes: `Paid via ${gatewayName} (Payment ID: ${finalPaymentId})`,
    }).catch((e) => console.error('[Google Sheets Sync Error]', e))
  } catch (sheetErr) {
    console.error(`[${gatewayName} Fulfill] Google sheets sync skipped:`, sheetErr)
  }

  return {
    found: true,
    alreadyPaid: false,
    orderId: order.id,
    expectedAmountInPaise,
  }
}
