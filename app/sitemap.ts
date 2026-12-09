import type { MetadataRoute } from 'next'
import { releases, SITE_URL } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/music', '/about', '/gifts'].map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: 'weekly' as const, priority: p === '' ? 1 : 0.8 }))
  const music = releases.map((r) => ({ url: `${SITE_URL}/music/${r.slug}`, changeFrequency: 'weekly' as const, priority: 0.9 }))
  return [...pages, ...music]
}
