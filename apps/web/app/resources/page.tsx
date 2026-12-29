import { ResourceLibrary } from '@/components/resources/resource-library'
import { LibraryArt } from '@/components/site/art'
import { PageHero } from '@/components/site/page-parts'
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
      <main id="main-content" tabIndex={-1}>
        <PageHero id="resources-heading" title="Ideas for a more thoughtful world of work" text="Practical perspectives for hiring with care, building skills, and navigating what comes next." art={<LibraryArt />} />
        <section className="section wrap" aria-label="Browse resources">
          <ResourceLibrary entries={publishedResources} />
        </section>
      </main>
    </>
  )
}
