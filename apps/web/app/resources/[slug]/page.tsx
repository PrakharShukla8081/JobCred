import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Content } from 'v0-cms/react'
import { SiteHeader } from '@/components/site-header'
import { cms } from '@/lib/cms'
import { createPageMetadata } from '@/lib/seo'

type ResourcePageProps = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: ResourcePageProps): Promise<Metadata> {
  const { slug } = await params
  const path = `/resources/${slug}`
  const resource = await cms.getEntry('resources', slug)

  if (!resource || resource.data.status !== 'published') {
    return createPageMetadata('Resource not found | JobCred', 'This JobCred resource could not be found.', path)
  }

  const description = resource.data.description
    ? `${resource.title}: ${resource.data.description}`
    : `Read ${resource.title}, a JobCred resource.`
  return createPageMetadata(`${resource.title} | JobCred`, description, path)
}

export default async function ResourceArticlePage({ params }: ResourcePageProps) {
  const { slug } = await params
  const resource = await cms.getEntry('resources', slug)

  if (!resource || resource.data.status !== 'published') notFound()

  return (
    <>
      <SiteHeader variant="resources" />
      <main id="main-content" className="resources-page" tabIndex={-1}>
      <article className="resource-article section-wrap">
        <Link className="resource-back-link" href="/resources">← All resources</Link>
        <span className="resource-category-label">{resource.data.category}</span>
        <h1>{resource.title}</h1>
        {resource.data.description && <p className="resource-article-intro">{resource.data.description}</p>}
        {resource.data.date && <time dateTime={resource.data.date}>{resource.data.date}</time>}
        <Content markdown={resource.body} className="resource-prose" />
      </article>
      </main>
    </>
  )
}
