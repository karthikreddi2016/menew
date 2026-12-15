export interface ServiceOptionPricing {
  label: string
  serviceSlug: string
  type: string
  price: number
  unitLabel?: string // e.g. 'per page'
  standardTurnaround: string
  urgentTurnaround: string
  isPersonalised?: boolean
}

export const DESIGN_URGENT_CHARGE = 99
export const DESIGN_CONTENT_HELP_CHARGE = 99
export const VIDEO_URGENT_CHARGE = 199

export const PRICING_NOTES = {
  personalisedDesign:
    'Note: Personalised requests start at ₹399. Final pricing will be shared after understanding your requirements.',
  designUrgent:
    'Note: If you require your design on priority or within an urgent timeline, an additional charge of ₹99 will apply.',
  designContentHelp:
    'If you need help with content or copy for your graphic design, an additional charge of ₹99 will apply.',
  personalisedVideo:
    'Note: Personalised requests start at ₹499. Final pricing will be shared after understanding your requirements.',
  videoUrgent:
    'Note: If you require your edit on priority or within an urgent timeline, an additional charge of ₹199 will apply.',
} as const

export const ADDITIONAL_VIDEO_DURATION_INFO = {
  title: 'Additional Duration Charges',
  bullets: [
    'The listed prices cover videos up to the specified duration.',
    'Any duration exceeding the specified limit will incur an additional charge of ₹49 for every additional 10 seconds.',
    'Charges are calculated in 10-second blocks. Even a partial 10-second block will be charged as a full block.',
  ],
  exampleIntro: 'For an Explainer Video priced at ₹1,999 (up to 5 minutes):',
  examples: [
    { duration: '5 min 10 sec', calculation: '₹1,999 + ₹49 = ₹2,048' },
    { duration: '5 min 20 sec', calculation: '₹1,999 + ₹98 = ₹2,097' },
    { duration: '5 min 30 sec', calculation: '₹1,999 + ₹147 = ₹2,146' },
  ],
} as const

export const GRAPHIC_DESIGN_OPTIONS: ServiceOptionPricing[] = [
  {
    label: 'Social Media Post',
    serviceSlug: 'social_media',
    type: 'Social Media Post',
    price: 399,
    standardTurnaround: '1 Day',
    urgentTurnaround: '3-4 Hours',
  },
  {
    label: 'Banner / Flex Design',
    serviceSlug: 'banners_flex',
    type: 'Banner / Flex Design',
    price: 799,
    standardTurnaround: '1 Day',
    urgentTurnaround: '3-4 Hours',
  },
  {
    label: 'Poster Design',
    serviceSlug: 'poster',
    type: 'Poster Design',
    price: 799,
    standardTurnaround: '1 Day',
    urgentTurnaround: '3-4 Hours',
  },
  {
    label: 'Business Card Design',
    serviceSlug: 'business_card',
    type: 'Business Card Design',
    price: 899,
    standardTurnaround: '1 Day',
    urgentTurnaround: '3-4 Hours',
  },
  {
    label: 'Thumbnail Design',
    serviceSlug: 'thumbnail',
    type: 'Thumbnail Design',
    price: 399,
    standardTurnaround: '1 Day',
    urgentTurnaround: '3-4 Hours',
  },
  {
    label: 'Brochure',
    serviceSlug: 'brochure',
    type: 'Brochure',
    price: 399,
    unitLabel: 'per page',
    standardTurnaround: 'Depends on number of pages',
    urgentTurnaround: 'Depends on Request',
  },
  {
    label: 'Personalised Design Request',
    serviceSlug: 'graphic_design',
    type: 'Personalised Design Request',
    price: 399,
    standardTurnaround: 'Depends on Request',
    urgentTurnaround: 'Depends on Request',
    isPersonalised: true,
  },
]

export const PPT_PRICING: ServiceOptionPricing = {
  label: 'PPT',
  serviceSlug: 'ppt_design',
  type: 'Pitch Deck',
  price: 249,
  unitLabel: 'per page',
  standardTurnaround: 'Depends on number of Slide',
  urgentTurnaround: 'Depends on number of Slide',
}

export const VIDEO_EDITING_OPTIONS: ServiceOptionPricing[] = [
  {
    label: 'Cuts & Captioning (up to 1 min)',
    serviceSlug: 'video_editing',
    type: 'Cuts & Captioning (up to 1 min)',
    price: 499,
    standardTurnaround: '1 Day',
    urgentTurnaround: '3-4 Hours',
  },
  {
    label: 'Explainer Video (up to 1 min)',
    serviceSlug: 'video_editing',
    type: 'Explainer Video (up to 1 min)',
    price: 999,
    standardTurnaround: '1-2 Days',
    urgentTurnaround: '6-8 Hours',
  },
  {
    label: 'Explainer Video (up to 5 min)',
    serviceSlug: 'video_editing',
    type: 'Explainer Video (up to 5 min)',
    price: 1999,
    standardTurnaround: '2 Days',
    urgentTurnaround: '1 Day',
  },
  {
    label: 'Explainer Video (up to 10 min)',
    serviceSlug: 'video_editing',
    type: 'Explainer Video (up to 10 min)',
    price: 2499,
    standardTurnaround: '2-3 Days',
    urgentTurnaround: '1 Day',
  },
  {
    label: 'Explainer Video (up to 20 min)',
    serviceSlug: 'video_editing',
    type: 'Explainer Video (up to 20 min)',
    price: 3499,
    standardTurnaround: '1-2 Days',
    urgentTurnaround: 'Depends on Request',
  },
  {
    label: 'Personalised Editing Request',
    serviceSlug: 'video_editing',
    type: 'Personalised Editing Request',
    price: 499,
    standardTurnaround: 'Depends on Request',
    urgentTurnaround: 'Depends on Request',
    isPersonalised: true,
  },
]

const LEGACY_OPTION_MAP: Record<string, ServiceOptionPricing> = {
  // Legacy graphic design labels
  'banner / flex': GRAPHIC_DESIGN_OPTIONS[1],
  'poster': GRAPHIC_DESIGN_OPTIONS[2],
  'business card': GRAPHIC_DESIGN_OPTIONS[3],
  'thumbnail': GRAPHIC_DESIGN_OPTIONS[4],
  'flyer / leaflet': {
    ...GRAPHIC_DESIGN_OPTIONS[0],
    label: 'Flyer / Leaflet',
    type: 'Flyer / Leaflet',
  },
  'other': GRAPHIC_DESIGN_OPTIONS[6],
  'other design': GRAPHIC_DESIGN_OPTIONS[6],
  // Legacy video editing labels
  'explainer video (<60sec)': VIDEO_EDITING_OPTIONS[1],
  'youtube video (<10min)': VIDEO_EDITING_OPTIONS[3],
  'youtube video (>10 min)': VIDEO_EDITING_OPTIONS[4],
  'podcast video': VIDEO_EDITING_OPTIONS[5],
  'ai real estate video': VIDEO_EDITING_OPTIONS[5],
  'ai avatar video': VIDEO_EDITING_OPTIONS[5],
  'animation video': VIDEO_EDITING_OPTIONS[5],
  'product video': VIDEO_EDITING_OPTIONS[5],
}

export const SERVICE_BASE_PRICES: Record<string, number> = {
  graphic_design: 399,
  social_media: 399,
  banners_flex: 799,
  business_card: 899,
  poster: 799,
  brochure: 399,
  thumbnail: 399,
  ppt_design: 249,
  video_editing: 499,
  branding_kit: 1500,
  '3d_motion': 1500,
}

export function resolvePricingOption(
  serviceSlug?: string | null,
  whatYouWant?: string | null
): ServiceOptionPricing | null {
  const normalizedType = whatYouWant?.trim().toLowerCase()

  if (serviceSlug === 'ppt_design') {
    return PPT_PRICING
  }

  if (normalizedType) {
    const allOptions = [...GRAPHIC_DESIGN_OPTIONS, ...VIDEO_EDITING_OPTIONS]
    const exactMatch = allOptions.find(
      (opt) =>
        opt.type.toLowerCase() === normalizedType ||
        opt.label.toLowerCase() === normalizedType
    )
    if (exactMatch) return exactMatch

    if (LEGACY_OPTION_MAP[normalizedType]) {
      return LEGACY_OPTION_MAP[normalizedType]
    }
  }

  if (serviceSlug === 'video_editing') {
    return VIDEO_EDITING_OPTIONS[0]
  }

  if (serviceSlug) {
    const bySlug = GRAPHIC_DESIGN_OPTIONS.find((opt) => opt.serviceSlug === serviceSlug)
    if (bySlug) return bySlug
  }

  return null
}

export function getUnitPrice(
  serviceSlug?: string | null,
  whatYouWant?: string | null
): number {
  const resolved = resolvePricingOption(serviceSlug, whatYouWant)
  if (resolved) return resolved.price

  if (serviceSlug && SERVICE_BASE_PRICES[serviceSlug] !== undefined) {
    return SERVICE_BASE_PRICES[serviceSlug]
  }

  return 399
}

export function isGraphicDesignService(serviceSlug?: string | null): boolean {
  if (!serviceSlug) return true
  return [
    'graphic_design',
    'social_media',
    'banners_flex',
    'business_card',
    'poster',
    'brochure',
    'thumbnail',
  ].includes(serviceSlug)
}

export function isPersonalisedSelection(whatYouWant?: string | null): boolean {
  const normalized = whatYouWant?.trim().toLowerCase() || ''
  return (
    normalized === 'personalised design request' ||
    normalized === 'personalised editing request'
  )
}

export function getExpectedTurnaround(
  serviceSlug?: string | null,
  whatYouWant?: string | null,
  deadlinePref?: string | null
): string {
  if (serviceSlug === 'branding_kit' || serviceSlug === '3d_motion') {
    return '6-7 Days'
  }

  const resolved = resolvePricingOption(serviceSlug, whatYouWant)
  if (!resolved) {
    return deadlinePref === 'Urgent' ? '3-4 Hours' : '1 Day'
  }

  return deadlinePref === 'Urgent'
    ? resolved.urgentTurnaround
    : resolved.standardTurnaround
}

export interface CalculatedOrderPricing {
  unitPrice: number
  quantity: number
  baseTotal: number
  urgentCharge: number
  contentHelpCharge: number
  total: number
  unitLabel?: string
  expectedTurnaround: string
  isPersonalised: boolean
}

export function calculateOrderPricing({
  serviceSlug,
  whatYouWant,
  quantity,
  numSlides,
  deadlinePref,
  needContentHelp,
}: {
  serviceSlug?: string | null
  whatYouWant?: string | null
  quantity?: string | number | null
  numSlides?: string | number | null
  deadlinePref?: string | null
  needContentHelp?: string | null
}): CalculatedOrderPricing {
  const resolved = resolvePricingOption(serviceSlug, whatYouWant)
  const unitPrice = getUnitPrice(serviceSlug, whatYouWant)

  let parsedQty = 1
  if (serviceSlug === 'ppt_design') {
    const rawSlides = String(numSlides ?? quantity ?? '10').trim()
    parsedQty = rawSlides === '50+' ? 50 : Math.max(1, parseInt(rawSlides, 10) || 10)
  } else {
    parsedQty = Math.max(1, parseInt(String(quantity ?? '1'), 10) || 1)
  }

  const isUrgent = deadlinePref === 'Urgent'
  const isVideo = serviceSlug === 'video_editing'
  const isDesignOrPpt = isGraphicDesignService(serviceSlug) || serviceSlug === 'ppt_design'

  const urgentCharge = isUrgent
    ? isVideo
      ? VIDEO_URGENT_CHARGE
      : isDesignOrPpt
        ? DESIGN_URGENT_CHARGE
        : 0
    : 0

  const contentHelpCharge =
    needContentHelp === 'yes' && isGraphicDesignService(serviceSlug)
      ? DESIGN_CONTENT_HELP_CHARGE
      : 0

  const baseTotal = unitPrice * parsedQty
  const total = baseTotal + urgentCharge + contentHelpCharge

  return {
    unitPrice,
    quantity: parsedQty,
    baseTotal,
    urgentCharge,
    contentHelpCharge,
    total,
    unitLabel: resolved?.unitLabel,
    expectedTurnaround: getExpectedTurnaround(serviceSlug, whatYouWant, deadlinePref),
    isPersonalised: isPersonalisedSelection(whatYouWant),
  }
}
