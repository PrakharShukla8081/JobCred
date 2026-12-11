import { LegalDraftPlaceholder } from '@/components/legal-draft-placeholder'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata(
  'Privacy Policy Draft | JobCred',
  'Read the draft JobCred Privacy Policy placeholder, pending legal review.',
  '/privacy-policy',
)

export default function PrivacyPolicyPage() {
  return (
    <LegalDraftPlaceholder
      title="Privacy Policy"
      description="The Privacy Policy text is not available yet. This placeholder is a draft and requires legal review before publication."
      otherDocumentHref="/terms"
      otherDocumentLabel="Terms"
    />
  )
}
