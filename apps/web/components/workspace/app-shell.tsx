import type { ReactNode } from 'react'

import { SignOutButton } from '@/components/auth/sign-out-button'
import { LogoMark, Wordmark } from '@/components/site-header'
import { NavLinks, type NavItem } from '@/components/workspace/nav-links'
import { getSession } from '@/server/session'
import { getMenuCounts } from '@/server/waiting'

const ACCOUNT: NavItem = { label: 'Account', href: '/account', icon: 'account' }
const CANDIDATE: NavItem[] = [
  { label: 'My profile', href: '/candidate', icon: 'home', exact: true },
  { label: 'Privacy and sharing', href: '/candidate/privacy', icon: 'privacy' },
  ACCOUNT,
]
const EMPLOYER: NavItem[] = [
  { label: 'Roles', href: '/employer/roles', icon: 'roles' },
  { label: 'Team', href: '/employer/team', icon: 'team' },
  ACCOUNT,
]
const REVIEWER: NavItem[] = [{ label: 'Role queue', href: '/ops/roles', icon: 'roles' }, ACCOUNT]
const ADMIN: NavItem[] = [
  { label: 'Overview', href: '/admin', icon: 'home', exact: true },
  { label: 'Role queue', href: '/ops/roles', icon: 'roles' },
  { label: 'Organizations', href: '/admin/organizations', icon: 'organization' },
  { label: 'Team', href: '/admin/team', icon: 'team' },
  { label: 'Leads', href: '/admin/leads', icon: 'leads' },
  { label: 'Data requests', href: '/admin/requests', icon: 'requests' },
  { label: 'Email delivery', href: '/admin/notifications', icon: 'email' },
  { label: 'Reports', href: '/admin/reports', icon: 'reports' },
  { label: 'Billing', href: '/admin/billing', icon: 'billing' },
  ACCOUNT,
]

const NAVIGATION: Record<string, NavItem[]> = { CANDIDATE, EMPLOYER, REVIEWER, ADMIN }

// Navigation only. Every page still checks access itself.
export async function AppShell({ children }: { children: ReactNode }) {
  const session = await getSession()
  if (!session) return children
  const role = String(session.user.role)
  const items = NAVIGATION[role] ?? [ACCOUNT]
  const counts = await getMenuCounts(role)

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Wordmark />
        <nav className="admin-nav" aria-label="Workspace navigation"><NavLinks items={items} counts={counts} /></nav>
        <div className="admin-user">
          <strong>{session.user.name}</strong>
          <span>{session.user.email}</span>
          <SignOutButton />
        </div>
      </aside>
      <details className="admin-mobile-menu">
        <summary><span className="wordmark"><LogoMark /><span>jobcred</span></span><span>Menu</span></summary>
        <nav className="admin-nav" aria-label="Mobile workspace navigation">
          <NavLinks items={items} counts={counts} />
          <SignOutButton />
        </nav>
      </details>
      <div className="admin-main">{children}</div>
    </div>
  )
}
