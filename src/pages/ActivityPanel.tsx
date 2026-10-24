import { useCallback, useEffect, useState } from 'react'
import { RefreshCw, Search, ShieldAlert } from 'lucide-react'
import { createClient } from '@supabase/supabase-js'
import { supabaseAnonKey, supabaseUrl } from '../config'

const supabase = createClient(supabaseUrl, supabaseAnonKey)
type AuditEvent = {
  id: string
  actor_user_id: string | null
  actor_email: string | null
  event_type: string
  source: string
  target_type: string | null
  target_id: string | null
  details: Record<string, unknown>
  created_at: string
}

const eventLabels: Record<string, string> = {
  'login.success': 'Successful sign-in',
  logout: 'Signed out',
  'password.recovery_requested': 'Password recovery requested',
  'password.updated': 'Password updated',
  'page.view': 'Page visited',
  'contact.submitted': 'Contact enquiry received',
  'contact.status_changed': 'Enquiry status changed',
  'contact.note_changed': 'Internal note changed',
}

export default function ActivityPanel() {
  const [events, setEvents] = useState<AuditEvent[]>([])
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    let request = supabase
      .from('audit_logs')
      .select('id,actor_user_id,actor_email,event_type,source,target_type,target_id,details,created_at')
      .order('created_at', { ascending: false })
      .limit(200)
    if (kind !== 'all') request = request.eq('event_type', kind)
    const { data, error: loadError } = await request
    if (loadError) {
      setError('Activity history could not be loaded. Confirm the audit migration is applied and your account has administrator access.')
    } else {
      const safeQuery = query.trim().toLowerCase()
      const rows = (data ?? []) as AuditEvent[]
      setEvents(safeQuery ? rows.filter((event) =>
        [event.actor_email, event.actor_user_id, event.event_type, event.target_id, JSON.stringify(event.details)]
          .some((value) => String(value ?? '').toLowerCase().includes(safeQuery)),
      ) : rows)
    }
    setLoading(false)
  }, [kind, query])

  useEffect(() => { void load() }, [load])

  return <section className="activity-panel">
    <div className="admin-title">
      <div><span className="eyebrow">Security & audit</span><h1>Activity Monitoring</h1><p>Recent authentication events and important site changes.</p></div>
      <button className="icon-button" onClick={() => void load()} aria-label="Refresh activity"><RefreshCw /></button>
    </div>
    <div className="admin-filters">
      <label><Search /><input placeholder="Search email, user ID, event, or record" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      <select value={kind} onChange={(event) => setKind(event.target.value)} aria-label="Filter activity type">
        <option value="all">All activity</option>
        <option value="login.success">Successful sign-ins</option>
        <option value="logout">Sign-outs</option>
        <option value="password.recovery_requested">Password recovery</option>
        <option value="password.updated">Password updates</option>
        <option value="contact.submitted">New enquiries</option>
        <option value="contact.status_changed">Enquiry status changes</option>
        <option value="contact.note_changed">Internal note changes</option>
      </select>
    </div>
    <p className="activity-notice"><ShieldAlert size={16} /> Activity records are read-only here. Login events are recorded by the signed-in client; contact changes are recorded by database triggers.</p>
    {error ? <p className="form-message error" role="alert">{error}</p> : null}
    {loading ? <div className="card empty">Loading activity…</div> : events.length === 0 ? <div className="card empty">No matching activity records.</div> : <div className="activity-list">
      {events.map((event) => <article className="card activity-item" key={event.id}>
        <div className="activity-item-top"><strong>{eventLabels[event.event_type] ?? event.event_type}</strong><time dateTime={event.created_at}>{new Date(event.created_at).toLocaleString()}</time></div>
        <p>{event.actor_email ? <><span>{event.actor_email}</span>{event.actor_user_id ? <> · User ID: <code>{event.actor_user_id}</code></> : null}</> : event.actor_user_id ? <>User ID: <code>{event.actor_user_id}</code></> : 'System / public visitor'}</p>
        {event.target_id ? <small>Record: {event.target_type ?? 'item'} · {event.target_id}</small> : null}
        {Object.keys(event.details ?? {}).length > 0 ? <small className="activity-details">{Object.entries(event.details).map(([key, value]) => `${key}: ${String(value)}`).join(' · ')}</small> : null}
        <span className={`activity-source ${event.source}`}>{event.source === 'database' ? 'Database verified' : 'Client reported'}</span>
      </article>)}
    </div>}
    <p className="activity-footnote">Showing up to 200 latest records. Failed login attempts are not included in this feed because they require a trusted authentication-log source.</p>
  </section>
}
