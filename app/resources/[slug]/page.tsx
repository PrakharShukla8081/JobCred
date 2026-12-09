import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Content } from 'v0-cms/react'
import { SiteHeader, Wordmark } from '@/components/site-header'
import { cms } from '@/lib/cms'

type ResourcePageProps = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: ResourcePageProps): Promise<Metadata> {
  const { slug } = await params
  const resource = await cms.getEntry('resources', slug)

  if (!resource || resource.data.status !== 'published') {
    return { title: 'Resource not found | JobCred' }
  }

  return {
    title: `${resource.title} | JobCred`,
    description: resource.data.description,
  }
}

export default async function ResourceArticlePage({ params }: ResourcePageProps) {
  const { slug } = await params
  const resource = await cms.getEntry('resources', slug)

  if (!resource || resource.data.status !== 'published') notFound()

  return (
    <main id="top" className="resources-page">
      <SiteHeader variant="resources" />
      <article className="resource-article section-wrap">
        <Link className="resource-back-link" href="/resources">← All resources</Link>
        <span className="resource-category-label">{resource.data.category}</span>
        <h1>{resource.title}</h1>
        {resource.data.description && <p className="resource-article-intro">{resource.data.description}</p>}
        {resource.data.date && <time dateTime={resource.data.date}>{resource.data.date}</time>}
        <Content markdown={resource.body} className="resource-prose" />
      </article>
      <footer className="resources-footer">
        <div className="section-wrap resources-footer-inner">
          <Wordmark href="/" />
          <p>Talent intelligence with a human point of view.</p>
          <Link className="text-link" href="/resources">Back to resources</Link>
        </div>
      </footer>
    </main>
  )
}
