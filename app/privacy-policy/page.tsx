import type { Metadata } from 'next'
import { LegalDraftPlaceholder } from '@/components/legal-draft-placeholder'

export const metadata: Metadata = {
  title: 'Privacy Policy Draft | JobCred',
  description: 'JobCred Privacy Policy placeholder, pending legal review.',
}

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
