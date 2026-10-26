interface RateLimitBinding {
  limit(options: { key: string }): Promise<{ success: boolean }>
}

interface Env {
  CONTACT_PROXY_SECRET: string
  // Optional on Pages: rate limiting is enforced by submit-contact's Turnstile + database RPC.
  // A Worker deployment may additionally bind CONTACT_RATE_LIMITER for per-IP edge throttling.
  CONTACT_RATE_LIMITER?: RateLimitBinding
  SUPABASE_URL: string
  SUPABASE_ANON_KEY: string
  CONTACT_PREVIEW_ORIGIN?: string
}

const productionAllowedOrigins = [
  'https://stonezdigital.com',
  'https://www.stonezdigital.com',
  'https://stonez-digital-platform.pages.dev',
]

function allowedOriginsFor(env: Env) {
  return new Set([
    ...productionAllowedOrigins,
    ...(env.CONTACT_PREVIEW_ORIGIN ? [env.CONTACT_PREVIEW_ORIGIN] : []),
  ])
}

const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
}

function json(status: number, body: Record<string, unknown>, origin?: string, allowedOrigins = new Set<string>()) {
  const headers = new Headers(jsonHeaders)
  if (origin && allowedOrigins.has(origin)) {
    headers.set('Access-Control-Allow-Origin', origin)
    headers.set('Vary', 'Origin')
  }
  return new Response(JSON.stringify(body), { status, headers })
}

export const onRequest = async ({ request, env }: { request: Request; env: Env }) => {
  const origin = request.headers.get('Origin') ?? undefined
  const allowedOrigins = allowedOriginsFor(env)

  if (request.method === 'OPTIONS') {
    if (!origin || !allowedOrigins.has(origin)) return new Response(null, { status: 403 })
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '86400',
        Vary: 'Origin',
      },
    })
  }

  if (request.method !== 'POST') return json(405, { error: 'Method not allowed' }, origin, allowedOrigins)
  if (!origin || !allowedOrigins.has(origin)) {
    // Temporary, non-secret diagnostics for preview troubleshooting; remove after root cause is fixed.
    const requestOrigin = new URL(request.url).origin
    return json(403, {
      error: 'Origin not allowed',
      diagnostic: {
        originPresent: Boolean(origin),
        previewOriginConfigured: Boolean(env.CONTACT_PREVIEW_ORIGIN),
        previewOriginMatches: Boolean(origin && env.CONTACT_PREVIEW_ORIGIN === origin),
        requestOriginMatches: Boolean(origin && requestOrigin === origin),
      },
    })
  }
  if (!env.CONTACT_PROXY_SECRET || !env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
    console.error('Contact proxy is missing required configuration')
    return json(503, { error: 'Service unavailable' }, origin, allowedOrigins)
  }
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return json(415, { error: 'Content-Type must be application/json' }, origin, allowedOrigins)
  }

  const declaredLength = Number(request.headers.get('content-length') ?? '0')
  if (!Number.isFinite(declaredLength) || declaredLength > 16_384) {
    return json(413, { error: 'Request body too large' }, origin, allowedOrigins)
  }

  const clientAddress = request.headers.get('CF-Connecting-IP')
  if (!clientAddress) return json(403, { error: 'Request could not be verified' }, origin, allowedOrigins)

  if (env.CONTACT_RATE_LIMITER) {
    try {
      const rate = await env.CONTACT_RATE_LIMITER.limit({ key: clientAddress })
      if (!rate.success) return json(429, { error: 'Too many requests. Please try again later.' }, origin, allowedOrigins)
    } catch {
      console.error('Contact edge rate limiter unavailable')
      return json(503, { error: 'Service unavailable' }, origin, allowedOrigins)
    }
  }

  let body: string
  try {
    body = await request.text()
  } catch {
    return json(400, { error: 'Invalid request body' }, origin, allowedOrigins)
  }
  if (new TextEncoder().encode(body).byteLength > 16_384) {
    return json(413, { error: 'Request body too large' }, origin)
  }

  const upstream = env.SUPABASE_URL.replace(/\/$/, '') + '/functions/v1/submit-contact'
  let response: Response
  try {
    response = await fetch(upstream, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: env.SUPABASE_ANON_KEY,
        Origin: origin,
        'X-Stonez-Contact-Proxy': env.CONTACT_PROXY_SECRET,
      },
      body,
      redirect: 'manual',
    })
  } catch {
    return json(502, { error: 'Contact service unavailable' }, origin, allowedOrigins)
  }

  const responseBody = await response.text()
  return new Response(responseBody, {
    status: response.status,
    headers: {
      ...jsonHeaders,
      'Content-Type': response.headers.get('Content-Type')?.startsWith('application/json')
        ? response.headers.get('Content-Type')!
        : 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': origin,
      Vary: 'Origin',
    },
  })
}
