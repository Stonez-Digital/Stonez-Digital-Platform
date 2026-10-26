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

  console.log('PASS: origin rejection and edge rate limiting happen before upstream forwarding.')
  console.log('PASS: accepted requests receive the server-only proxy credential.')
} finally {
  globalThis.fetch = originalFetch
}
