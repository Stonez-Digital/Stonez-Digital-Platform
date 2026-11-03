import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Bot, BrainCircuit, Cloud, Code2, Database, ExternalLink, Gauge, Github, Layers3, LockKeyhole, Search, ShieldCheck, Sparkles, Workflow } from 'lucide-react'
import { ContactForm } from '../components/ContactForm'
import { SectionHeading, SiteLayout } from '../components/Layout'
import { process, projects, services } from '../data'
import { useMetadata } from '../hooks/useMetadata'

type Props = { navigate: (path: string) => void }
const serviceIcons = [Code2, BrainCircuit, ShieldCheck, Layers3, Workflow, Cloud]
const projectFilters = [
  { label: 'All projects', value: 'all' },
  { label: 'Live', value: 'Live' },
  { label: 'In development', value: 'In Development' },
  { label: 'Testing & validation', value: 'Testing & Validation' },
  { label: 'Research & development', value: 'Research & Development' },
] as const

function ScrollBackdrop() {
  const backdropRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const backdrop = backdropRef.current
    if (!backdrop) return

    let frame = 0
    const update = () => {
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(() => {
        backdrop.classList.toggle('is-active', window.scrollY > 72)
      })
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      window.cancelAnimationFrame(frame)
    }
  }, [])

  return <div ref={backdropRef} className="scroll-backdrop" aria-hidden="true"><img src="/stonez-scroll-background.webp" alt="" /></div>
}

export function HomePage({ navigate }: Props) {
  const [activeFilter, setActiveFilter] = useState<string>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const visibleProjects = useMemo(() => projects.filter((project) => {
    const matchesStatus = activeFilter === 'all' || project.status === activeFilter
    const query = searchTerm.trim().toLowerCase()
    const matchesSearch = !query || [project.name, project.tagline, project.description, ...project.capabilities, ...(project.technologies ?? [])].some((value) => value.toLowerCase().includes(query))
    return matchesStatus && matchesSearch
  }), [activeFilter, searchTerm])

  useMetadata({ title: 'Stonez Digital — Software Engineering, AI & Digital Products', description: 'Explore Stonez Digital software projects, live products, work in development, and cybersecurity research. Practical engineering, clearly documented.' })
  return (
    <SiteLayout navigate={navigate}>
      <ScrollBackdrop />
      <main id="main-content">
        <section id="home" className="hero hero-showcase hero-premium"><div className="hero-grid" /><div className="hero-glow" aria-hidden="true" /><div className="shell hero-inner hero-premium-inner">
          <div className="hero-copy hero-premium-copy">
            <span className="eyebrow"><Sparkles />Software Engineering & Digital Products</span>
            <h1 aria-label="We engineer digital products for real-world impact">We engineer<br /><em>digital products</em><br />for real-world impact.</h1>
            <p>From custom software and intelligent workflows to secure cloud platforms, we turn complex challenges into useful, dependable digital experiences.</p>
            <div className="hero-actions"><a className="button" href="#projects">Explore our work <ArrowRight /></a><a className="button secondary" href="#contact">Start a conversation</a></div>
            <div className="hero-assurance"><span><ShieldCheck /> Security-minded engineering</span><span><Workflow /> Thoughtful delivery</span><span><Cloud /> Cloud-ready systems</span></div>
          </div>
          <div className="hero-visual" aria-label="Stonez Digital engineering disciplines">
            <div className="hero-visual-top"><span className="visual-status"><i /> Built with purpose</span><span className="visual-index">SD / 01</span></div>
            <div className="hero-brand-panel"><div className="hero-brand-mark"><img src="/20fd7038-0ca1-4c24-90a0-5891a68eb0e4.jpeg" alt="Stonez Digital" width="76" height="76" /></div><span className="hero-brand-kicker">Stonez Digital</span><strong>Ideas into<br /><em>working systems.</em></strong><p>Engineering for people, operations, and progress.</p></div>
            <div className="hero-discipline-grid">
              <div><Code2 /><span>Software</span></div><div><BrainCircuit /><span>Intelligence</span></div><div><ShieldCheck /><span>Security</span></div><div><Cloud /><span>Cloud</span></div>
            </div>
            <div className="hero-visual-foot"><span>Discover. Design. Build. Improve.</span><span>01 — 04</span></div>
          </div>
        </div></section>

        <section id="about" className="section"><div className="shell"><SectionHeading eyebrow="About Stonez Digital" title="Technology Built Around Real Problems" description="We turn operational challenges and product ideas into thoughtfully engineered digital solutions."/><div className="intro-copy"><p>Stonez Digital is a software development and digital product company working across web applications, AI-assisted systems, cybersecurity-conscious engineering, automation, and cloud-based platforms.</p><p>Our portfolio reflects both delivered products and ongoing engineering work. We make the distinction clear so visitors can understand what is available today and what is still being developed or validated.</p></div><div className="feature-grid">{[['Security First', ShieldCheck],['Practical Innovation', Sparkles],['Maintainable Systems', Gauge],['Continuous Improvement', Workflow]].map(([title, Icon]) => <article className="card feature" key={title as string}><Icon className="feature-icon"/><h3>{title as string}</h3><p>Thoughtful engineering designed for real users, responsible growth, and long-term value.</p></article>)}</div></div></section>

        <section id="services" className="section section-alt"><div className="shell"><SectionHeading eyebrow="What We Do" title="Engineering Services With a Clear Purpose" description="From the first problem definition to deployment and improvement, each service is grounded in practical scope, responsible engineering, and outcomes you can evaluate."/><div className="service-grid">{services.map((service, index) => { const Icon = serviceIcons[index]; return <article className="card service" key={service.title}><div className="service-heading"><Icon className="feature-icon"/><span className="service-number">{String(index + 1).padStart(2, '0')}</span></div><h3>{service.title}</h3><p>{service.description}</p><div className="service-scope"><strong>Typical scope</strong><ul>{service.scope.map((item) => <li key={item}>{item}</li>)}</ul></div><p className="service-outcome"><strong>Designed to deliver:</strong> {service.outcome}</p><a className="service-link" href="#contact" aria-label={`Discuss ${service.title} with Stonez Digital`}>Discuss this service <ArrowRight /></a></article> })}</div></div></section>

        <section id="solutions" className="section"><div className="shell split"><div><span className="eyebrow">Our approach</span><h2>Connected Systems, Not Isolated Features</h2><p>We bring user experience, secure architecture, automation, data, and practical AI together to build platforms that can evolve with real needs.</p></div><div className="solution-list">{[['Digital Platforms', Layers3],['Intelligent Operations', Bot],['Secure Infrastructure', LockKeyhole],['Data & Integration', Database]].map(([title, Icon]) => <div className="card solution" key={title as string}><Icon/><span><strong>{title as string}</strong><small>Designed as part of a reliable end-to-end system.</small></span></div>)}</div></div></section>

        <section id="projects" className="section section-alt"><div className="shell"><SectionHeading eyebrow="Portfolio" title="Real Projects. Clear Progress." description="Explore live platforms, products under validation, active development, and research initiatives."/>
          <div className="portfolio-controls"><label className="portfolio-search"><Search aria-hidden="true"/><input type="search" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search projects, capabilities, or technology" aria-label="Search portfolio projects"/></label><div className="portfolio-filters" role="group" aria-label="Filter projects by status">{projectFilters.map((filter) => <button type="button" key={filter.value} className={activeFilter === filter.value ? 'filter-chip active' : 'filter-chip'} aria-pressed={activeFilter === filter.value} onClick={() => setActiveFilter(filter.value)}>{filter.label}</button>)}</div></div>
          <p className="portfolio-count" aria-live="polite">Showing {visibleProjects.length} of {projects.length} projects</p>
          {visibleProjects.length ? <div className="project-grid">{visibleProjects.map((project) => <article className="card project-card" key={project.slug}>{project.image ? <img src={project.image} alt={`${project.name} project preview`} loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none' }}/> : <div className="project-placeholder"><ShieldCheck/></div>}<div><span className={`status status-${project.status.toLowerCase().replace(/[^a-z]+/g, '-')}`}>{project.status}</span><h3>{project.name}</h3><h4>{project.tagline}</h4><p>{project.description}</p><p className="project-status-note">{project.statusNote}</p>{project.technologies?.length ? <div className="technology-list" aria-label="Technologies">{project.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div> : null}<div className="project-card-actions"><button type="button" onClick={() => navigate(`/projects/${project.slug}`)}>Case study <ArrowRight /></button>{project.liveUrl ? <a href={project.liveUrl} target="_blank" rel="noreferrer" aria-label={`Open ${project.name} live website`}>Live site <ExternalLink/></a> : null}{project.repositoryUrl ? <a href={project.repositoryUrl} target="_blank" rel="noreferrer" aria-label={`Open ${project.name} source repository`}>Source <Github/></a> : null}</div></div></article>)}</div> : <div className="portfolio-empty card"><Search/><h3>No matching projects</h3><p>Try another search or choose a different status.</p><button type="button" className="button secondary" onClick={() => { setSearchTerm(''); setActiveFilter('all') }}>Clear filters</button></div>}
        </div></section>

        <section id="security" className="section security"><div className="shell split"><div><span className="eyebrow"><ShieldCheck/>Security Mindset</span><h2>Security Is a Design Requirement</h2><p>We consider identity, data protection, access control, validation, monitoring, resilience, and privacy throughout the product lifecycle.</p><a className="button secondary" href="#contact">Discuss a secure solution</a></div><div className="security-panel card"><LockKeyhole/><h3>Built with responsible controls</h3><ul><li>Least-privilege access</li><li>Secure data handling</li><li>Input validation and abuse prevention</li><li>Auditable administrative workflows</li><li>Continuous security improvement</li></ul></div></div></section>

        <section id="process" className="section section-alt"><div className="shell"><SectionHeading eyebrow="How We Work" title="Clear Steps From Challenge to Delivery"/><div className="process-grid">{process.map(([number, title, description]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{description}</p></article>)}</div></div></section>

        <section id="contact" className="section"><div className="shell"><SectionHeading eyebrow="Start a Conversation" title="Let's Build Something Valuable" description="Tell us what you need to improve, create, protect, or automate."/><ContactForm/></div></section>
      </main>
    </SiteLayout>
  )
}
