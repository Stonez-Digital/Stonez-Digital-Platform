import { createClient, type Session } from '@supabase/supabase-js'
import { ArrowLeft, LogOut, RefreshCw, Search, ShieldCheck } from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { supabaseAnonKey, supabaseUrl } from '../config'
import { useMetadata } from '../hooks/useMetadata'

const supabase = createClient(supabaseUrl, supabaseAnonKey)
type AdminRole = 'viewer' | 'admin' | 'super_admin'
type Submission = { id: string; full_name: string; email: string; phone?: string; organization?: string; project_type?: string; budget?: string; timeline?: string; contact_method?: string; description: string; status: string; internal_notes?: string; created_at: string }
const adminRoles = new Set<AdminRole>(['viewer', 'admin', 'super_admin'])
const submissionColumns = 'id,full_name,email,phone,organization,project_type,budget,timeline,contact_method,description,status,internal_notes,created_at'

export default function AdminPage({ navigate }: { navigate: (path: string) => void }) {
  useMetadata({ title: 'Admin — Stonez Digital', description: 'Stonez Digital enquiry administration.', path: '/admin', robots: 'noindex, nofollow' })
  const [session, setSession] = useState<Session | null>(null)
  const [role, setRole] = useState<AdminRole | null>(null)
  const [checking, setChecking] = useState(true)
  const [accessError, setAccessError] = useState('')

  useEffect(() => {
    async function verifyAccess(nextSession: Session | null) {
      setSession(nextSession)
      setRole(null)
      setAccessError('')
      if (!nextSession) { setChecking(false); return }
      setChecking(true)
      const { data, error } = await supabase.from('admin_users').select('role').eq('user_id', nextSession.user.id).maybeSingle()
      if (error) setAccessError('We could not verify your administrator access. Please try again.')
      else if (data && adminRoles.has(data.role as AdminRole)) setRole(data.role as AdminRole)
      else setAccessError('This account does not have administrator access.')
      setChecking(false)
    }
    void supabase.auth.getSession().then(({ data }) => verifyAccess(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => { void verifyAccess(nextSession) })
    return () => data.subscription.unsubscribe()
  }, [])

  if (checking) return <main className="page-loader"><span className="spinner" /></main>
  return session && role ? <Dashboard navigate={navigate} role={role} /> : <Login navigate={navigate} accessError={accessError} />
}

function Login({ navigate, accessError }: { navigate: (path: string) => void; accessError: string }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(event: FormEvent) { event.preventDefault(); setBusy(true); setError(''); const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password }); if (authError) setError('Sign in failed. Check your credentials and try again.'); setBusy(false) }
  return <main className="admin-shell"><button className="back-link" onClick={() => navigate('/')}><ArrowLeft/>Back to website</button><form className="admin-login card" onSubmit={submit}><ShieldCheck/><h1>Admin Access</h1><p>Sign in to manage project enquiries.</p><label><span>Email</span><input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email"/></label><label><span>Password</span><input type="password" required value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password"/></label>{accessError ? <p className="form-message error" role="alert">{accessError}</p> : null}{error ? <p className="form-message error" role="alert">{error}</p> : null}<button className="button" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button><button type="button" onClick={() => navigate('/reset-password')}>Forgot password?</button></form></main>
}

function Dashboard({ navigate, role }: { navigate: (path: string) => void; role: AdminRole }) {
  const [items, setItems] = useState<Submission[]>([])
  const [selected, setSelected] = useState<Submission | null>(null)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true); setError('')
    let request = supabase.from('contact_submissions').select(submissionColumns).order('created_at', { ascending: false })
    if (status !== 'all') request = request.eq('status', status)
    const safeQuery = query.trim().replace(/[%_,().]/g, '')
    if (safeQuery) request = request.or(`full_name.ilike.%${safeQuery}%,email.ilike.%${safeQuery}%,organization.ilike.%${safeQuery}%`)
    const { data, error: loadError } = await request
    if (loadError) setError('We could not load enquiries. Please try again.')
    else setItems((data ?? []) as Submission[])
    setLoading(false)
  }, [query, status])

  useEffect(() => { void load() }, [load])

  async function updateItem(id: string, changes: Partial<Pick<Submission, 'status' | 'internal_notes'>>) {
    if (role === 'viewer') { setError('Viewer accounts cannot change enquiries.'); return }
    const { error: updateError } = await supabase.from('contact_submissions').update(changes).eq('id', id)
    if (updateError) setError('The enquiry could not be updated.')
    else { setItems((current) => current.map((item) => item.id === id ? { ...item, ...changes } : item)); setSelected((current) => current?.id === id ? { ...current, ...changes } : current) }
  }

  return <main className="admin-dashboard"><header><button className="brand admin-brand" onClick={() => navigate('/')}><img src="/image.png" alt=""/><span>Stonez <em>Digital</em></span></button><div><span className="pill">{role.replace('_', ' ')}</span><button className="icon-button" onClick={() => void load()} aria-label="Refresh"><RefreshCw/></button><button className="button secondary" onClick={() => void supabase.auth.signOut()}><LogOut/>Sign out</button></div></header><div className="admin-body"><section><div className="admin-title"><div><span className="eyebrow">Secure Workspace</span><h1>Project Enquiries</h1></div><span>{items.length} results</span></div><div className="admin-filters"><label><Search/><input placeholder="Search name, email, organization" value={query} onChange={(event) => setQuery(event.target.value)}/></label><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All statuses</option><option value="new">New</option><option value="contacted">Contacted</option><option value="qualified">Qualified</option><option value="closed">Closed</option></select></div>{error ? <p className="form-message error">{error}</p> : null}{loading ? <div className="card empty"><span className="spinner"/>Loading enquiries…</div> : items.length === 0 ? <div className="card empty">No enquiries found.</div> : <div className="enquiry-list">{items.map((item) => <button className={`card enquiry ${selected?.id === item.id ? 'selected' : ''}`} key={item.id} onClick={() => setSelected(item)}><span className={`status ${item.status}`}>{item.status}</span><h3>{item.full_name}</h3><p>{item.email}{item.organization ? ` · ${item.organization}` : ''}</p><small>{new Date(item.created_at).toLocaleString()}</small></button>)}</div>}</section><aside className="card enquiry-detail">{selected ? <><span className={`status ${selected.status}`}>{selected.status}</span><h2>{selected.full_name}</h2><a href={`mailto:${selected.email}`}>{selected.email}</a><dl><dt>Project type</dt><dd>{selected.project_type || '—'}</dd><dt>Timeline</dt><dd>{selected.timeline || '—'}</dd><dt>Budget</dt><dd>{selected.budget || '—'}</dd><dt>Preferred contact</dt><dd>{selected.contact_method || '—'}</dd></dl><h3>Project description</h3><p>{selected.description}</p><label><span>Status</span><select value={selected.status} disabled={role === 'viewer'} onChange={(event) => void updateItem(selected.id, { status: event.target.value })}><option>new</option><option>contacted</option><option>qualified</option><option>closed</option></select></label><label><span>Internal note</span><textarea value={selected.internal_notes ?? ''} disabled={role === 'viewer'} onChange={(event) => setSelected({ ...selected, internal_notes: event.target.value })} onBlur={() => void updateItem(selected.id, { internal_notes: selected.internal_notes ?? '' })} rows={5}/></label></> : <div className="empty"><Search/>Select an enquiry to see its details.</div>}</aside></div></main>
}
