// CI-only entrypoint: intercept Cloudflare Siteverify with a deterministic mock.
// All Supabase REST requests continue to the local in-memory mock server.
const originalFetch = globalThis.fetch.bind(globalThis)
let resendCalls = 0
globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
  if (url === 'https://api.resend.com/emails') {
    resendCalls += 1
    console.log(`SYNTHETIC_RESEND_CALL_${resendCalls}`)
    const headers = new Headers(init?.headers)
    const body = JSON.parse(typeof init?.body === 'string' ? init.body : '{}')
    if (headers.get('Authorization') !== 'Bearer local-runtime-resend-key') {
      throw new Error('Synthetic Resend request did not use the configured server-side API key')
    }
    if (body.to?.[0] !== 'info@stonezdigital.com.ng' ||
        body.reply_to !== 'qa@example.com' ||
        typeof body.html !== 'string' || (resendCalls === 1 && !body.html.includes('&lt;script&gt;'))) {
      throw new Error('Synthetic Resend request did not contain the expected recipient, reply-to, or escaped HTML')
    }
    if (resendCalls === 4) return new Response(JSON.stringify({ message: 'Synthetic provider failure' }), { status: 503 })
    return new Response(JSON.stringify({ id: `synthetic-email-${resendCalls}` }), { status: 200 })
  }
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
