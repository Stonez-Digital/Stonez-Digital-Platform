export const site = {
  name: 'Stonez Digital',
  domain: 'https://stonez-digital-platform.pages.dev',
  email: 'stonezdigital217@gmail.com',
  whatsapp: '2347053422790',
  whatsappDisplay: '+234 705 342 2790',
  github: 'https://github.com/Onoja217',
  linkedin: 'https://www.linkedin.com/in/onoja-monday-ojonugba-2084b3404',
} as const

export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://esueoyfmbaentkmlgnxx.supabase.co'
export const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_qZuesnGhFvMM3SIs66OSyg_X-_A2Sj2'\nexport const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY || ''

export function whatsappUrl(message = 'Hello Stonez Digital, I would like to discuss a project.') {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`
}
