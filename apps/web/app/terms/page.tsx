import { LegalDraftPlaceholder } from '@/components/legal-draft-placeholder'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata(
  'Terms Draft | JobCred',
  'Read the draft JobCred Terms placeholder, pending legal review.',
  '/terms',
)

export default function TermsPage() {
  return (
    <LegalDraftPlaceholder
      title="Terms"
      description="The Terms text is not available yet. This placeholder is a draft and requires legal review before publication."
      otherDocumentHref="/privacy-policy"
      otherDocumentLabel="Privacy Policy"
    />
  )
}
