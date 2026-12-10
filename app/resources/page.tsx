import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { ResourceLibrary } from '@/components/resources/resource-library'
import { SiteHeader, Wordmark } from '@/components/site-header'
import { cms } from '@/lib/cms'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata(
  'Resources | JobCred',
  'Browse JobCred’s hiring insights, career guides, skill development, and industry updates.',
  '/resources',
)

export default async function ResourcesPage() {
  const resources = await cms.getEntries('resources')
  const publishedResources = resources.filter((resource) => resource.data.status === 'published')

  return (
    <>
      <SiteHeader variant="resources" />
      <main id="main-content" className="resources-page" tabIndex={-1}>
      <section className="resources-hero section-wrap" aria-labelledby="resources-heading">
        <span className="eyebrow"><span className="eyebrow-dot" />The JobCred resource hub</span>
        <h1 id="resources-heading">Ideas for a more thoughtful world of work.</h1>
        <p>Practical perspectives for hiring with care, building skills, and navigating what comes next.</p>
      </section>
      <section className="resources-content section-wrap" aria-label="Browse resources">
        <ResourceLibrary entries={publishedResources} />
      </section>
      </main>
      <footer className="resources-footer">
        <div className="section-wrap resources-footer-inner">
          <Wordmark href="/" />
          <p>Talent intelligence with a human point of view.</p>
          <Link className="text-link" href="/how-it-works">How it works<ArrowRight aria-hidden="true" /></Link>
          <Link className="text-link" href="/">Back to JobCred<ArrowRight aria-hidden="true" /></Link>
        </div>
      </footer>
    </>
  )
}
