import { ArrowRight, Bot, Cloud, Code2, Database, Layers3, LockKeyhole, ShieldCheck, Workflow } from 'lucide-react'
import { ContactForm } from '../components/ContactForm'
import { SectionHeading, SiteLayout } from '../components/Layout'
import { process, projects, services } from '../data'
import { useMetadata } from '../hooks/useMetadata'

type PageKey = 'about' | 'services' | 'solutions' | 'projects' | 'contact' | 'security' | 'how-we-work'
type Props = { page: PageKey; navigate: (path: string) => void }

const pageMeta: Record<PageKey, { title: string; description: string; eyebrow: string; heading: string; intro: string }> = {
  about: {
    title: 'About Stonez Digital | Software Engineering Company in Nigeria',
    description: 'Learn about Stonez Digital, a Nigerian software development and digital product company building practical web applications, backend systems, cloud platforms, and intelligent solutions.',
    eyebrow: 'About Stonez Digital',
    heading: 'Technology Built Around Real Problems',
    intro: 'We turn operational challenges and product ideas into thoughtfully engineered digital solutions.',
  },
  services: {
    title: 'Software Development, AI & Cloud Services | Stonez Digital',
    description: 'Explore Stonez Digital services: custom software development, practical AI integration, cybersecurity-conscious engineering, web applications, business automation, and cloud data systems.',
    eyebrow: 'What We Do',
    heading: 'Engineering Services With a Clear Purpose',
    intro: 'From the first problem definition to deployment and improvement, each service is grounded in practical scope, responsible engineering, and outcomes you can evaluate.',
  },
  solutions: {
    title: 'Digital Platforms & Technology Solutions | Stonez Digital',
    description: 'Stonez Digital connects software platforms, intelligent operations, secure infrastructure, and data integrations to solve real business and organizational challenges.',
    eyebrow: 'Our Approach',
    heading: 'Connected Systems, Not Isolated Features',
    intro: 'We bring user experience, secure architecture, automation, data, and practical AI together to build platforms that can evolve with real needs.',
  },
  projects: {
    title: 'Software Portfolio & Case Studies | Stonez Digital',
    description: 'Explore Stonez Digital projects, including live platforms, products in development, testing and validation, and research initiatives—with clear progress and status.',
    eyebrow: 'Portfolio',
    heading: 'Real Projects. Clear Progress.',
    intro: 'Explore live platforms, products under validation, active development, and research initiatives. Each project is labelled by its current status.',
  },
  contact: {
    title: 'Contact Stonez Digital | Start a Software Project',
    description: 'Contact Stonez Digital to discuss custom software, web applications, AI-assisted workflows, cybersecurity, business automation, or cloud and data systems.',
    eyebrow: 'Start a Conversation',
    heading: "Let's Build Something Valuable",
    intro: 'Tell us what you need to improve, create, protect, or automate.',
  },
  security: {
    title: 'Security-Minded Software Engineering | Stonez Digital',
    description: 'Learn how Stonez Digital considers identity, access control, data protection, validation, monitoring, resilience, and privacy throughout software delivery.',
    eyebrow: 'Security Mindset',
    heading: 'Security Is a Design Requirement',
    intro: 'We consider security throughout the product lifecycle—not as a last-minute feature.',
  },
  'how-we-work': {
    title: 'Our Software Development Process | Stonez Digital',
    description: 'Discover the Stonez Digital delivery process: understand the challenge, design the solution, build in focused iterations, then launch and improve.',
    eyebrow: 'How We Work',
    heading: 'Clear Steps From Challenge to Delivery',
    intro: 'A focused process helps keep the problem, scope, risks, and delivery expectations visible from the beginning.',
  },
}

const solutionItems = [
  { title: 'Digital Platforms', description: 'Web applications and role-aware platforms that bring important user journeys and organizational workflows together.', Icon: Layers3 },
  { title: 'Intelligent Operations', description: 'Automation and carefully scoped AI-assisted features that support people, analysis, and repeatable work.', Icon: Bot },
  { title: 'Secure Infrastructure', description: 'Identity, access, application safeguards, and cloud foundations considered as part of the product.', Icon: LockKeyhole },
  { title: 'Data & Integration', description: 'APIs, databases, and connected services that help information move reliably between systems.', Icon: Database },
]

export function RoutePage({ page, navigate }: Props) {
  const meta = pageMeta[page]
  useMetadata({ title: meta.title, description: meta.description, path: `/${page}` })

  return (
    <SiteLayout navigate={navigate}>
      <main id="main-content" className="route-page">
        <section className="section route-page-intro">
          <div className="shell">
            <SectionHeading eyebrow={meta.eyebrow} title={meta.heading} description={meta.intro} />
            {page === 'about' ? <AboutContent /> : null}
            {page === 'services' ? <ServicesContent navigate={navigate} /> : null}
            {page === 'solutions' ? <SolutionsContent navigate={navigate} /> : null}
            {page === 'projects' ? <ProjectsContent navigate={navigate} /> : null}
            {page === 'contact' ? <ContactContent /> : null}
            {page === 'security' ? <SecurityContent navigate={navigate} /> : null}
            {page === 'how-we-work' ? <ProcessContent navigate={navigate} /> : null}
          </div>
        </section>
      </main>
    </SiteLayout>
  )
}

function AboutContent() {
  return (
    <div className="route-content">
      <div className="intro-copy">
        <p>Stonez Digital is a software development and digital product company working across web applications, AI-assisted systems, cybersecurity-conscious engineering, automation, and cloud-based platforms.</p>
        <p>Our work is centred on practical problems: understanding how people and organizations operate, designing systems around those needs, and building software that can be maintained and improved over time.</p>
        <p>Our portfolio reflects both delivered products and ongoing engineering work. We make the distinction clear so visitors can understand what is available today and what is still being developed or validated.</p>
      </div>
      <div className="feature-grid">
        <article className="card feature"><ShieldCheck className="feature-icon" /><h3>Security-minded</h3><p>Identity, access, data handling, and validation are considered throughout development.</p></article>
        <article className="card feature"><Code2 className="feature-icon" /><h3>Practical engineering</h3><p>We focus on useful software shaped around real users, workflows, and constraints.</p></article>
        <article className="card feature"><Workflow className="feature-icon" /><h3>Maintainable systems</h3><p>Clear architecture and focused delivery support ongoing operation and improvement.</p></article>
        <article className="card feature"><Cloud className="feature-icon" /><h3>Cloud-ready thinking</h3><p>We build with deployment, integrations, reliability, and operational needs in view.</p></article>
      </div>
    </div>
  )
}

function ServicesContent({ navigate }: { navigate: Props['navigate'] }) {
  const icons = [Code2, Bot, ShieldCheck, Layers3, Workflow, Cloud]
  return (
    <div className="route-content">
      <div className="service-grid">
        {services.map((service, index) => {
          const Icon = icons[index]
          return <article className="card service" key={service.title}>
            <div className="service-heading"><Icon className="feature-icon" /><span className="service-number">{String(index + 1).padStart(2, '0')}</span></div>
            <h3>{service.title}</h3><p>{service.description}</p>
            <div className="service-scope"><strong>Typical scope</strong><ul>{service.scope.map((item) => <li key={item}>{item}</li>)}</ul></div>
            <p className="service-outcome"><strong>Designed to deliver:</strong> {service.outcome}</p>
            <button className="service-link" type="button" onClick={() => navigate('/contact')}>Discuss this service <ArrowRight /></button>
          </article>
        })}
      </div>
    </div>
  )
}

function SolutionsContent({ navigate }: { navigate: Props['navigate'] }) {
  return (
    <div className="route-content">
      <div className="split">
        <div><p>Technology works best when the parts fit together. We consider the complete journey—from the people using a product to the services, data, and infrastructure supporting it.</p><p>That means choosing tools to serve the problem, making integrations understandable, and treating security and maintainability as part of the design.</p><button className="button" type="button" onClick={() => navigate('/contact')}>Discuss a solution <ArrowRight /></button></div>
        <div className="solution-list">{solutionItems.map(({ title, description, Icon }) => <article className="card solution" key={title}><Icon /><span><strong>{title}</strong><small>{description}</small></span></article>)}</div>
      </div>
    </div>
  )
}

function ProjectsContent({ navigate }: { navigate: Props['navigate'] }) {
  return (
    <div className="route-content">
      <div className="project-grid">
        {projects.map((project) => <article className="card project-card" key={project.slug}>
          {project.image ? <img src={project.image} alt={`${project.name} project preview`} loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none' }} /> : <div className="project-placeholder"><ShieldCheck /></div>}
          <div><span className={`status status-${project.status.toLowerCase().replace(/[^a-z]+/g, '-')}`}>{project.status}</span><h3>{project.name}</h3><h4>{project.tagline}</h4><p>{project.description}</p><p className="project-status-note">{project.statusNote}</p>
            {project.technologies?.length ? <div className="technology-list" aria-label="Technologies">{project.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div> : null}
            <div className="project-card-actions"><button type="button" onClick={() => navigate(`/projects/${project.slug}`)}>Case study <ArrowRight /></button>{project.liveUrl ? <a href={project.liveUrl} target="_blank" rel="noreferrer">Live site</a> : null}</div>
          </div>
        </article>)}
      </div>
    </div>
  )
}

function ContactContent() {
  return <div className="route-content"><ContactForm /></div>
}

function SecurityContent({ navigate }: { navigate: Props['navigate'] }) {
  return (
    <div className="route-content split">
      <div><p>Security affects architecture, user experience, data, and daily operations. We consider it from the earliest design decisions and revisit it as a product evolves.</p><p>Controls should be appropriate to the system and supported by evidence. We avoid presenting planned or partially tested safeguards as verified outcomes.</p><button className="button secondary" type="button" onClick={() => navigate('/contact')}>Discuss a secure solution <ArrowRight /></button></div>
      <aside className="security-panel card"><LockKeyhole /><h3>Responsible engineering practices</h3><ul><li>Least-privilege access and role-aware permissions</li><li>Secure data handling and privacy-conscious design</li><li>Input validation and abuse prevention</li><li>Auditable administrative workflows</li><li>Monitoring, resilience, and continuous improvement</li></ul></aside>
    </div>
  )
}

function ProcessContent({ navigate }: { navigate: Props['navigate'] }) {
  return (
    <div className="route-content">
      <div className="process-grid">{process.map(([number, title, description]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{description}</p></article>)}</div>
      <div className="route-cta"><h2>Have a challenge worth solving?</h2><p>Start with the problem and the outcome you need. We can work through the right next step together.</p><button className="button" type="button" onClick={() => navigate('/contact')}>Start a conversation <ArrowRight /></button></div>
    </div>
  )
}
