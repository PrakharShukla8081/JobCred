import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { PrivacyControls } from '@/components/privacy/privacy-controls'
import { requireSession } from '@/server/auth-guard'
import { getMyPrivacy } from '@/server/privacy'
import { getMySharingRequests } from '@/server/shortlist'
import { ShortlistButton } from '@/components/shortlist/shortlist-button'

export const metadata: Metadata = { title: 'Privacy and data | JobCred', robots: { index: false, follow: false } }

export default async function CandidatePrivacyPage() {
  const session = await requireSession()
  if (!session.ok) redirect('/sign-in?redirect=%2Fcandidate%2Fprivacy')
  const result = await getMyPrivacy()
  const sharing = await getMySharingRequests()

  return (
    <main className="auth-page" id="main-content" tabIndex={-1}>
      <section className="auth-shell">
        <div className="auth-card">
          <h1>Privacy and data</h1>
          {result.ok ? (
            <>
              <PrivacyControls hasConsent={result.hasConsent} />
              {sharing.length > 0 && (
                <>
                  <h2>Sharing with employers</h2>
                  <p>If you allow it, JobCred may share your name, contact details and reviewed profile with this employer for this role only. You can take it back; that stops further access but cannot undo what was already seen. (Draft notice.)</p>
                  <ul>{sharing.map((item) => (
                    <li key={item.roleId}>
                      {item.organization}: {item.title} · {item.allowed ? 'Allowed' : 'Not allowed'}{' '}
                      <ShortlistButton action={{ kind: 'sharing', roleId: item.roleId, allow: !item.allowed }} label={item.allowed ? 'Stop sharing' : 'Allow sharing'} />
                    </li>
                  ))}</ul>
                </>
              )}
              <h2>My requests</h2>
              {result.requests.length === 0 ? <p>No requests yet.</p> : (
                <ul>{result.requests.map((item) => (
                  <li key={item.id}>
                    {item.type} · {item.status} · {item.createdAt.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}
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
