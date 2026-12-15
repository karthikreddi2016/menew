import crypto from 'crypto'

export type PhonePeEnvironment = 'production' | 'sandbox'

export interface PhonePeTokenResponse {
  access_token: string
  encrypted_access_token?: string
  expires_in?: number | null
  issued_at?: number
  expires_at: number
  session_expires_at?: number
  token_type: string
}

export interface PhonePePayResponse {
  orderId: string
  state: string
  expireAt?: number
  redirectUrl: string
}

export interface PhonePePaymentAttempt {
  transactionId?: string
  paymentMode?: string
  timestamp?: number
  amount?: number
  payableAmount?: number
  feeAmount?: number
  state?: string
  errorCode?: string
  detailedErrorCode?: string
}

export interface PhonePeOrderStatusResponse {
  merchantId?: string
  merchantOrderId?: string
  orderId: string
  state: 'PENDING' | 'COMPLETED' | 'FAILED' | string
  amount: number
  payableAmount?: number
  feeAmount?: number
  expireAt?: number
  metaInfo?: Record<string, string>
  paymentDetails?: PhonePePaymentAttempt[]
}

const PHONEPE_ENDPOINTS: Record<
  PhonePeEnvironment,
  { authUrl: string; pgBaseUrl: string }
> = {
  production: {
    authUrl: 'https://api.phonepe.com/apis/identity-manager/v1/oauth/token',
    pgBaseUrl: 'https://api.phonepe.com/apis/pg',
  },
  sandbox: {
    authUrl: 'https://api-preprod.phonepe.com/apis/pg-sandbox/v1/oauth/token',
    pgBaseUrl: 'https://api-preprod.phonepe.com/apis/pg-sandbox',
  },
}

interface CachedToken {
  accessToken: string
  expiresAtMs: number
  cacheKey: string
}

let cachedToken: CachedToken | null = null

function getPhonePeConfig() {
  const clientId = process.env.PHONEPE_CLIENT_ID?.trim()
  const clientSecret = process.env.PHONEPE_CLIENT_SECRET?.trim()
  const clientVersion = process.env.PHONEPE_CLIENT_VERSION?.trim() || '1'
  const envRaw = (process.env.PHONEPE_ENV || 'production').trim().toLowerCase()
  const env: PhonePeEnvironment = envRaw === 'sandbox' ? 'sandbox' : 'production'

  if (!clientId || !clientSecret) {
    throw new Error(
      'PhonePe credentials missing. Please set PHONEPE_CLIENT_ID and PHONEPE_CLIENT_SECRET in your environment.'
    )
  }

  return {
    clientId,
    clientSecret,
    clientVersion,
    env,
    endpoints: PHONEPE_ENDPOINTS[env],
  }
}

/**
 * Fetches and caches an OAuth access token from PhonePe Standard Checkout v2.
 */
export async function getPhonePeAccessToken(forceRefresh = false): Promise<{
  accessToken: string
  pgBaseUrl: string
}> {
  const { clientId, clientSecret, clientVersion, env, endpoints } = getPhonePeConfig()
  const cacheKey = `${env}:${clientId}:${clientVersion}`

  // Reuse cached token if it has at least 60s of validity left
  if (
    !forceRefresh &&
    cachedToken &&
    cachedToken.cacheKey === cacheKey &&
    Date.now() < cachedToken.expiresAtMs - 60_000
  ) {
    return {
      accessToken: cachedToken.accessToken,
      pgBaseUrl: endpoints.pgBaseUrl,
    }
  }

  const formBody = new URLSearchParams({
    client_id: clientId,
    client_version: clientVersion,
    client_secret: clientSecret,
    grant_type: 'client_credentials',
  })

  const response = await fetch(endpoints.authUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formBody.toString(),
    cache: 'no-store',
  })

  const data = (await response.json().catch(() => ({}))) as Partial<PhonePeTokenResponse> & {
    message?: string
    error?: string
    code?: string
  }

  if (!response.ok || !data.access_token) {
    throw new Error(
      data.message ||
        data.error ||
        `PhonePe OAuth token request failed (${response.status})`
    )
  }

  // PhonePe returns expires_at as epoch seconds; normalize to milliseconds
  const rawExpiresAt = Number(data.expires_at || 0)
  const expiresAtMs =
    rawExpiresAt > 1_000_000_000_000
      ? rawExpiresAt
      : rawExpiresAt > 0
        ? rawExpiresAt * 1000
        : Date.now() + 15 * 60 * 1000

  cachedToken = {
    accessToken: data.access_token,
    expiresAtMs,
    cacheKey,
  }

  return {
    accessToken: data.access_token,
    pgBaseUrl: endpoints.pgBaseUrl,
  }
}

/**
 * Initiates a PhonePe Standard Checkout v2 payment session and returns its redirectUrl.
 */
export async function createPhonePePayment({
  merchantOrderId,
  amountInPaise,
  redirectUrl,
  message,
  metaInfo,
}: {
  merchantOrderId: string
  amountInPaise: number
  redirectUrl: string
  message?: string
  metaInfo?: Record<string, string>
}): Promise<PhonePePayResponse> {
  const { accessToken, pgBaseUrl } = await getPhonePeAccessToken()

  const payload = {
    merchantOrderId,
    amount: amountInPaise,
    expireAfter: 1200,
    paymentFlow: {
      type: 'PG_CHECKOUT',
      message: message || 'Menew Design Order Payment',
      merchantUrls: {
        redirectUrl,
      },
    },
    ...(metaInfo ? { metaInfo } : {}),
  }

  const response = await fetch(`${pgBaseUrl}/checkout/v2/pay`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `O-Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
    cache: 'no-store',
  })

  const data = (await response.json().catch(() => ({}))) as Partial<PhonePePayResponse> & {
    message?: string
    code?: string
  }

  if (!response.ok || !data.redirectUrl || !data.orderId) {
    throw new Error(
      data.message ||
        data.code ||
        `PhonePe payment initiation failed (${response.status})`
    )
  }

  return {
    orderId: data.orderId,
    state: data.state || 'PENDING',
    expireAt: data.expireAt,
    redirectUrl: data.redirectUrl,
  }
}

/**
 * Fetches authoritative payment status from PhonePe Standard Checkout v2.
 */
export async function getPhonePeOrderStatus(
  merchantOrderId: string
): Promise<PhonePeOrderStatusResponse> {
  const { accessToken, pgBaseUrl } = await getPhonePeAccessToken()

  const response = await fetch(
    `${pgBaseUrl}/checkout/v2/order/${encodeURIComponent(merchantOrderId)}/status?details=true`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `O-Bearer ${accessToken}`,
      },
      cache: 'no-store',
    }
  )

  const data = (await response.json().catch(() => ({}))) as Partial<PhonePeOrderStatusResponse> & {
    message?: string
    code?: string
  }

  if (!response.ok || !data.state) {
    throw new Error(
      data.message ||
        data.code ||
        `PhonePe order status check failed (${response.status})`
    )
  }

  return data as PhonePeOrderStatusResponse
}

/**
 * Verifies the SHA-256 Authorization header sent by PhonePe webhooks.
 * PhonePe computes SHA256("username:password") as lowercase hex.
 */
export function verifyPhonePeWebhookAuth(authorizationHeader: string | null): boolean {
  const username = process.env.PHONEPE_WEBHOOK_USERNAME?.trim()
  const password = process.env.PHONEPE_WEBHOOK_PASSWORD?.trim()

  if (!username || !password || !authorizationHeader) {
    return false
  }

  const expectedHex = crypto
    .createHash('sha256')
    .update(`${username}:${password}`)
    .digest('hex')
    .toLowerCase()

  const normalizedIncoming = authorizationHeader
    .replace(/^SHA256\s+/i, '')
    .trim()
    .toLowerCase()

  try {
    const expectedBuf = Buffer.from(expectedHex, 'utf8')
    const incomingBuf = Buffer.from(normalizedIncoming, 'utf8')
    if (expectedBuf.length !== incomingBuf.length) {
      return false
    }
    return crypto.timingSafeEqual(expectedBuf, incomingBuf)
  } catch {
    return false
  }
}
