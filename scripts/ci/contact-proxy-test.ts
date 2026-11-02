import { onRequest } from '../../functions/api/contact.ts'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

const secret = 'synthetic-contact-proxy-secret-at-least-32-chars'
let rateLimitCalls = 0
let upstreamCalls = 0
let rateAllowed = true
let receivedProxySecret = ''
const originalFetch = globalThis.fetch

globalThis.fetch = async (_input: RequestInfo | URL, init?: RequestInit) => {
  upstreamCalls += 1
  receivedProxySecret = new Headers(init?.headers).get('X-Stonez-Contact-Proxy') ?? ''
  return Response.json({ success: true }, { status: 200 })
}

const env = {
  CONTACT_PROXY_SECRET: secret,
  SUPABASE_URL: 'https://project.example',
  SUPABASE_ANON_KEY: 'synthetic-publishable-key',
  CONTACT_PREVIEW_ORIGIN: 'https://security-contact-proxy-auth.stonez-digital-platform.pages.dev',
  CONTACT_RATE_LIMITER: {
    async limit({ key }: { key: string }) {
      rateLimitCalls += 1
      assert(key === '198.51.100.10', 'rate limiter must use the edge-provided client address')
      return { success: rateAllowed }
    },
  },
}

const payload = JSON.stringify({
  fullName: 'Synthetic QA',
  email: 'qa@example.com',
  projectType: 'Other',
  description: 'Synthetic proxy test payload only.',
  turnstileToken: 'synthetic-token',
})

const request = (headers: Record<string, string> = {}) => new Request('https://stonez-digital-platform.pages.dev/api/contact', {
  method: 'POST',
  headers: {
    Origin: 'https://stonez-digital-platform.pages.dev',
    'Content-Type': 'application/json',
    'CF-Connecting-IP': '198.51.100.10',
    ...headers,
  },
  body: payload,
})

try {
  for (const productionOrigin of [
    'https://stonezdigital.com.ng',
    'https://www.stonezdigital.com.ng',
  ]) {
    const preflight = await onRequest({
      request: new Request('https://stonez-digital-platform.pages.dev/api/contact', {
        method: 'OPTIONS',
        headers: {
          Origin: productionOrigin,
          'Access-Control-Request-Method': 'POST',
          'Access-Control-Request-Headers': 'content-type',
        },
      }),
      env,
    } as Parameters<typeof onRequest>[0])
    assert(preflight.status === 204, `production origin ${productionOrigin} should pass preflight`)
    assert(preflight.headers.get('Access-Control-Allow-Origin') === productionOrigin, 'preflight must reflect the exact approved production origin')
  }

  const deniedOrigin = await onRequest({
    request: request({ Origin: 'https://attacker.example' }),
    env,
  } as Parameters<typeof onRequest>[0])
  assert(deniedOrigin.status === 403, 'unapproved origins must be rejected')
  assert(rateLimitCalls === 0 && upstreamCalls === 0, 'origin rejection must precede rate limiting and forwarding')

  rateAllowed = false
  const limited = await onRequest({ request: request(), env } as Parameters<typeof onRequest>[0])
  assert(limited.status === 429, 'edge rate limit must return HTTP 429')
  assert(upstreamCalls === 0, 'rate-limited requests must not reach Supabase')

  rateAllowed = true
  const forwarded = await onRequest({ request: request(), env } as Parameters<typeof onRequest>[0])
  assert(forwarded.status === 200, 'accepted synthetic request should preserve upstream status')
  assert(upstreamCalls === 1, 'accepted request should be forwarded exactly once')
  assert(receivedProxySecret === secret, 'proxy credential must be forwarded server-side')
  assert(rateLimitCalls === 2, 'rate limiter should run once for each allowed-origin POST')

  const previewOriginRequest = new Request('https://stonez-digital-platform.pages.dev/api/contact', {
    method: 'POST',
    headers: {
      Origin: env.CONTACT_PREVIEW_ORIGIN,
      'Content-Type': 'application/json',
      'CF-Connecting-IP': '198.51.100.10',
    },
    body: payload,
  })
  const previewOriginResponse = await onRequest({ request: previewOriginRequest, env } as Parameters<typeof onRequest>[0])
  assert(previewOriginResponse.status === 200, 'configured Pages preview origin should be accepted')
  assert(previewOriginResponse.headers.get('Access-Control-Allow-Origin') === env.CONTACT_PREVIEW_ORIGIN, 'preview origin should receive matching CORS response header')

  // Pages Functions does not expose the Workers Rate Limit binding here. The
  // Supabase function must retain its Turnstile and database rate limits.
  const pagesEnv = { ...env, CONTACT_RATE_LIMITER: undefined }
  const pagesRequest = new Request('https://stonez-digital-platform.pages.dev/api/contact', {
    method: 'POST',
    headers: {
      Origin: 'https://stonez-digital-platform.pages.dev',
      'Content-Type': 'application/json',
      'CF-Connecting-IP': '198.51.100.10',
    },
    body: payload,
  })
  const pagesResponse = await onRequest({ request: pagesRequest, env: pagesEnv } as Parameters<typeof onRequest>[0])
  assert(pagesResponse.status === 200, 'Pages runtime without an edge limiter should still proxy to backend controls')
  assert(upstreamCalls === 3, 'Pages request should forward exactly once to backend controls')

  console.log('PASS: configured Pages preview origin is allowed without widening the production origin allowlist.')
  console.log('PASS: origin rejection and optional edge rate limiting happen before upstream forwarding.')
  console.log('PASS: accepted requests receive the server-only proxy credential.')
  console.log('PASS: Pages Functions route tests do not depend on a separate Worker entry point.')
} finally {
  globalThis.fetch = originalFetch
}
