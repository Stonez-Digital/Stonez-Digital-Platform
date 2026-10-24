import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { supabaseAnonKey, supabaseUrl } from '../config'
import { recordActivity } from '../lib/activity'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

export function useRoute() {
  const [path, setPath] = useState(() => window.location.pathname)

  useEffect(() => {
    let active = true
    void supabase.auth.getSession().then(({ data }) => {
      if (active && data.session) {
        void recordActivity(supabase, data.session.user.id, 'page.view', { path }, data.session.user.email ?? null)
      }
    })
    return () => { active = false }
  }, [path])

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname)
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const navigate = useCallback((nextPath: string) => {
    window.history.pushState({}, '', nextPath)
    setPath(nextPath)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  return { path, navigate }
}
