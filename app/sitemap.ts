import type { MetadataRoute } from 'next'
import { cms } from '@/lib/cms'
import { allowIndexing, siteOrigin } from '@/lib/seo'

const publicPaths = [
  '/',
  '/employers',
  '/candidates',
  '/how-it-works',
  '/resources',
  '/about',
  '/partners',
  '/trust',
  '/contact',
  '/privacy-policy',
  '/terms',
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!allowIndexing) return []

  const resources = await cms.getEntries('resources')
  const publishedResourceUrls = resources
    .filter((resource) => resource.data.status === 'published')
    .map((resource) => `${siteOrigin}/resources/${resource.slug}`)

  return [...publicPaths.map((path) => ({ url: `${siteOrigin}${path}` })), ...publishedResourceUrls.map((url) => ({ url }))]
}
