// CI-only entrypoint: intercept Cloudflare Siteverify with a deterministic mock.
// All Supabase REST requests continue to the local in-memory mock server.
const originalFetch = globalThis.fetch.bind(globalThis)
globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
  if (url === 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
    console.log('SYNTHETIC_TURNSTILE_VERIFY_CALLED')
    const body = init?.body instanceof URLSearchParams ? init.body : new URLSearchParams(typeof init?.body === 'string' ? init.body : '')
    const token = body.get('response')
    const valid = body.get('secret') === 'local-runtime-turnstile-secret' &&
      (token === 'synthetic-valid-turnstile-token' || token === 'synthetic-preview-host-token' || token === 'synthetic-production-host-token')
    return new Response(JSON.stringify({
      success: valid,
      hostname: token === 'synthetic-preview-host-token' ? '22b12d06.stonez-digital-platform.pages.dev' :
        token === 'synthetic-production-host-token' ? 'stonezdigital.com.ng' :
        valid ? 'stonez-digital-platform.pages.dev' : '',
    }), { status: 200, headers: { 'content-type': 'application/json' } })
  }
  return originalFetch(input, init)
}

await import('../../supabase/functions/submit-contact/index.ts')
