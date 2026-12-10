import type { Metadata } from 'next'

export const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true'
export const siteOrigin = 'https://jobcred.com'

export function createPageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: new URL(path, siteOrigin),
      siteName: 'JobCred',
      type: 'website',
    },
  }
}
