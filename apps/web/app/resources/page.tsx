import { ResourceLibrary } from '@/components/resources/resource-library'
import { RevealHeading } from '@/components/motion/reveal-heading'
import { SiteHeader } from '@/components/site-header'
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
        <RevealHeading as="h1" id="resources-heading">Ideas for a more thoughtful world of work.</RevealHeading>
        <p>Practical perspectives for hiring with care, building skills, and navigating what comes next.</p>
      </section>
      <section className="resources-content section-wrap" aria-label="Browse resources">
        <ResourceLibrary entries={publishedResources} />
      </section>
      </main>
    </>
  )
}
