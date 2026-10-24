// CI-only entrypoint: intercept Cloudflare Siteverify with a deterministic mock.
// All Supabase REST requests continue to the local in-memory mock server.
const originalFetch = globalThis.fetch.bind(globalThis)
globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
  if (url === 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
    const body = init?.body instanceof URLSearchParams ? init.body : new URLSearchParams(typeof init?.body === 'string' ? init.body : '')
    const valid = body.get('secret') === 'local-runtime-turnstile-secret' &&
      body.get('response') === 'synthetic-valid-turnstile-token'
    return new Response(JSON.stringify({
      success: valid,
      hostname: valid ? 'stonez-digital-platform.pages.dev' : '',
    }), { status: 200, headers: { 'content-type': 'application/json' } })
  }
  return originalFetch(input, init)
}

await import('../../supabase/functions/submit-contact/index.ts')
