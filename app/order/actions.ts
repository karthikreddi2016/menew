'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import type { ServiceType } from '@/lib/types/database.types'
import { calculateOrderPricing } from '@/lib/pricing/catalog'

export async function createOrderAction(
  _prevState: { error?: string } | null,
  formData: FormData
): Promise<{ error: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect(`/login?redirectTo=${encodeURIComponent('/order/summary')}`)
  }

  const raw_service_type = formData.get('service_type') as string
  const title = formData.get('title') as string
  const brief = formData.get('brief') as string
  const deadline_pref = formData.get('deadline_pref') as string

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
  const service_type: ServiceType = dbServiceTypeMap[raw_service_type] || 'graphic_design'

  // New form fields
  const copy_content = formData.get('copy_content') as string
  const need_content_help = formData.get('need_content_help') as string
  const asset_link = formData.get('asset_link') as string
  const reference_link = formData.get('reference_link') as string
  const style_pref = formData.get('style_pref') as string
  const contact_pref = formData.get('contact_pref') as string
  const quantity = formData.get('quantity') as string
  const creative_type = formData.get('creative_type') as string
  const purpose = formData.get('purpose') as string
  const brand_name = formData.get('brand_name') as string
  const industry = formData.get('industry') as string
  const tagline = formData.get('tagline') as string
  const brand_personality = formData.get('brand_personality') as string
  const num_slides = formData.get('num_slides') as string
  const what_you_want = formData.get('what_you_want') as string

  if (!service_type || !title || !brief) {
    return { error: 'Please fill in all required fields.' }
  }

  // Calculate server-side pricing based on service, option, quantity/slides, urgency, and content help
  const pricing = calculateOrderPricing({
    serviceSlug: raw_service_type,
    whatYouWant: what_you_want,
    quantity,
    numSlides: num_slides,
    deadlinePref: deadline_pref,
    needContentHelp: need_content_help,
  })
  const qtyNum = pricing.quantity
  const calculatedAmount = pricing.total

  // Enforce mandatory reference video for video editing requests
  if (service_type === 'video_editing') {
    const refFiles = formData.getAll('ref_files') as File[]
    const hasValidRefFile = refFiles.some((f) => f && f.size > 0)
    const refLink = reference_link?.trim()
    if (!hasValidRefFile && !refLink) {
      return {
        error: 'Please upload a reference video or provide a reference video link to proceed with your video editing request.',
      }
    }
  }

  // Insert order row with all fields, with fallback if migration not yet applied
  let order: any = null
  let orderError: any = null

  const fullInsertPayload = {
    customer_id: user.id,
    service_type,
    title,
    brief,
    amount: calculatedAmount,
    deadline_pref: deadline_pref || null,
    status: 'pending' as const,
    copy_content: copy_content || null,
    need_content_help: need_content_help || null,
    asset_link: asset_link || null,
    reference_link: reference_link || null,
    style_pref: style_pref || null,
    contact_pref: contact_pref || null,
    quantity: quantity || '1',
    creative_type: creative_type || null,
    purpose: purpose || null,
    brand_name: brand_name || null,
    industry: industry || null,
    tagline: tagline || null,
    brand_personality: brand_personality || null,
    num_slides: num_slides || null,
  }

  const res = await supabase
    .from('orders')
    .insert(fullInsertPayload)
    .select()
    .single()

  order = res.data
  orderError = res.error

  // Fallback to core fields if extra columns do not exist yet in DB schema
  if (orderError && (orderError.message?.includes('column') || orderError.code === 'PGRST204')) {
    console.warn('Falling back to core orders insert schema:', orderError.message)
    const fallbackRes = await supabase
      .from('orders')
      .insert({
        customer_id: user.id,
        service_type,
        title,
        brief,
        amount: calculatedAmount,
        deadline_pref: deadline_pref || null,
        status: 'pending',
      })
      .select()
      .single()
    order = fallbackRes.data
    orderError = fallbackRes.error
  }

  if (orderError || !order) {
    return { error: orderError?.message || 'Failed to create order.' }
  }

  // Upload asset files
  const assetFiles = formData.getAll('asset_files') as File[]
  const uploadedAssetNames: string[] = []
  for (const file of assetFiles) {
    if (file.size === 0) continue
    uploadedAssetNames.push(file.name)
    const path = `orders/${order.id}/assets/${Date.now()}-${file.name}`
    const { error: storageError } = await supabase.storage
      .from('order-files')
      .upload(path, file)

    if (!storageError) {
      await supabase.from('order_files').insert({
        order_id: order.id,
        uploader_id: user.id,
        file_name: file.name,
        storage_path: path,
        file_size: file.size,
        mime_type: file.type,
        file_role: 'reference',
      })
    }
  }

  // Upload reference files
  const refFiles = formData.getAll('ref_files') as File[]
  const uploadedRefNames: string[] = []
  for (const file of refFiles) {
    if (file.size === 0) continue
    uploadedRefNames.push(file.name)
    const path = `orders/${order.id}/references/${Date.now()}-${file.name}`
    const { error: storageError } = await supabase.storage
      .from('order-files')
      .upload(path, file)

    if (!storageError) {
      await supabase.from('order_files').insert({
        order_id: order.id,
        uploader_id: user.id,
        file_name: file.name,
        storage_path: path,
        file_size: file.size,
        mime_type: file.type,
        file_role: 'reference',
      })
    }
  }

  // Fetch customer profile for complete client details
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, phone')
    .eq('id', user.id)
    .maybeSingle()

  // Automatically sync new order to Google Sheet for designer/editor workflow
  const { appendOrderToGoogleSheet } = await import('@/lib/services/google-sheets')
  await appendOrderToGoogleSheet({
    orderId: order.id,
    createdAt: new Date(),
    serviceType: service_type,
    title,
    creativeType: creative_type || null,
    brief,
    copyContent: copy_content || null,
    needContentHelp: need_content_help || null,
    assetFiles: uploadedAssetNames,
    assetLink: asset_link || null,
    referenceFiles: uploadedRefNames,
    referenceLink: reference_link || null,
    stylePref: style_pref || null,
    brandName: brand_name || null,
    industry: industry || null,
    tagline: tagline || null,
    brandPersonality: brand_personality || null,
    quantity: quantity || null,
    numSlides: num_slides || null,
    deadline: deadline_pref || null,
    customerName: profile?.full_name || (user.user_metadata?.full_name as string) || null,
    customerEmail: user.email || null,
    contactPref: contact_pref || profile?.phone || null,
    status: 'Available / Unassigned',
  })

  redirect(order?.id ? `/order/summary?orderId=${order.id}&qty=${qtyNum}` : `/order/summary?qty=${qtyNum}`)
}
