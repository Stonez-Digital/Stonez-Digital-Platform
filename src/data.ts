export type ProjectStatus = 'Live' | 'In Development' | 'Testing & Validation' | 'Research & Development'

export type Project = {
  slug: string
  name: string
  tagline: string
  description: string
  capabilities: string[]
  status: ProjectStatus
  image?: string
  overview: string[]
  repositoryUrl?: string
  liveUrl?: string
  technologies?: string[]
  statusNote: string
}

export const projects: Project[] = [
  {
    slug: 'career-care-center',
    name: 'Career Care Center',
    tagline: 'Digital Organizational Platform',
    description: 'A live organizational platform bringing programme applications, participant and mentor workflows, volunteer coordination, events, resources, donations, and administration into one digital experience.',
    capabilities: ['User registration', 'Role-based dashboards', 'Programme applications', 'Mentor management', 'Volunteer management', 'Events', 'Donations', 'Administration'],
    status: 'Live',
    statusNote: 'Live: the public website is available at careercarecenter.com.ng. The case study describes the platform scope; individual workflows should be judged against the current deployed version.',
    image: '/career-care-center/image.png',
    liveUrl: 'https://careercarecenter.com.ng',
    repositoryUrl: 'https://github.com/Stonez-Digital/career-care-center',
    technologies: ['Next.js', 'Supabase', 'Paystack'],
    overview: [
      'The live platform brings organizational workflows into a shared digital system for staff, participants, interns, mentors, volunteers, and supporters.',
      'Role-aware experiences support programme applications, administration, communications, event management, resources, and operational workflows.',
      'The public website is available; specific feature claims should be understood in the context of the current deployed version.',
    ],
  },
  {
    slug: 'school-management-platform',
    name: 'School Management Platform',
    tagline: 'Multi-Tenant School Operations & Academic SaaS',
    description: 'An advanced, production-oriented multi-school SaaS platform with role-aware school operations, academic workflows, automated school subdomains, and branded school sign-in experiences.',
    capabilities: ['Multi-school tenant architecture', 'School administration', 'Enrollment workflows', 'Attendance', 'Assessments and results', 'Timetables', 'Role-based access', 'Automated school subdomains', 'Domain attachment verification', 'School-branded login', 'School logo upload and fallback', 'Search-crawler protection for private portals'],
    status: 'Testing & Validation',
    statusNote: 'Advanced development stage: the production-oriented multi-tenant foundation is implemented and deployed. School subdomain routing, automated domain provisioning, post-attachment verification, branded login, logo upload/fallback, and private-portal crawler protections are in place. Still in testing and validation: complete new-school registration-to-approval-to-live-domain acceptance testing, branded login verification on a newly provisioned school domain, and comprehensive cross-school data-isolation testing. This is not yet presented as fully validated for unrestricted multi-school rollout.',
    image: '/School%20Management%20Platform%20Logo.png',
    liveUrl: 'https://app.stonezdigital.com.ng',
    repositoryUrl: 'https://github.com/Stonez-Digital/user-management-app',
    technologies: ['Next.js', 'Go', 'Gin', 'Supabase PostgreSQL', 'Cloudflare Workers', 'Cloudflare DNS', 'Render'],
    overview: [
      'A multi-tenant school platform with role-specific experiences for platform administrators, school administrators, teachers, students, parents, accountants, and staff, backed by a Go/Gin API and Supabase PostgreSQL data layer.',
      'The platform combines school operations and academic workflows—including enrollment, attendance, assessments, results, and timetables—with hostname-based school routing and automatically provisioned school subdomains under stonezdigital.com.ng.',
      'Recent production-readiness work adds verified Cloudflare Worker domain attachment before school activation, school-branded sign-in, school logo upload with a fallback identity, and crawler protections intended to keep private school portals out of search results.',
      'The application is at an advanced, production-oriented development stage and its latest backend deployment is live. Full end-to-end onboarding acceptance and comprehensive cross-tenant isolation verification remain outstanding, so broader production-readiness claims are intentionally withheld.',
    ],
  },
  {
    slug: 'aije',
    name: 'AIJE',
    tagline: 'AI-Powered Community Safety & Early-Warning Platform',
    description: 'A community safety initiative combining incident reporting, community participation, and AI-assisted monitoring to help communities communicate critical information sooner.',
    capabilities: ['Emergency reporting', 'Community alerts', 'Role-based dashboards', 'Community-watch coordination', 'AI-assisted monitoring', 'Incident intelligence'],
    status: 'In Development',
    statusNote: 'Active product development. It is not represented here as a completed community pilot.',
    image: '/aije/image.png',
    repositoryUrl: 'https://github.com/Onoja217/AIJE-Development-Roadmap',
    technologies: ['TypeScript', 'Supabase', 'Cloudflare'],
    overview: [
      'AIJE is designed around community safety challenges where information can be fragmented, alerts may arrive late, and coordination across responders can be difficult.',
      'The product aims to provide a shared workflow for incident reporting, operator verification, dispatch, acknowledgement, and resolution, with AI-assisted analysis supporting—not replacing—human decisions.',
      'In development. The repository documents the intended incident workflow and supporting platform components; real-world community validation remains outstanding, and this is not represented as an active community pilot.',
    ],
  },
  {
    slug: 'ai-security-agent',
    name: 'AI Security Agent',
    tagline: 'Intelligent Cybersecurity Research & Development',
    description: 'An ongoing research initiative exploring how carefully scoped intelligent agents could support personal and organizational digital protection.',
    capabilities: ['Security monitoring concepts', 'Suspicious activity analysis', 'Protective workflows', 'Intelligent alerts', 'Defensive automation research', 'AI-assisted analysis'],
    status: 'Research & Development',
    statusNote: 'Exploratory work; capabilities are not presented as a production-ready security product.',
    overview: [
      'This research explores how AI-assisted agents may help interpret security signals, prioritize suspicious activity, and support faster defensive response.',
      'The work emphasizes privacy, human oversight, least privilege, clear audit trails, and resilient defensive controls.',
      'Public descriptions intentionally avoid confidential architecture, credentials, and sensitive operational security details.',
    ],
  },
  {
    slug: 'fresh-culture-enterprises',
    name: 'Fresh Culture Enterprises',
    tagline: 'Business Services & Operations Platform',
    description: 'A responsive business platform presenting construction and renovation, procurement and supplies, professional cleaning, facility management, and repairs and general maintenance. Customers can explore services and submit structured enquiries, while authorized staff manage business content and incoming requests.',
    capabilities: ['Service discovery', 'Construction and renovation enquiries', 'Procurement and supply requests', 'Cleaning and facility management enquiries', 'Repairs and maintenance requests', 'Quote requests with supporting attachments', 'Protected staff workspace', 'Enquiry and content management'],
    status: 'Live',
    statusNote: 'Live: the public website is available at freshcultureenterprises.com.ng, and customer enquiries are connected to the protected staff workspace with email notifications verified. The live release covers the published website and core enquiry workflow; further business operations features can continue to evolve.',
    image: '/fresh-culture/image.svg',
    liveUrl: 'https://freshcultureenterprises.com.ng',
    repositoryUrl: 'https://github.com/Onoja217/Fresh-Culture-Enterprises',
    technologies: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Supabase Auth', 'PostgreSQL', 'Supabase Storage'],
    overview: [
      'Fresh Culture Enterprises provides customers with a clear digital entry point to the company’s construction and renovation, procurement and supplies, cleaning, facility management, and repairs services.',
      'The live platform supports structured customer enquiries and quote requests, including supporting attachments, alongside a protected staff workspace for reviewing enquiries and maintaining selected business content.',
      'The application uses a React and TypeScript frontend with Supabase authentication, PostgreSQL data, and file storage. Public customer journeys are separated from staff-only administration and must be protected by server-side validation and database access policies.',
      'The public website and core customer-enquiry workflow are live. Additional business operations features and ongoing improvements remain separate from this live release and are not implied to be complete.',
    ],
  },
]

export const services = [
  {
    title: 'Custom Software Development',
    description: 'Purpose-built software for the way your organization actually works—from internal tools to multi-role business platforms.',
    scope: ['Requirements & architecture', 'Role-based workflows', 'API and database integration'],
    outcome: 'A maintainable product shaped around your users, processes, and growth plans.',
  },
  {
    title: 'Artificial Intelligence',
    description: 'Practical AI features that support people and decisions, with clear boundaries around data, reliability, and human oversight.',
    scope: ['AI-assisted analysis', 'Intelligent workflow support', 'Evaluation and responsible integration'],
    outcome: 'Useful automation and decision support without treating AI output as unquestionable.',
  },
  {
    title: 'Cybersecurity',
    description: 'Security-conscious engineering that helps reduce avoidable exposure across application logic, identity, data, and operations.',
    scope: ['Access-control design', 'Input validation and abuse resistance', 'Security reviews and monitoring plans'],
    outcome: 'Stronger safeguards and clearer evidence of what has—and has not—been verified.',
  },
  {
    title: 'Web Applications',
    description: 'Responsive web experiences that make services easier to access and operational tasks easier to complete.',
    scope: ['Frontend and backend development', 'Accessible responsive interfaces', 'Authentication and user journeys'],
    outcome: 'A coherent experience across devices, user roles, and essential workflows.',
  },
  {
    title: 'Business Automation',
    description: 'Connected workflows that reduce repetitive manual work and make handoffs, status, and accountability easier to follow.',
    scope: ['Workflow mapping', 'System integrations', 'Notifications and operational dashboards'],
    outcome: 'Less avoidable repetition and better visibility into work as it moves.',
  },
  {
    title: 'Cloud & Data Systems',
    description: 'Reliable foundations for applications: APIs, databases, cloud deployment, backups, and useful data flows.',
    scope: ['API and database design', 'Cloud deployment and integrations', 'Backup and recovery planning'],
    outcome: 'Systems that are easier to operate, observe, maintain, and recover.',
  },
] as const

export const process = [
  ['01', 'Discover', 'Understand the problem, users, constraints, risks, and desired outcomes.'],
  ['02', 'Design', 'Shape the architecture, experience, roadmap, and success measures.'],
  ['03', 'Build', 'Develop in focused iterations with security and quality built in.'],
  ['04', 'Launch & Improve', 'Deploy, observe, learn from real use, and evolve the product.'],
] as const
