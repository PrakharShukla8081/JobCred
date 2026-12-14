import type { Metadata } from 'next'

export const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true'
export const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL || 'https://jobcred.in'

export function createPageMetadata(title: string, description: string, path: string): Metadata {
  const canonical = new URL(path, siteOrigin)
  const socialImage = new URL('/opengraph-image', siteOrigin).toString()

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      images: [socialImage],
      siteName: 'JobCred',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [socialImage],
    },
  }
}
