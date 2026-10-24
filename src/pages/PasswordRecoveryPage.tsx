import { ArrowLeft, CheckCircle2, KeyRound, ShieldCheck } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { createClient } from '@supabase/supabase-js'
import { site, supabaseAnonKey, supabaseUrl } from '../config'
import { useMetadata } from '../hooks/useMetadata'
import { recordActivity } from '../lib/activity'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

export default function PasswordRecoveryPage({ navigate }: { navigate: (path: string) => void }) {
  useMetadata({ title: 'Password Recovery — Stonez Digital', description: 'Securely recover your Stonez Digital administrator password.', path: '/reset-password', robots: 'noindex, nofollow' })
  const [email, setEmail] = useState('stonezdigital217@gmail.com')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [hasRecoverySession, setHasRecoverySession] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => setHasRecoverySession(Boolean(data.session)))
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || session) setHasRecoverySession(Boolean(session))
    })
    return () => data.subscription.unsubscribe()
  }, [])

  async function requestReset(event: FormEvent) {
    event.preventDefault()
    setBusy(true); setError(''); setMessage('')
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${site.domain}/reset-password`,
    })
    if (resetError) setError('We could not send the recovery email. Please try again shortly.')
    else {
      const { data: sessionData } = await supabase.auth.getSession()
      if (sessionData.session) {
        await recordActivity(supabase, sessionData.session.user.id, 'password.recovery_requested', { flow: 'email' }, sessionData.session.user.email ?? null)
      }
      setMessage('If this address has an account, a password recovery link has been sent. Check your inbox and spam folder.')
    }
    setBusy(false)
  }

  async function savePassword(event: FormEvent) {
    event.preventDefault()
    setError(''); setMessage('')
    if (password.length < 12) { setError('Use at least 12 characters for your new password.'); return }
    if (password !== confirmPassword) { setError('The passwords do not match.'); return }
    setBusy(true)
    const { error: updateError } = await supabase.auth.updateUser({ password })
    if (updateError) setError('The password could not be updated. Request a fresh recovery link and try again.')
    else {
      const { data: sessionData } = await supabase.auth.getSession()
      if (sessionData.session) {
        await recordActivity(supabase, sessionData.session.user.id, 'password.updated', { flow: 'recovery' }, sessionData.session.user.email ?? null)
      }
      setMessage('Your password has been updated. You can now continue to the admin dashboard.')
      setPassword(''); setConfirmPassword('')
      window.setTimeout(() => navigate('/admin'), 1200)
    }
    setBusy(false)
  }

  return <main className="admin-shell">
    <button className="back-link" onClick={() => navigate('/admin')}><ArrowLeft/>Back to admin login</button>
    <section className="admin-login card">
      {hasRecoverySession ? <KeyRound /> : <ShieldCheck />}
      <h1>{hasRecoverySession ? 'Set a new password' : 'Recover your password'}</h1>
      <p>{hasRecoverySession ? 'Choose a strong password with at least 12 characters.' : 'Enter your admin email and we will send you a secure password recovery link.'}</p>
      {hasRecoverySession ? <form onSubmit={savePassword}>
        <label><span>New password</span><input type="password" required minLength={12} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        <label><span>Confirm new password</span><input type="password" required minLength={12} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></label>
        <button className="button" disabled={busy}>{busy ? 'Updating password…' : 'Set new password'}</button>
      </form> : <form onSubmit={requestReset}>
        <label><span>Admin email</span><input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <button className="button" disabled={busy}>{busy ? 'Sending recovery email…' : 'Send recovery link'}</button>
      </form>}
      {error ? <p className="form-message error" role="alert">{error}</p> : null}
      {message ? <p className="form-message success" role="status"><CheckCircle2/>{message}</p> : null}
    </section>
  </main>
}
