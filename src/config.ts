export const site = {
  name: 'Stonez Digital',
  domain: 'https://stonezdigital.com',
  email: 'stonezdigital217@gmail.com',
  whatsapp: '2347053422790',
  whatsappDisplay: '+234 705 342 2790',
  github: 'https://github.com/Onoja217',
  linkedin: 'https://www.linkedin.com/in/onoja-monday-ojonugba-2084b3404',
} as const

export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://cvqgtrseatmffnwpthhx.supabase.co'
export const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN2cWd0cnNlYXRtZmZud3B0aGh4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODcyMjgyOTksImV4cCI6MjEwMjgwNDI5OX0.-R5OHYw7ogII3WixQZ3UaA09X6s1O64w0XmNEWSxN0o'

export function whatsappUrl(message = 'Hello Stonez Digital, I would like to discuss a project.') {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`
}
