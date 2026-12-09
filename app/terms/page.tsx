import type { Metadata } from 'next'
import { LegalDraftPlaceholder } from '@/components/legal-draft-placeholder'

export const metadata: Metadata = {
  title: 'Terms Draft | JobCred',
  description: 'JobCred Terms placeholder, pending legal review.',
}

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
