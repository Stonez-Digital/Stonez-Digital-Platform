import { useMetadata } from '../hooks/useMetadata'

export function NotFoundPage({ navigate }: { navigate: (path: string) => void }) {
  useMetadata({ title: 'Page Not Found — Stonez Digital', description: 'The requested page does not exist.', path: window.location.pathname, robots: 'noindex, follow' })
  return <main className="center-page premium-empty-state"><span className="eyebrow">404</span><h1>Page not found</h1><p>The page you are looking for does not exist.</p><button className="button" onClick={() => navigate('/')}>Return home</button></main>
}
