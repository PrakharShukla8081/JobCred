import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

type SiteHeaderProps = {
  variant?: 'home' | 'employers' | 'candidates' | 'resources'
}

type WordmarkProps = {
  href?: string
}

export function Wordmark({ href = '#top' }: WordmarkProps) {
  return (
    <Link href={href} className="wordmark" aria-label="JobCred home">
      <span className="brand-mark" aria-hidden="true"><span>J</span><span>C</span></span>
      <span>jobcred<span className="wordmark-period">.</span></span>
    </Link>
  )
}

export function SiteHeader({ variant = 'home' }: SiteHeaderProps) {
  const isEmployers = variant === 'employers'
  const isCandidates = variant === 'candidates'
  const isResources = variant === 'resources'
  const links = [
    { label: 'Employers', href: isEmployers ? '#top' : '/employers' },
    { label: 'Candidates', href: isEmployers ? '/candidates' : isCandidates ? '#top' : '/candidates' },
    { label: isEmployers ? 'Pilot process' : isCandidates ? 'Your profile' : 'How it works', href: isEmployers ? '#pilot-process' : isCandidates ? '#profile' : isResources ? '/#how-it-works' : '#how-it-works' },
    { label: 'Resources', href: isResources ? '#top' : '/resources' },
    { label: 'About', href: isEmployers || isCandidates || isResources ? '/#difference' : '#difference' },
    { label: 'Partners', href: 'mailto:hello@jobcred.com?subject=Partnership' },
    { label: 'Trust & privacy', href: isEmployers || isCandidates || isResources ? '/#trust' : '#trust' },
  ]
  const ctaHref = isEmployers ? '#request-pilot' : isCandidates ? 'mailto:hello@jobcred.com?subject=Career%20development' : 'mailto:hello@jobcred.com?subject=Hiring%20pilot'
  const ctaLabel = isEmployers ? 'Request a Pilot' : isCandidates ? 'Explore Career Development' : 'Discuss a hiring pilot'

  return (
    <header className="site-header">
      <div className="header-inner">
        <Wordmark href="/" />
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((link) => <Link href={link.href} key={link.label}>{link.label}</Link>)}
        </nav>
        <Link className="button button-small button-dark header-cta" href={ctaHref}>
          {ctaLabel}<ArrowUpRight aria-hidden="true" />
        </Link>
        <details className="mobile-nav">
          <summary aria-label="Open navigation"><span /><span /></summary>
          <nav aria-label="Mobile navigation">
            {links.map((link) => <Link href={link.href} key={link.label}>{link.label}</Link>)}
            <Link href={ctaHref}>{ctaLabel}</Link>
          </nav>
        </details>
      </div>
    </header>
  )
}
