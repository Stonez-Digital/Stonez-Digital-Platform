import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react'
import { SiteLayout } from '../components/Layout'
import { projects } from '../data'
import { useMetadata } from '../hooks/useMetadata'

type Props = { slug: string; navigate: (path: string) => void }

export default function ProjectPage({ slug, navigate }: Props) {
  const project = projects.find((item) => item.slug === slug)
  useMetadata({
    title: project ? `${project.name} | Stonez Digital` : 'Project Not Found | Stonez Digital',
    description: project?.description ?? 'The requested Stonez Digital project could not be found.',
    path: `/projects/${slug}`,
    robots: project ? 'index, follow' : 'noindex, follow',
  })

  if (!project) return <SiteLayout navigate={navigate}><main className="center-page"><span className="eyebrow">404</span><h1>Project not found</h1><button className="button" onClick={() => navigate('/')}>Return home</button></main></SiteLayout>

  return (
    <SiteLayout navigate={navigate}>
      <main className="project-page">
        <section className="project-hero"><div className="shell"><button className="back-link" onClick={() => navigate('/')}><ArrowLeft/>Back to projects</button><span className="pill">{project.status}</span><h1>{project.name}</h1><h2>{project.tagline}</h2><p>{project.description}</p></div></section>
        {project.image ? <section className="shell project-image"><img src={project.image} alt={`${project.name} platform preview`} /></section> : null}
        <section className="section"><div className="shell project-content"><div><span className="eyebrow">Project Overview</span>{project.overview.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div><aside className="card"><h3>Core capabilities</h3><ul>{project.capabilities.map((capability) => <li key={capability}><CheckCircle2/>{capability}</li>)}</ul></aside></div></section>
        <section className="project-cta"><div className="shell"><h2>Have a challenge that needs a thoughtful digital solution?</h2><button className="button" onClick={() => { navigate('/'); window.setTimeout(() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }), 20) }}>Start a conversation <ArrowRight/></button></div></section>
      </main>
    </SiteLayout>
  )
}
