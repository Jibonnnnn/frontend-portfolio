import { useEffect } from 'react'
import { site } from '../config/site'

function setMeta(selector, value) {
  if (!value) return
  let element = document.head.querySelector(selector)
  if (!element) {
    element = document.createElement('meta')
    const name = selector.match(/name="([^"]+)"/)
    const property = selector.match(/property="([^"]+)"/)
    if (name) element.setAttribute('name', name[1])
    if (property) element.setAttribute('property', property[1])
    document.head.appendChild(element)
  }
  element.setAttribute('content', value)
}

// Keeps the document title, description, canonical URL and indexing rules in sync per route.
export function useDocumentTitle(title, { description = site.description, noindex = false } = {}) {
  useEffect(() => {
    const pageTitle = title ? `${title} · ${site.name}` : `${site.name} · ${site.role}`
    document.title = pageTitle

    const base = site.url || window.location.origin
    const pageUrl = `${base.replace(/\/+$/, '')}${window.location.pathname}`
    const imageUrl = `${base.replace(/\/+$/, '')}/og-image.png`
    let canonical = document.head.querySelector('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.setAttribute('rel', 'canonical')
      document.head.appendChild(canonical)
    }
    canonical.setAttribute('href', pageUrl)

    setMeta('meta[name="description"]', description)
    setMeta('meta[property="og:url"]', pageUrl)
    setMeta('meta[property="og:title"]', pageTitle)
    setMeta('meta[property="og:description"]', description)
    setMeta('meta[property="og:image"]', imageUrl)
    setMeta('meta[property="og:image:alt"]', `${site.name} — ${site.role}`)
    setMeta('meta[name="twitter:title"]', pageTitle)
    setMeta('meta[name="twitter:description"]', description)
    setMeta('meta[name="twitter:image"]', imageUrl)
    setMeta('meta[name="twitter:image:alt"]', `${site.name} — ${site.role}`)
    setMeta('meta[name="robots"]', noindex ? 'noindex,nofollow' : 'index,follow')
  }, [title, description, noindex])
}
