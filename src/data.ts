export type Project = {
  slug: string
  name: string
  tagline: string
  description: string
  capabilities: string[]
  status: string
  image?: string
  overview: string[]
}

export const projects: Project[] = [
  {
    slug: 'aije',
    name: 'AIJE',
    tagline: 'AI-Powered Community Safety & Early-Warning Platform',
    description: 'A community safety initiative that combines intelligent monitoring with community participation to help identify threats earlier and communicate critical information faster.',
    capabilities: ['Emergency reporting', 'Community alerts', 'Role-based dashboards', 'Community-watch coordination', 'AI-assisted monitoring', 'Incident intelligence'],
    status: 'In active development',
    image: '/aije/image.png',
    overview: [
      'AIJE is designed around the realities of community safety: information is often fragmented, alerts arrive late, and coordination across responders can be difficult.',
      'The platform creates a shared digital layer for incident reporting, early warning, community coordination, and responsible use of AI-assisted analysis.',
      'Future development includes stronger predictive capabilities, deeper community coordination tools, and integration with emergency and communication systems.',
    ],
  },
  {
    slug: 'career-care-center',
    name: 'Career Care Center',
    tagline: 'Digital Organizational Platform',
    description: 'A digital platform supporting programme applications, users, interns, mentors, volunteers, events, resources, communication, donations, and administrative operations.',
    capabilities: ['User registration', 'Role-based dashboards', 'Programme applications', 'Mentor management', 'Volunteer management', 'Events', 'Donations', 'Administration'],
    status: 'Platform delivery',
    image: '/career-care-center/image.png',
    overview: [
      'The platform brings disconnected organizational workflows into a single secure system designed around staff, participants, mentors, volunteers, and supporters.',
      'Role-aware experiences simplify applications, programme administration, communications, event management, resources, and operational reporting.',
      'Its modular architecture supports future programmes and workflows without forcing the organization to replace the whole platform.',
    ],
  },
  {
    slug: 'ai-security-agent',
    name: 'AI Security Agent',
    tagline: 'Intelligent Cybersecurity & Security Agent Research',
    description: 'An ongoing initiative exploring intelligent security agents that can support personal and organizational digital protection.',
    capabilities: ['Security monitoring', 'Suspicious activity detection', 'File protection', 'Credential protection', 'Intelligent alerts', 'Automation', 'AI-assisted analysis'],
    status: 'Research & development',
    overview: [
      'This research explores how carefully scoped AI agents can assist users and security teams by interpreting signals, prioritizing suspicious activity, and supporting faster response.',
      'The work emphasizes privacy, human oversight, least privilege, clear audit trails, and resilient defensive controls.',
      'Public descriptions intentionally avoid confidential architecture, credentials, and operational security details.',
    ],
  },
]

export const services = [
  ['Custom Software Development', 'Secure applications and platforms designed around real operational needs.'],
  ['Artificial Intelligence', 'Responsible AI systems, intelligent automation, analysis, and decision support.'],
  ['Cybersecurity', 'Security-conscious engineering, assessments, monitoring, and protective solutions.'],
  ['Web Applications', 'Fast, accessible, responsive experiences for organizations and communities.'],
  ['Business Automation', 'Connected workflows that reduce repetitive work and improve visibility.'],
  ['Cloud & Data Systems', 'Scalable infrastructure, integrations, databases, APIs, and analytics.'],
] as const

export const process = [
  ['01', 'Discover', 'Understand the problem, users, constraints, risks, and desired outcomes.'],
  ['02', 'Design', 'Shape the architecture, experience, roadmap, and success measures.'],
  ['03', 'Build', 'Develop in focused iterations with security and quality built in.'],
  ['04', 'Launch & Improve', 'Deploy, observe, learn from real use, and evolve the product.'],
] as const
