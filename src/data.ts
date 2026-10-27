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
    statusNote: 'Live: the public website is available at careercarecenter.com.ng. The case study describes the platform's scope; individual workflows should be judged against the current deployed version.',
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
    tagline: 'Multi-school Administration & Academic Workflows',
    description: 'A school management application built around role-aware access and academic workflows for school administrators, teachers, students, parents, and operational staff.',
    capabilities: ['School administration', 'Enrollment workflows', 'Attendance', 'Assessments and results', 'Timetables', 'Role-based access', 'Operational reporting'],
    status: 'Testing & Validation',
    statusNote: 'Production hardening and pilot-readiness work is underway. The platform layers are established, but live authenticated student save/submit/reopen/resume checks and cross-school access verification still need to be completed before broader readiness claims.',
    image: '/School%20Management%20Platform%20Logo.png',
    liveUrl: 'https://stonez-school-management.onojamondayojonugba.workers.dev',
    repositoryUrl: 'https://github.com/Stonez-Digital/user-management-app',
    technologies: ['Next.js', 'Go', 'Gin', 'Supabase', 'Cloudflare', 'Render'],
    overview: [
      'A multi-school platform with role-specific experiences for school administrators, teachers, students, parents, and operational staff, backed by a Go/Gin API and PostgreSQL/Supabase data layer.',
      'Its workflows cover school operations and academic activities, including enrollment, attendance, assessments, results, and timetables.',
      'The project is in testing and validation. Some production acceptance checks have passed, while additional student-flow and cross-account access verification remains outstanding.',
    ],
  },
  {
    slug: 'skillpass-africa',
    name: 'SkillPass Africa',
    tagline: 'Digital Skills Passport & Verified Portfolio',
    description: 'A digital skills passport helping young Africans demonstrate practical abilities through assessment evidence, mentor verification, and shareable portfolios.',
    capabilities: ['Skills catalogue', 'Practical assessments', 'Evidence submissions', 'Mentor review and verification', 'Verified learner portfolios', 'Public QR-based verification', 'Role-based dashboards', 'Verification audit logs'],
    status: 'In Development',
    statusNote: 'In development. The repository documents learner assessments and evidence submissions, mentor review and verification, shareable portfolios, QR-linked public verification, role-aware dashboards, and private evidence storage. Employer-facing workflows and opportunity matching remain in progress.',
    image: '/image.png',
    repositoryUrl: 'https://github.com/Stonez-Digital/skillpass-africa',
    liveUrl: 'https://skillpass-africa.onojamondayojonugba.workers.dev',
    technologies: ['Next.js', 'TypeScript', 'React', 'Supabase Auth', 'PostgreSQL', 'Row Level Security', 'Supabase Storage', 'Cloudflare Workers'],
    overview: [
      'The product is designed to help learners demonstrate practical skills through assessments and evidence submissions, then organize verified achievements into a shareable portfolio.',
      'Approved mentors can review submissions, record verification decisions and feedback, and issue public verification records with unique IDs and QR-linked pages.',
      'The project uses Supabase authentication, database policies, and private evidence storage. The public description distinguishes implemented foundations from employer and opportunity features still being developed.',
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
