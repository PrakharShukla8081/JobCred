'use client'

import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { usePathname } from 'next/navigation'

const links = [
  { label: 'Sign in', href: '/sign-in' },
  { label: 'Employers', href: '/employers' },
  { label: 'Candidates', href: '/candidates' },
  { label: 'How it works', href: '/how-it-works' },
  { label: 'Resources', href: '/resources' },
  { label: 'About', href: '/about' },
  { label: 'Partners', href: '/partners' },
  { label: 'Trust & privacy', href: '/trust' },
]

type SiteHeaderNavigationProps = {
  ctaHref: string
  ctaLabel: string
}

export function SiteHeaderNavigation({ ctaHref, ctaLabel }: SiteHeaderNavigationProps) {
  const pathname = usePathname()
  const renderLinks = () => links.map((link) => (
    <Link href={link.href} key={link.label} aria-current={pathname === link.href ? 'page' : undefined}>
      {link.label}
    </Link>
  ))

  return (
    <>
      <nav className="desktop-nav" aria-label="Main navigation">
        {renderLinks()}
      </nav>
      <details className="mobile-nav">
        <summary aria-label="Open navigation"><span /><span /></summary>
        <nav aria-label="Mobile navigation">
          {renderLinks()}
          <Link href={ctaHref}>{ctaLabel}<ArrowUpRight aria-hidden="true" /></Link>
        </nav>
      </details>
    </>
  )
}
