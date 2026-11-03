import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4'

const allowedOrigins = new Set([
  'https://stonezdigital.com',
  'https://www.stonezdigital.com',
  'https://stonezdigital.com.ng',
  'https://www.stonezdigital.com.ng',
  'https://stonez-digital-platform.pages.dev',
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
  turnstileToken: string
}

function isAllowedOrigin(origin: string | null) {
  if (!origin) return false
  if (allowedOrigins.has(origin)) return true
  return false
}

function corsHeaders(origin: string | null) {
  return isAllowedOrigin(origin)
    ? { 'Access-Control-Allow-Origin': origin ?? '', Vary: 'Origin' }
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
  const turnstileToken = text(input.turnstileToken, 2048)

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
    turnstileToken: turnstileToken || '',
  }
}

async function hash(value: string) {
  const bytes = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}


function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character] ?? character)
}

async function sendContactNotification(payload: ContactPayload) {
  const resendApiKey = Deno.env.get('RESEND_API_KEY')
  const from = Deno.env.get('CONTACT_NOTIFICATION_FROM')
  if (!resendApiKey || !from) {
    console.error('Contact notification is not configured; enquiry was saved without email notification')
    return
  }

  const fields = [
    ['Name', payload.fullName],
    ['Email', payload.email],
    ['Phone', payload.phone],
    ['Organization', payload.organization],
    ['Project type', payload.projectType],
    ['Budget', payload.budget],
    ['Timeline', payload.timeline],
    ['Preferred contact method', payload.contactMethod],
  ] as const
  const textBody = [
    'A new enquiry was submitted through the Stonez Digital website.',
    '',
    ...fields.flatMap(([label, value]) => value ? [`${label}: ${value}`] : []),
    '',
    'Project details:',
    payload.description,
  ].join('\\n')
  const htmlFields = fields
    .filter((field): field is readonly [string, string] => Boolean(field[1]))
    .map(([label, value]) => `<p><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</p>`)
    .join('')
  const html = `<h2>New Stonez Digital website enquiry</h2>${htmlFields}<hr><h3>Project details</h3><p>${escapeHtml(payload.description).replace(/\\n/g, '<br>')}</p>`

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: ['info@stonezdigital.com.ng'],
        reply_to: payload.email,
        subject: `New ${payload.projectType} enquiry from ${payload.fullName}`,
        text: textBody,
        html,
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) {
      console.error('Contact notification provider returned an error', { status: response.status })
    }
  } catch (error) {
    console.error('Contact notification request failed', error instanceof Error ? error.message : 'unknown error')
  }
}

Deno.serve(async (request) => {
  const origin = request.headers.get('origin')

  if (request.method === 'OPTIONS') {
    if (!isAllowedOrigin(origin)) return new Response(null, { status: 403 })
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

  // Only the Cloudflare Pages proxy may reach the contact-processing path.
  // This check must run before payload parsing, Turnstile, rate-limit RPCs, or inserts.
  const expectedProxySecret = Deno.env.get('CONTACT_PROXY_SECRET') ?? ''
  const suppliedProxySecret = request.headers.get('x-stonez-contact-proxy') ?? ''
  let proxySecretMatches = expectedProxySecret.length > 0 && suppliedProxySecret.length === expectedProxySecret.length
  if (proxySecretMatches) {
    let difference = 0
    for (let i = 0; i < expectedProxySecret.length; i += 1) {
      difference |= expectedProxySecret.charCodeAt(i) ^ suppliedProxySecret.charCodeAt(i)
    }
    proxySecretMatches = difference === 0
  }
  if (!proxySecretMatches) {
    return json(401, { error: 'Unauthorized' }, origin)
  }

  if (request.method !== 'POST') return json(405, { error: 'Method not allowed' }, origin)
  if (origin && !isAllowedOrigin(origin)) return json(403, { error: 'Origin not allowed' }, origin)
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
  const turnstileSecret = Deno.env.get('TURNSTILE_SECRET_KEY')
  if (!supabaseUrl || !serviceRoleKey || !rateLimitSalt || rateLimitSalt.length < 32 || !turnstileSecret) {
    console.error('submit-contact is missing required server configuration')
    return json(500, { error: 'Service unavailable' }, origin)
  }
  if (!payload.turnstileToken) return json(400, { error: 'Please complete the bot verification.' }, origin)

  // Turnstile is the required anti-automation control. We intentionally do not
  // require an IP header here: Supabase gateway trust of caller-supplied IP
  // headers has not been established, so those headers are not a security input.
  let verification: { success?: boolean; hostname?: string } | null = null
  try {
    const body = new URLSearchParams({ secret: turnstileSecret, response: payload.turnstileToken })
    const verifyResponse = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    })
    if (verifyResponse.ok) verification = await verifyResponse.json()
  } catch {
    // Fail closed if the verification service cannot be reached.
  }
  const hostname = verification?.hostname ?? ''
  const allowedHostname = new Set(['stonezdigital.com', 'www.stonezdigital.com', 'stonezdigital.com.ng', 'www.stonezdigital.com.ng', 'stonez-digital-platform.pages.dev']).has(hostname)
  if (!verification?.success || !allowedHostname) {
    return json(403, { error: 'Bot verification failed. Please try again.' }, origin)
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  // Rate-limit by a salted hash of the normalized email. Turnstile is required
  // to prevent this per-email limit from being the only anti-abuse barrier.
  const keyHash = await hash(`${rateLimitSalt}:email:${payload.email}`)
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

  // The database remains the source of truth. Email is best-effort so a provider
  // outage cannot turn a saved enquiry into a failed form submission.
  await sendContactNotification(payload)

  return new Response(successBody, { status: 200, headers: { ...jsonHeaders, ...corsHeaders(origin) } })
})
