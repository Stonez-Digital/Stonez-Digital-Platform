import { lazy, Suspense } from 'react'
import { HomePage } from './pages/HomePage'
import { LegalPage } from './pages/LegalPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { RoutePage } from './pages/RoutePage'
import { useRoute } from './hooks/useRoute'

const ProjectPage = lazy(() => import('./pages/ProjectPage'))
const AdminPage = lazy(() => import('./pages/AdminPage'))
const PasswordRecoveryPage = lazy(() => import('./pages/PasswordRecoveryPage'))

const publicPages = ['/about', '/services', '/solutions', '/projects', '/contact', '/security', '/how-we-work'] as const

export function App() {
  const { path, navigate } = useRoute()

  if (path === '/') return <HomePage navigate={navigate} />
  if (path === '/privacy' || path === '/terms') return <LegalPage kind={path.slice(1) as 'privacy' | 'terms'} navigate={navigate} />
  if (path === '/admin') return <Suspense fallback={<PageLoader />}><AdminPage navigate={navigate} /></Suspense>
  if (path === '/reset-password') return <Suspense fallback={<PageLoader />}><PasswordRecoveryPage navigate={navigate} /></Suspense>
  if (publicPages.includes(path as typeof publicPages[number])) return <RoutePage page={path.slice(1) as Parameters<typeof RoutePage>[0]['page']} navigate={navigate} />
  if (path.startsWith('/projects/')) return <Suspense fallback={<PageLoader />}><ProjectPage slug={path.replace('/projects/', '')} navigate={navigate} /></Suspense>
  return <NotFoundPage navigate={navigate} />
}

function PageLoader() {
  return <main className="page-loader" aria-label="Loading"><span className="spinner" /></main>
}
