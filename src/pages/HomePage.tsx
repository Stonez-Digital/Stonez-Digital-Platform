import { ArrowRight, Bot, BrainCircuit, Cloud, Code2, Database, Gauge, Layers3, LockKeyhole, ShieldCheck, Sparkles, Workflow } from 'lucide-react'
import { ContactForm } from '../components/ContactForm'
import { SectionHeading, SiteLayout } from '../components/Layout'
import { process, projects, services } from '../data'
import { useMetadata } from '../hooks/useMetadata'

type Props = { navigate: (path: string) => void }
const serviceIcons = [Code2, BrainCircuit, ShieldCheck, Layers3, Workflow, Cloud]

export function HomePage({ navigate }: Props) {
  useMetadata({ title: 'Stonez Digital — Software, AI, Cybersecurity & Digital Innovation', description: 'Stonez Digital builds secure software, AI systems, cybersecurity solutions, automation, and web applications around real-world needs.' })
  return (
    <SiteLayout navigate={navigate}>
      <main id="main-content">
        <section id="home" className="hero"><div className="hero-grid" /><div className="shell hero-inner">
          <div className="hero-copy"><span className="eyebrow"><Sparkles />Technology Company</span><h1>Building <em>Secure, Intelligent</em> Digital Solutions</h1><p>Stonez Digital develops modern software, AI-powered systems, cybersecurity solutions, automation tools, and digital platforms designed to solve real-world problems.</p><div className="hero-actions"><a className="button" href="#contact">Start Your Project <ArrowRight /></a><a className="button secondary" href="#solutions">Explore Our Solutions</a></div><div className="capability-line">Software • AI • Cybersecurity • Automation • Digital Innovation</div></div>
          <div className="orbit" aria-hidden="true"><div className="orbit-ring one"/><div className="orbit-ring two"/><div className="orbit-core">SD<span>Core</span></div><BrainCircuit className="orbit-node north"/><ShieldCheck className="orbit-node east"/><Cloud className="orbit-node south"/><Workflow className="orbit-node west"/></div>
        </div></section>

        <section id="about" className="section"><div className="shell"><SectionHeading eyebrow="About Stonez Digital" title="Technology Built Around Real Problems" description="We transform ideas and operational challenges into secure, scalable digital solutions."/><div className="intro-copy"><p>We design software platforms, artificial intelligence systems, cybersecurity solutions, automation tools, and cloud-based applications for businesses, NGOs, schools, communities, and growing organizations.</p><p>Technology should do more than look impressive—it should solve problems, protect information, improve efficiency, support better decisions, and create measurable value.</p></div><div className="feature-grid">{[['Security First', ShieldCheck],['Practical Innovation', Sparkles],['Scalability', Gauge],['Continuous Improvement', Workflow]].map(([title, Icon]) => <article className="card feature" key={title as string}><Icon className="feature-icon"/><h3>{title as string}</h3><p>Thoughtful engineering designed for real users, responsible growth, and long-term value.</p></article>)}</div></div></section>

        <section id="services" className="section section-alt"><div className="shell"><SectionHeading eyebrow="What We Do" title="Capabilities for Digital Growth" description="Focused technology services that connect strategy, engineering, security, and intelligent automation."/><div className="service-grid">{services.map(([title, description], index) => { const Icon = serviceIcons[index]; return <article className="card service" key={title}><Icon className="feature-icon"/><h3>{title}</h3><p>{description}</p><span>Explore capability <ArrowRight /></span></article> })}</div></div></section>

        <section id="solutions" className="section"><div className="shell split"><div><span className="eyebrow">Solutions</span><h2>Connected Systems, Not Isolated Features</h2><p>We combine user experience, secure architecture, automation, data, and practical AI into platforms that can evolve with your organization.</p></div><div className="solution-list">{[['Digital Platforms', Layers3],['Intelligent Operations', Bot],['Secure Infrastructure', LockKeyhole],['Data & Integration', Database]].map(([title, Icon]) => <div className="card solution" key={title as string}><Icon/><span><strong>{title as string}</strong><small>Designed as part of a reliable end-to-end system.</small></span></div>)}</div></div></section>

        <section id="projects" className="section section-alt"><div className="shell"><SectionHeading eyebrow="Selected Work" title="Ideas Becoming Useful Technology" description="Initiatives across community safety, organizational platforms, and intelligent security."/><div className="project-grid">{projects.map((project) => <article className="card project-card" key={project.slug}>{project.image ? <img src={project.image} alt={`${project.name} interface preview`} loading="lazy"/> : <div className="project-placeholder"><ShieldCheck/></div>}<div><span className="pill">{project.status}</span><h3>{project.name}</h3><h4>{project.tagline}</h4><p>{project.description}</p><button onClick={() => navigate(`/projects/${project.slug}`)}>View project <ArrowRight /></button></div></article>)}</div></div></section>

        <section id="security" className="section security"><div className="shell split"><div><span className="eyebrow"><ShieldCheck/>Security Mindset</span><h2>Security Is a Design Requirement</h2><p>We consider identity, data protection, access control, validation, monitoring, resilience, and privacy throughout the product lifecycle.</p><a className="button secondary" href="#contact">Discuss a secure solution</a></div><div className="security-panel card"><LockKeyhole/><h3>Built with responsible controls</h3><ul><li>Least-privilege access</li><li>Secure data handling</li><li>Input validation and abuse prevention</li><li>Auditable administrative workflows</li><li>Continuous security improvement</li></ul></div></div></section>

        <section id="process" className="section section-alt"><div className="shell"><SectionHeading eyebrow="How We Work" title="Clear Steps From Challenge to Impact"/><div className="process-grid">{process.map(([number, title, description]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{description}</p></article>)}</div></div></section>

        <section id="contact" className="section"><div className="shell"><SectionHeading eyebrow="Start a Conversation" title="Let's Build Something Valuable" description="Tell us what you need to improve, create, protect, or automate."/><ContactForm/></div></section>
      </main>
    </SiteLayout>
  )
}
