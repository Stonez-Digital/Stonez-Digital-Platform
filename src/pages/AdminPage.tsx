import { createClient, type Session } from '@supabase/supabase-js'
import { ArrowLeft, LogOut, RefreshCw, Search, ShieldCheck } from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { supabaseAnonKey, supabaseUrl } from '../config'
import { useMetadata } from '../hooks/useMetadata'

const supabase = createClient(supabaseUrl, supabaseAnonKey)
type Submission = { id: string; full_name: string; email: string; phone?: string; organization?: string; project_type?: string; budget?: string; timeline?: string; contact_method?: string; description: string; status: string; internal_note?: string; created_at: string }

export default function AdminPage({ navigate }: { navigate: (path: string) => void }) {
  useMetadata({ title: 'Admin — Stonez Digital', description: 'Stonez Digital enquiry administration.', path: '/admin', robots: 'noindex, nofollow' })
  const [session, setSession] = useState<Session | null>(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => { setSession(data.session); setChecking(false) })
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession))
    return () => data.subscription.unsubscribe()
  }, [])

  if (checking) return <main className="page-loader"><span className="spinner" /></main>
  return session ? <Dashboard navigate={navigate} /> : <Login navigate={navigate} />
}

function Login({ navigate }: { navigate: (path: string) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(event: FormEvent) { event.preventDefault(); setBusy(true); setError(''); const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password }); if (authError) setError('Sign in failed. Check your credentials and try again.'); setBusy(false) }
  return <main className="admin-shell"><button className="back-link" onClick={() => navigate('/')}><ArrowLeft/>Back to website</button><form className="admin-login card" onSubmit={submit}><ShieldCheck/><h1>Admin Access</h1><p>Sign in to manage project enquiries.</p><label><span>Email</span><input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email"/></label><label><span>Password</span><input type="password" required value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password"/></label>{error ? <p className="form-message error" role="alert">{error}</p> : null}<button className="button" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button></form></main>
}

function Dashboard({ navigate }: { navigate: (path: string) => void }) {
  const [items, setItems] = useState<Submission[]>([])
  const [selected, setSelected] = useState<Submission | null>(null)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true); setError('')
    let request = supabase.from('contact_submissions').select('*').order('created_at', { ascending: false })
    if (status !== 'all') request = request.eq('status', status)
    if (query.trim()) request = request.or(`full_name.ilike.%${query.trim()}%,email.ilike.%${query.trim()}%,organization.ilike.%${query.trim()}%`)
    const { data, error: loadError } = await request
    if (loadError) setError('We could not load enquiries. Please try again.')
    else setItems((data ?? []) as Submission[])
    setLoading(false)
  }, [query, status])

  useEffect(() => { void load() }, [load])

  async function updateItem(id: string, changes: Partial<Pick<Submission, 'status' | 'internal_note'>>) {
    const { error: updateError } = await supabase.from('contact_submissions').update(changes).eq('id', id)
    if (updateError) setError('The enquiry could not be updated.')
    else { setItems((current) => current.map((item) => item.id === id ? { ...item, ...changes } : item)); setSelected((current) => current?.id === id ? { ...current, ...changes } : current) }
  }

  return <main className="admin-dashboard"><header><button className="brand admin-brand" onClick={() => navigate('/')}><img src="/image.png" alt=""/><span>Stonez <em>Digital</em></span></button><div><button className="icon-button" onClick={() => void load()} aria-label="Refresh"><RefreshCw/></button><button className="button secondary" onClick={() => void supabase.auth.signOut()}><LogOut/>Sign out</button></div></header><div className="admin-body"><section><div className="admin-title"><div><span className="eyebrow">Secure Workspace</span><h1>Project Enquiries</h1></div><span>{items.length} results</span></div><div className="admin-filters"><label><Search/><input placeholder="Search name, email, organization" value={query} onChange={(event) => setQuery(event.target.value)}/></label><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All statuses</option><option value="new">New</option><option value="contacted">Contacted</option><option value="qualified">Qualified</option><option value="closed">Closed</option></select></div>{error ? <p className="form-message error">{error}</p> : null}{loading ? <div className="card empty"><span className="spinner"/>Loading enquiries…</div> : items.length === 0 ? <div className="card empty">No enquiries found.</div> : <div className="enquiry-list">{items.map((item) => <button className={`card enquiry ${selected?.id === item.id ? 'selected' : ''}`} key={item.id} onClick={() => setSelected(item)}><span className={`status ${item.status}`}>{item.status}</span><h3>{item.full_name}</h3><p>{item.email}{item.organization ? ` · ${item.organization}` : ''}</p><small>{new Date(item.created_at).toLocaleString()}</small></button>)}</div>}</section><aside className="card enquiry-detail">{selected ? <><span className={`status ${selected.status}`}>{selected.status}</span><h2>{selected.full_name}</h2><a href={`mailto:${selected.email}`}>{selected.email}</a><dl><dt>Project type</dt><dd>{selected.project_type || '—'}</dd><dt>Timeline</dt><dd>{selected.timeline || '—'}</dd><dt>Budget</dt><dd>{selected.budget || '—'}</dd><dt>Preferred contact</dt><dd>{selected.contact_method || '—'}</dd></dl><h3>Project description</h3><p>{selected.description}</p><label><span>Status</span><select value={selected.status} onChange={(event) => void updateItem(selected.id, { status: event.target.value })}><option>new</option><option>contacted</option><option>qualified</option><option>closed</option></select></label><label><span>Internal note</span><textarea value={selected.internal_note ?? ''} onChange={(event) => setSelected({ ...selected, internal_note: event.target.value })} onBlur={() => void updateItem(selected.id, { internal_note: selected.internal_note ?? '' })} rows={5}/></label></> : <div className="empty"><Search/>Select an enquiry to see its details.</div>}</aside></div></main>
}
