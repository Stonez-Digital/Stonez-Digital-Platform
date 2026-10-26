import { onRequest } from '../functions/api/contact.ts'

interface RateLimitBinding {
  limit(options: { key: string }): Promise<{ success: boolean }>
}

interface WorkerEnv {
  ASSETS: { fetch(request: Request): Promise<Response> }
  CONTACT_PROXY_SECRET: string
  CONTACT_RATE_LIMITER: RateLimitBinding
  SUPABASE_URL: string
  SUPABASE_ANON_KEY: string
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const { pathname } = new URL(request.url)

    if (pathname === '/api/contact') {
      return onRequest({ request, env })
    }

    if (pathname.startsWith('/api/')) {
      return new Response('Not found', {
        status: 404,
        headers: { 'Cache-Control': 'no-store' },
      })
    }

    return env.ASSETS.fetch(request)
  },
}
