import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink, Github } from 'lucide-react'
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
        <section className="project-hero premium-project-hero"><div className="shell project-hero-inner"><button className="back-link project-back-link" onClick={() => navigate('/')}><ArrowLeft/>Back to portfolio</button><span className={`status status-${project.status.toLowerCase().replace(/[^a-z]+/g, '-')}`}>{project.status}</span><span className="eyebrow project-kicker">Selected work / Case study</span><h1>{project.name}</h1><h2>{project.tagline}</h2><p>{project.description}</p><p className="project-status-note">{project.statusNote}</p><div className="project-external-links">{project.liveUrl ? <a className="button" href={project.liveUrl} target="_blank" rel="noreferrer">Open live project <ExternalLink/></a> : null}{project.repositoryUrl ? <a className="button secondary" href={project.repositoryUrl} target="_blank" rel="noreferrer">View source <Github/></a> : null}</div></div></section>
        {project.image ? <section className="shell project-image premium-project-image"><img src={project.image} alt={`${project.name} platform preview`} /></section> : null}
        <section className="section project-detail-section"><div className="shell project-content premium-project-content"><div><span className="eyebrow">Project overview</span>{project.overview.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}<h2 className="case-study-heading">Current status</h2><p>{project.statusNote}</p>{project.technologies?.length ? <><h2 className="case-study-heading">Technology</h2><div className="technology-list technology-list-large">{project.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div></> : null}</div><aside className="card project-capabilities-card"><span className="eyebrow">What it supports</span><h3>Core capabilities</h3><ul>{project.capabilities.map((capability) => <li key={capability}><CheckCircle2/>{capability}</li>)}</ul><p className="case-study-disclaimer">Capabilities describe the project's scope and direction. Refer to the current live product and repository for implementation details.</p></aside></div></section>
        <section className="project-cta"><div className="shell"><h2>Have a challenge that needs a thoughtful digital solution?</h2><button className="button" onClick={() => { navigate('/'); window.setTimeout(() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }), 20) }}>Start a conversation <ArrowRight/></button></div></section>
      </main>
    </SiteLayout>
  )
}
