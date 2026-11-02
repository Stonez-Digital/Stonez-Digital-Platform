import { ArrowLeft, FileText, ShieldCheck } from 'lucide-react'
import { site } from '../config'
import { useMetadata } from '../hooks/useMetadata'

const content = {
  privacy: {
    title: 'Privacy Policy', description: 'How Stonez Digital collects, uses, protects, and retains information submitted through its website.',
    intro: 'This policy explains how Stonez Digital handles information submitted through this website, including the project enquiry form.',
    sections: [
      ['Information we collect', 'When you submit an enquiry, we may collect your name, email, phone number, organization, project details, budget, timeline, and preferred contact method.'],
      ['How we use information', 'We use enquiry information to understand your needs, respond to your request, prepare for discussions, and improve our services.'],
      ['Security practices', 'We apply reasonable technical and organizational safeguards. Access to stored enquiries is restricted through authenticated administrator policies.'],
      ['Security and activity logs', 'For security and site administration, we record successful administrator sign-ins and sign-outs, password recovery and update events when an authenticated session is available, page visits while signed in, and contact enquiry submissions and administrative changes. Access to activity history is restricted to authorized administrator accounts. Audit records do not copy internal note contents or passwords.'],
      ['Data retention', 'Information is retained only as long as reasonably necessary to manage the request, maintain business records, resolve disputes, and meet applicable obligations.'],
      ['Third-party services', 'The website uses Supabase for secure authentication, data storage, and server-side processing. External links operate under their own privacy policies.'],
      ['Your choices', `Contact ${site.email} to ask about submitted information, request a correction, or request removal, subject to verification and applicable obligations.`],
    ],
  },
  terms: {
    title: 'Terms of Service', description: 'Terms for using the Stonez Digital website and submitting a project enquiry.',
    intro: 'These terms describe the basic rules for using this website. Project delivery begins only after both parties agree to separate written terms.',
    sections: [
      ['Website use', 'Use this website only for lawful informational purposes and legitimate project enquiries. Do not interfere with its operation or attempt unauthorized access.'],
      ['Intellectual property', 'The website design, branding, content, graphics, and software are owned by or licensed to Stonez Digital unless stated otherwise.'],
      ['Project enquiries', 'Submitting an enquiry provides information for review but does not create a client relationship, contract, or obligation to accept a project.'],
      ['Acceptable use', 'Do not impersonate others, submit fraud or spam, upload malicious content, bypass controls, or request unlawful activity.'],
      ['Availability', 'The website and its features may change or be temporarily unavailable. Project-specific responsibilities belong in the relevant written agreement.'],
      ['Contact', `Questions about these terms may be sent to ${site.email}.`],
    ],
  },
} as const

export function LegalPage({ kind, navigate }: { kind: keyof typeof content; navigate: (path: string) => void }) {
  const page = content[kind]
  useMetadata({ title: `${page.title} — Stonez Digital`, description: page.description, path: `/${kind}` })
  const Icon = kind === 'privacy' ? ShieldCheck : FileText
  return <main className="legal-page premium-document-page"><div className="legal-wrap premium-document-wrap"><button className="back-link" onClick={() => navigate('/')}><ArrowLeft/>Back to Stonez Digital</button><header className="document-hero"><span className="document-icon"><Icon/></span><span className="eyebrow">Stonez Digital</span><h1>{page.title}</h1><p>{page.intro}</p></header><div className="legal-sections">{page.sections.map(([heading, body]) => <section className="card" key={heading}><h2>{heading}</h2><p>{body}</p></section>)}</div><p className="last-reviewed">Last reviewed: October 2026</p></div></main>
}
