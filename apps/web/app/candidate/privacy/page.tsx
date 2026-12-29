import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { PrivacyControls } from '@/components/privacy/privacy-controls'
import { statusLabel } from '@/lib/status'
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
    <main id="main-content" tabIndex={-1}>
      <h1>Privacy and sharing</h1>
      {!result.ok ? <p role="alert">This page is for candidate accounts.</p> : (
        <div className="panel-grid">
          <div>
            <section className="panel" aria-labelledby="sharing-heading">
              <h2 id="sharing-heading">Employers asking to see you</h2>
              {sharing.length === 0 ? <p>Nobody has asked yet. When a shortlist includes you, the request appears here and we email you.</p> : (
                <>
                  <p>If you allow it, JobCred may share your name, contact details and reviewed profile with this employer for this role only. You can take it back; that stops further access but cannot undo what was already seen. (Draft notice.)</p>
                  <ul>{sharing.map((item) => (
                    <li key={item.roleId}>
                      <strong>{item.organization}</strong>, {item.title}: {item.allowed ? 'allowed' : 'not allowed'}
                      <div className="row-actions"><ShortlistButton action={{ kind: 'sharing', roleId: item.roleId, allow: !item.allowed }} label={item.allowed ? 'Stop sharing' : 'Allow sharing'} /></div>
                    </li>
                  ))}</ul>
                </>
              )}
            </section>
            <section className="panel" aria-labelledby="requests-heading">
              <h2 id="requests-heading">My requests</h2>
              {result.requests.length === 0 ? <p>No requests yet.</p> : (
                <ul>{result.requests.map((item) => (
                  <li key={item.id}>
                    <strong>{statusLabel(item.type)}</strong>, sent {item.createdAt.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}: {statusLabel(item.status)}
                    {item.resolutionNote && <p>{item.resolutionNote}</p>}
                  </li>
                ))}</ul>
              )}
            </section>
          </div>
          <div className="panel"><PrivacyControls hasConsent={result.hasConsent} /></div>
        </div>
      )}
    </main>
  )
}
