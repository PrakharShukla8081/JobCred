import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { CvUpload } from '@/components/candidate/cv-upload'
import { ProfileEditor } from '@/components/candidate/profile-editor'
import { requireSession } from '@/server/auth-guard'
import { getMyProfile } from '@/server/candidates'

export const metadata: Metadata = { title: 'My profile | JobCred', robots: { index: false, follow: false } }

const text = (value: unknown) => (Array.isArray(value) ? value.join('\n') : '')

export default async function CandidatePage() {
  const session = await requireSession()
  if (!session.ok) redirect('/sign-in?redirect=%2Fcandidate')

  const result = await getMyProfile()

  return (
    <main className="auth-page" id="main-content" tabIndex={-1}>
      <section className="auth-shell">
        <div className="auth-card">
          <h1>My profile</h1>
          {result.ok ? (
            <ProfileEditor
              profile={{
                headline: result.profile?.headline ?? '',
                experience: text(result.profile?.experience),
                education: text(result.profile?.education),
                projects: text(result.profile?.projects),
              }}
              skills={result.skills.map(({ id, name, evidenceStatus }) => ({ id, name, evidenceStatus }))}
            />
          ) : (
            <p role="alert">{result.error === 'NO_CONSENT' ? 'There is no active processing consent on this account.' : 'This page is for candidate accounts.'}</p>
          )}
          {result.ok && <CvUpload />}
          <p className="auth-links"><Link className="text-link" href="/candidate/privacy">Privacy and data</Link></p>
          <p className="auth-links"><Link className="text-link" href="/account">Account</Link></p>
        </div>
      </section>
    </main>
  )
}
