import { useEffect } from 'react'
import { site } from '../config'

type Metadata = { title: string; description: string; path?: string; robots?: string }

export function useMetadata({ title, description, path = '/', robots = 'index, follow' }: Metadata) {
  useEffect(() => {
    document.title = title
    setMeta('description', description)
    setMeta('robots', robots)
    setMeta('og:title', title, 'property')
    setMeta('og:description', description, 'property')
    setMeta('og:url', `${site.domain}${path}`, 'property')
    setMeta('twitter:title', title)
    setMeta('twitter:description', description)
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]') ?? document.head.appendChild(document.createElement('link'))
    canonical.rel = 'canonical'
    canonical.href = `${site.domain}${path}`
  }, [description, path, robots, title])
}

function setMeta(name: string, content: string, attribute: 'name' | 'property' = 'name') {
  const selector = `meta[${attribute}="${name}"]`
  const element = document.querySelector<HTMLMetaElement>(selector) ?? document.head.appendChild(document.createElement('meta'))
  element.setAttribute(attribute, name)
  element.content = content
}
