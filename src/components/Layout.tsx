import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { Github, Linkedin, Menu, X } from 'lucide-react'
import { site } from '../config'

type Navigate = (path: string) => void

const navItems = ['home', 'about', 'services', 'solutions', 'projects', 'security', 'process', 'contact']

export function Header({ navigate }: { navigate: Navigate }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function goHome(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault()
    navigate('/')
    setOpen(false)
  }

  function goTo(event: MouseEvent<HTMLAnchorElement>, id: string) {
    event.preventDefault()
    navigate('/')
    setOpen(false)
    window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 20)
  }

  return (
    <header className={`site-header premium-header ${scrolled ? 'is-scrolled' : ''}`}>
      <nav className="nav shell" aria-label="Main navigation">
        <a className="brand" href="/" onClick={goHome} aria-label="Stonez Digital home">
          <img src="/20fd7038-0ca1-4c24-90a0-5891a68eb0e4.jpeg" alt="" width="44" height="44" />
          <span>Stonez <em>Digital</em></span>
        </a>
        <ul className={`nav-links ${open ? 'is-open' : ''}`}>
          {navItems.map((item) => <li key={item}><a href={`#${item}`} onClick={(event) => goTo(event, item)}>{item === 'process' ? 'How We Work' : item === 'home' ? 'Home' : item}</a></li>)}
        </ul>
        <a className="button nav-cta" href="#contact" onClick={(event) => goTo(event, 'contact')}>Start a Project</a>
        <button className="menu-button" type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>
          {open ? <X /> : <Menu />}
        </button>
      </nav>
    </header>
  )
}

export function Footer({ navigate }: { navigate: Navigate }) {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid premium-footer-grid">
        <div className="footer-brand-column"><div className="brand"><img src="/20fd7038-0ca1-4c24-90a0-5891a68eb0e4.jpeg" alt="" width="42" height="42" /><span>Stonez <em>Digital</em></span></div><p>Building secure, intelligent digital solutions around real problems.</p><span className="footer-note">Thoughtful engineering. Dependable delivery.</span></div>
        <div><h3>Explore</h3><button onClick={() => navigate('/')}>Home</button><button onClick={() => navigate('/privacy')}>Privacy</button><button onClick={() => navigate('/terms')}>Terms</button></div>
        <div><h3>Connect</h3><a href={`mailto:${site.email}`}>{site.email}</a><div className="socials"><a href={site.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github /></a><a href={site.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin /></a></div></div>
      </div>
      <div className="shell copyright premium-copyright">© {new Date().getFullYear()} Stonez Digital. All rights reserved.</div>
    </footer>
  )
}

export function SiteLayout({ navigate, children }: { navigate: Navigate; children: ReactNode }) {
  return <><Header navigate={navigate} />{children}<Footer navigate={navigate} /></>
}

export function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return <header className="section-heading"><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{description ? <p>{description}</p> : null}</header>
}
