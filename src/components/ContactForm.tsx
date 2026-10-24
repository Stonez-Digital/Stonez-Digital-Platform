import { useEffect, useRef, useState, type FormEvent } from 'react'
import { CheckCircle2, Mail, MapPin, MessageCircle, Send } from 'lucide-react'
import { site, supabaseAnonKey, supabaseUrl, turnstileSiteKey, whatsappUrl } from '../config'

type TurnstileApi = { render: (container: HTMLElement, options: { sitekey: string; callback: (token: string) => void; 'expired-callback': () => void; 'error-callback': () => void }) => string; remove: (widgetId: string) => void; reset: (widgetId: string) => void }

declare global { interface Window { turnstile?: TurnstileApi } }

type FormData = {
  fullName: string; email: string; phone: string; organization: string; projectType: string
  budget: string; timeline: string; contactMethod: string; description: string; website: string
}

const initialForm: FormData = { fullName: '', email: '', phone: '', organization: '', projectType: '', budget: '', timeline: '', contactMethod: 'Email', description: '', website: '' }
const projectTypes = ['Custom Software', 'Artificial Intelligence', 'Cybersecurity', 'Web Application', 'Business Automation', 'Cloud & Data Systems', 'Other']

export function ContactForm() {
  const [form, setForm] = useState(initialForm)
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const [turnstileToken, setTurnstileToken] = useState('')
  const turnstileContainer = useRef<HTMLDivElement>(null)
  const turnstileWidgetId = useRef<string | null>(null)

  useEffect(() => {
    if (!turnstileSiteKey || !turnstileContainer.current) return
    let widgetId: string | undefined
    const renderWidget = () => {
      if (!turnstileContainer.current || !window.turnstile || widgetId) return
      widgetId = window.turnstile.render(turnstileContainer.current, {
        sitekey: turnstileSiteKey,
        callback: (token) => setTurnstileToken(token),
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      })
      turnstileWidgetId.current = widgetId
    }
    if (window.turnstile) renderWidget()
    else {
      let script = document.querySelector<HTMLScriptElement>('script[data-turnstile-script]')
      if (!script) {
        script = document.createElement('script')
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
        script.async = true
        script.defer = true
        script.dataset.turnstileScript = 'true'
        document.head.appendChild(script)
      }
      script.addEventListener('load', renderWidget)
      return () => { script?.removeEventListener('load', renderWidget); if (widgetId) window.turnstile?.remove(widgetId) }
    }
    return () => { if (widgetId) window.turnstile?.remove(widgetId) }
  }, [turnstileSiteKey])

  function update<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!form.fullName.trim() || !/^\S+@\S+\.\S+$/.test(form.email) || !form.projectType || form.description.trim().length < 20) {
      setStatus('error')
      setMessage('Please complete every required field and provide at least 20 characters about your project.')
      return
    }
    setStatus('submitting')
    try {
      const response = await fetch(`${supabaseUrl}/functions/v1/submit-contact`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', apikey: supabaseAnonKey }, body: JSON.stringify({ ...form, turnstileToken }),
      })
      const result = await response.json().catch(() => null) as { success?: boolean } | null
      if (!response.ok || result?.success !== true) throw new Error(`Request failed with ${response.status}`)
      setStatus('success')
      setForm(initialForm)
    } catch (error) {
      console.error('Contact submission failed', error)
      setStatus('error')
      setMessage('We could not send your request. Please try again or contact us directly.')
    } finally {
      // Turnstile tokens are single-use; reset the widget after every attempted request.
      setTurnstileToken('')
      if (turnstileWidgetId.current && window.turnstile) {
        window.turnstile.reset(turnstileWidgetId.current)
      }
    }
  }

  return (
    <div className="contact-grid">
      <aside className="contact-aside card">
        <MessageCircle className="feature-icon" />
        <h3>Have an idea or problem technology can solve?</h3>
        <p>Tell us what you are trying to achieve. A clear starting point is enough—we will help shape the next step.</p>
        <div className="contact-lines"><a href={`mailto:${site.email}`}><Mail />{site.email}</a><a href={whatsappUrl()} target="_blank" rel="noreferrer"><MessageCircle />{site.whatsappDisplay}</a><span><MapPin />Nigeria · Serving clients globally</span></div>
        <a className="button button-green" href={whatsappUrl()} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
      </aside>
      <form className="contact-form card" onSubmit={submit} noValidate>
        <div className="form-grid">
          <Field label="Full Name *"><input required value={form.fullName} onChange={(event) => update('fullName', event.target.value)} autoComplete="name" maxLength={100} /></Field>
          <Field label="Email *"><input required type="email" value={form.email} onChange={(event) => update('email', event.target.value)} autoComplete="email" maxLength={160} /></Field>
          <Field label="Phone Number"><input type="tel" value={form.phone} onChange={(event) => update('phone', event.target.value)} autoComplete="tel" maxLength={40} /></Field>
          <Field label="Organization"><input value={form.organization} onChange={(event) => update('organization', event.target.value)} autoComplete="organization" maxLength={120} /></Field>
          <Field label="Project Type *"><select required value={form.projectType} onChange={(event) => update('projectType', event.target.value)}><option value="">Select a service</option>{projectTypes.map((type) => <option key={type}>{type}</option>)}</select></Field>
          <Field label="Estimated Budget"><input value={form.budget} onChange={(event) => update('budget', event.target.value)} maxLength={80} /></Field>
          <Field label="Project Timeline"><select value={form.timeline} onChange={(event) => update('timeline', event.target.value)}><option value="">Select a timeline</option><option>As soon as possible</option><option>1–3 months</option><option>3–6 months</option><option>6+ months</option></select></Field>
          <Field label="Preferred Contact"><select value={form.contactMethod} onChange={(event) => update('contactMethod', event.target.value)}><option>Email</option><option>Phone</option><option>WhatsApp</option></select></Field>
          <Field label="Project Description *" wide><textarea required value={form.description} onChange={(event) => update('description', event.target.value)} minLength={20} maxLength={2000} rows={5} /></Field>
          <label className="honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={(event) => update('website', event.target.value)} /></label>
          <div className="wide turnstile-container" ref={turnstileContainer} aria-label="Bot verification" />
        </div>
        {!turnstileSiteKey ? <p className="form-message error" role="status">Contact form verification is not configured. Use the email or WhatsApp options while setup is completed.</p> : null}
        {status === 'error' ? <p className="form-message error" role="alert">{message}</p> : null}
        {status === 'success' ? <p className="form-message success" role="status"><CheckCircle2 />Thank you. Your project request has been received.</p> : null}
        <button className="button" disabled={status === 'submitting' || !turnstileSiteKey || !turnstileToken}>{status === 'submitting' ? 'Sending…' : 'Send Project Request'}<Send /></button>
      </form>
    </div>
  )
}

function Field({ label, wide = false, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
  return <label className={wide ? 'wide' : ''}><span>{label}</span>{children}</label>
}
