import Link from 'next/link'

import { SignOutButton } from '@/components/auth/sign-out-button'

const LINKS = {
  candidate: [['Profile', '/candidate'], ['Privacy', '/candidate/privacy'], ['Account', '/account']],
  employer: [['Roles', '/employer/roles'], ['Team', '/employer/team'], ['Account', '/account']],
  account: [['Account', '/account']],
  guest: [],
} as const

// Navigation only. Every page still checks access itself.
export function WorkspaceHeader({ area }: { area: keyof typeof LINKS }) {
  return (
    <header className="ops-header report-screen-only">
      <Link className="wordmark" href="/" aria-label="JobCred home"><span className="brand-mark" aria-hidden="true"><span>J</span><span>C</span></span><span>jobcred<span className="wordmark-period">.</span></span></Link>
      {area !== 'guest' && (
        <nav aria-label="Workspace navigation">
          {LINKS[area].map(([label, href]) => <Link href={href} key={href}>{label}</Link>)}
          <SignOutButton />
        </nav>
      )}
    </header>
  )
}
