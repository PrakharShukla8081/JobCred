import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { PrivacyControls } from '@/components/privacy/privacy-controls'
import { requireSession } from '@/server/auth-guard'
import { getMyPrivacy } from '@/server/privacy'

export const metadata: Metadata = { title: 'Privacy and data | JobCred', robots: { index: false, follow: false } }

export default async function CandidatePrivacyPage() {
  const session = await requireSession()
  if (!session.ok) redirect('/sign-in?redirect=%2Fcandidate%2Fprivacy')
  const result = await getMyPrivacy()

  return (
    <main className="auth-page" id="main-content" tabIndex={-1}>
      <section className="auth-shell">
        <div className="auth-card">
          <h1>Privacy and data</h1>
          {result.ok ? (
            <>
              <PrivacyControls hasConsent={result.hasConsent} />
              <h2>My requests</h2>
              {result.requests.length === 0 ? <p>No requests yet.</p> : (
                <ul>{result.requests.map((item) => (
                  <li key={item.id}>
                    {item.type} · {item.status} · {item.createdAt.toLocaleDateString('en-IN')}
                    {item.resolutionNote && <p>{item.resolutionNote}</p>}
                  </li>
                ))}</ul>
              )}
            </>
          ) : <p role="alert">This page is for candidate accounts.</p>}
          <p className="auth-links"><Link className="text-link" href="/candidate">My profile</Link></p>
        </div>
      </section>
    </main>
  )
}
