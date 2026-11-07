import { spawn } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'
import { chromium } from 'playwright'

const baseUrl = 'http://127.0.0.1:4173'
const routes = [
  { path: '/about', heading: 'Technology Built Around Real Problems' },
  { path: '/services', heading: 'Engineering Services With a Clear Purpose' },
  { path: '/solutions', heading: 'Connected Systems, Not Isolated Features' },
  { path: '/projects', heading: 'Real Projects. Clear Progress.' },
  { path: '/contact', heading: "Let's Build Something Valuable" },
  { path: '/security', heading: 'Security Is a Design Requirement' },
  { path: '/how-we-work', heading: 'Clear Steps From Challenge to Delivery' },
]

const server = spawn('npm', ['run', 'preview', '--', '--host', '127.0.0.1', '--port', '4173', '--strictPort'], {
  stdio: 'ignore',
  shell: process.platform === 'win32',
})

let browser
try {
  let ready = false
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(baseUrl)
      if (response.ok) {
        ready = true
        break
      }
    } catch {
      // The preview server is still starting.
    }
    await delay(500)
  }
  if (!ready) throw new Error('Vite preview did not become ready on port 4173')

  browser = await chromium.launch({ headless: true })
  const page = await browser.newPage()

  for (const route of routes) {
    const response = await page.goto(`${baseUrl}${route.path}`, { waitUntil: 'domcontentloaded' })
    if (!response || response.status() !== 200) {
      throw new Error(`${route.path}: expected HTTP 200, received ${response?.status() ?? 'no response'}`)
    }

    const heading = page.locator('main h2').first()
    await heading.waitFor({ state: 'visible' })
    const actualHeading = (await heading.textContent())?.trim()
    if (actualHeading !== route.heading) {
      throw new Error(`${route.path}: expected heading "${route.heading}", received "${actualHeading}"`)
    }

    const metadata = await page.evaluate(() => ({
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.getAttribute('content'),
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
      robots: document.querySelector('meta[name="robots"]')?.getAttribute('content'),
    }))
    if (!metadata.title.includes('Stonez Digital')) throw new Error(`${route.path}: missing page title`)
    if (!metadata.description) throw new Error(`${route.path}: missing meta description`)
    if (metadata.canonical !== `https://stonezdigital.com.ng${route.path}`) {
      throw new Error(`${route.path}: incorrect canonical URL: ${metadata.canonical}`)
    }
    if (metadata.robots !== 'index, follow') throw new Error(`${route.path}: unexpected robots directive: ${metadata.robots}`)

    console.log(`PASS ${route.path} — HTTP 200, expected page heading, title, description, canonical, robots`)
  }

  console.log(`Successfully smoke-tested all ${routes.length} standalone SEO routes.`)
} finally {
  if (browser) await browser.close()
  server.kill('SIGTERM')
}
