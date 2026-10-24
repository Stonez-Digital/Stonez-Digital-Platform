import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4'
import { getTrustedClientAddress } from '../_shared/client-address.ts'

const allowedOrigins = new Set([
  'https://stonezdigital.com',
  'https://www.stonezdigital.com',
  'https://stonez-digital-platform.vercel.app',
  'https://stonez-digital-platform.pages.dev',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
])
const projectTypes = new Set([
  'Custom Software',
  'Artificial Intelligence',
  'Cybersecurity',
  'Web Application',
  'Business Automation',
  'Cloud & Data Systems',
  'Other',
])
const timelines = new Set(['', 'As soon as possible', '1–3 months', '3–6 months', '6+ months'])
const contactMethods = new Set(['', 'Email', 'Phone', 'WhatsApp'])

const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
}
const successBody = JSON.stringify({ success: true })

type ContactPayload = {
  fullName: string
  email: string
  phone: string | null
  organization: string | null
  projectType: string
  budget: string | null
  timeline: string | null
  contactMethod: string | null
  description: string
  website: string
}

function corsHeaders(origin: string | null) {
  return origin && allowedOrigins.has(origin)
    ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' }
    : {}
}

function json(status: number, body: Record<string, unknown>, origin: string | null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...jsonHeaders, ...corsHeaders(origin) },
  })
}

function text(value: unknown, maximum: number, required = false) {
  if (typeof value !== 'string') return required ? null : ''
  const normalized = value.trim().replace(/\r\n?/g, '\n')
  if ((required && !normalized) || normalized.length > maximum) return null
  return normalized
}

function parsePayload(value: unknown): ContactPayload | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const input = value as Record<string, unknown>
  const fullName = text(input.fullName, 100, true)
  const email = text(input.email, 160, true)?.toLowerCase() ?? null
  const phone = text(input.phone, 40)
  const organization = text(input.organization, 120)
  const projectType = text(input.projectType, 80, true)
  const budget = text(input.budget, 80)
  const timeline = text(input.timeline, 80)
  const contactMethod = text(input.contactMethod, 40)
  const description = text(input.description, 2000, true)
  const website = text(input.website, 200)

  if (!fullName || !email || !projectType || !description) return null
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || description.length < 20) return null
  if (!projectTypes.has(projectType) || !timelines.has(timeline ?? '') || !contactMethods.has(contactMethod ?? '')) return null

  return {
    fullName,
    email,
    phone: phone || null,
    organization: organization || null,
    projectType,
    budget: budget || null,
    timeline: timeline || null,
    contactMethod: contactMethod || null,
    description,
    website: website || '',
  }
}

async function hash(value: string) {
  const bytes = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

Deno.serve(async (request) => {
  const origin = request.headers.get('origin')

  if (request.method === 'OPTIONS') {
    if (!origin || !allowedOrigins.has(origin)) return new Response(null, { status: 403 })
    return new Response(null, {
      status: 204,
      headers: {
        ...corsHeaders(origin),
        'Access-Control-Allow-Headers': 'apikey, content-type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Max-Age': '86400',
      },
    })
  }

  if (request.method !== 'POST') return json(405, { error: 'Method not allowed' }, origin)
  if (origin && !allowedOrigins.has(origin)) return json(403, { error: 'Origin not allowed' }, origin)
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return json(415, { error: 'Content-Type must be application/json' }, origin)
  }
  const contentLength = Number(request.headers.get('content-length') ?? '0')
  if (!Number.isFinite(contentLength) || contentLength > 16_384) {
    return json(413, { error: 'Request body too large' }, origin)
  }

  let payload: ContactPayload | null = null
  try {
    payload = parsePayload(await request.json())
  } catch {
    return json(400, { error: 'Invalid JSON body' }, origin)
  }
  if (!payload) return json(400, { error: 'Invalid contact request' }, origin)

  // Honeypot submissions intentionally receive the normal success response.
  if (payload.website) return new Response(successBody, { status: 200, headers: { ...jsonHeaders, ...corsHeaders(origin) } })

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  const rateLimitSalt = Deno.env.get('RATE_LIMIT_SALT')
  if (!supabaseUrl || !serviceRoleKey || !rateLimitSalt || rateLimitSalt.length < 32) {
    console.error('submit-contact is missing required server configuration')
    return json(500, { error: 'Service unavailable' }, origin)
  }

  // Supabase/Cloudflare must supply this edge-populated header. Do not fall back
  // to x-real-ip or x-forwarded-for because callers may spoof those values.
  const clientAddress = getTrustedClientAddress(request.headers)
  if (!clientAddress) return json(400, { error: 'Unable to identify request' }, origin)

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const keyHash = await hash(`${rateLimitSalt}:${clientAddress}`)
  const { data: allowed, error: rateLimitError } = await supabase.rpc('check_contact_rate_limit', {
    p_key_hash: keyHash,
    p_window_seconds: 3600,
    p_max_requests: 5,
  })

  if (rateLimitError) {
    console.error('submit-contact rate-limit check failed', { code: rateLimitError.code })
    return json(500, { error: 'Service unavailable' }, origin)
  }
  if (!allowed) return json(429, { error: 'Too many requests. Please try again later.' }, origin)

  const { error: insertError } = await supabase.from('contact_submissions').insert({
    full_name: payload.fullName,
    email: payload.email,
    phone: payload.phone,
    organization: payload.organization,
    project_type: payload.projectType,
    budget: payload.budget,
    timeline: payload.timeline,
    contact_method: payload.contactMethod,
    description: payload.description,
  })

  if (insertError) {
    console.error('submit-contact insert failed', { code: insertError.code })
    return json(500, { error: 'Service unavailable' }, origin)
  }

  return new Response(successBody, { status: 200, headers: { ...jsonHeaders, ...corsHeaders(origin) } })
})
