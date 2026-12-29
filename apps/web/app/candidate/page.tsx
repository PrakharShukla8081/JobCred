import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { CvParseReview } from '@/components/candidate/cv-parse-review'
import { CvUpload } from '@/components/candidate/cv-upload'
import { ProfileEditor } from '@/components/candidate/profile-editor'
import { requireSession } from '@/server/auth-guard'
import { getMyProfile } from '@/server/candidates'
import { getMyCvParse } from '@/server/cv-parsing'
import { getMySharingRequests } from '@/server/shortlist'

export const metadata: Metadata = { title: 'My profile | JobCred', robots: { index: false, follow: false } }

const text = (value: unknown) => (Array.isArray(value) ? value.join('\n') : '')

export default async function CandidatePage() {
  const session = await requireSession()
  if (!session.ok) redirect('/sign-in?redirect=%2Fcandidate')

  const result = await getMyProfile()
  const parse = await getMyCvParse()
  const found = parse && 'result' in parse ? parse.result : null
  const current = result.ok ? result.profile : null

  if (!result.ok) {
    return (
      <main id="main-content" tabIndex={-1}>
        <h1>My profile</h1>
        <div className="panel">
          <p role="alert">{result.error === 'NO_CONSENT' ? 'Your profile is locked because there is no active consent. You can give consent again at any time.' : 'This page is for candidate accounts.'}</p>
          {result.error === 'NO_CONSENT' && <Link className="button button-primary" href="/candidate/privacy">Open privacy and sharing</Link>}
        </div>
      </main>
    )
  }

  const sharing = await getMySharingRequests()
  const waiting = sharing.filter((item) => !item.allowed).length
  const allowed = sharing.length - waiting
  const filled = [current?.headline, text(current?.experience), text(current?.education), text(current?.projects), result.skills.length > 0 ? 'yes' : ''].filter(Boolean).length
  const supported = result.skills.filter((skill) => skill.evidenceStatus === 'DOCUMENT_SUPPORTED' || skill.evidenceStatus === 'ASSESSED').length
  const cvStatus = !parse ? 'Add your CV' : parse.status === 'CONFIRMED' ? 'Done' : parse.status === 'DONE' ? 'Check the details' : parse.status === 'PENDING' ? 'Reading' : 'Uploaded'

  return (
    <main id="main-content" tabIndex={-1}>
      <section className="welcome" aria-labelledby="welcome-heading">
        <div>
          <h1 id="welcome-heading">My profile</h1>
          <p>{filled === 5 ? 'Every section is filled. Keep it current, so reviewers see your latest work.' : 'A fuller profile gives reviewers more to work with. Uploading your CV is the quickest start.'}</p>
        </div>
        <div className="progress-ring" role="img" aria-label={`${filled} of 5 profile sections filled`}>
          <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43" /><circle cx="50" cy="50" r="43" pathLength={5} strokeDasharray={`${filled} 5`} /></svg>
          <span aria-hidden="true">{filled}/5<small>sections</small></span>
        </div>
      </section>

      <ul className="task-list" aria-label="Your next steps">
        <li><a href="#your-cv"><span><strong>CV</strong><span>Upload it and let us fill in the sections</span></span><em className={cvStatus === 'Done' ? 'is-done' : 'is-waiting'}>{cvStatus}</em></a></li>
        <li><a href="#skills"><span><strong>Skills</strong><span>{result.skills.length === 0 ? 'List what you can do' : `${supported} of ${result.skills.length} supported by evidence`}</span></span><em>{result.skills.length === 0 ? 'Add skills' : `${result.skills.length} listed`}</em></a></li>
        <li><Link href="/candidate/privacy"><span><strong>Sharing</strong><span>{sharing.length === 0 ? 'No employer has asked to see you yet' : `${allowed} allowed`}</span></span><em className={waiting > 0 ? 'is-waiting' : 'is-done'}>{waiting > 0 ? `${waiting} waiting for your answer` : 'Up to date'}</em></Link></li>
      </ul>

      <div className="panel-grid">
        <div>
          <ProfileEditor
            profile={{
              headline: result.profile?.headline ?? '',
              experience: text(result.profile?.experience),
              education: text(result.profile?.education),
              projects: text(result.profile?.projects),
            }}
            skills={result.skills.map(({ id, name, evidenceStatus }) => ({ id, name, evidenceStatus }))}
          />
        </div>
        <div id="your-cv">
          <div className="panel"><h2>Your CV</h2><CvUpload hasCv={Boolean(parse)} /></div>
          {parse && (
            <div className="panel">
              <CvParseReview
                key={parse.status}
                status={parse.status}
                parseId={'id' in parse ? parse.id : undefined}
                draft={{
                  headline: current?.headline ?? '',
                  experience: found?.experience.length ? text(found.experience) : text(current?.experience),
                  education: found?.education.length ? text(found.education) : text(current?.education),
                  projects: found?.projects.length ? text(found.projects) : text(current?.projects),
                  skills: text(found?.skills),
                }}
              />
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
