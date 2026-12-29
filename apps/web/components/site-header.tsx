import Link from 'next/link'

import { SiteMenu, type SiteLink } from '@/components/site/site-menu'

type SiteHeaderProps = {
  variant?: 'home' | 'employers' | 'candidates' | 'resources' | 'contact' | 'about' | 'partners' | 'trust'
}

const LINKS: SiteLink[] = [
  { label: 'Employers', href: '/employers' },
  { label: 'Candidates', href: '/candidates' },
  { label: 'How it works', href: '/how-it-works' },
  { label: 'Resources', href: '/resources' },
  { label: 'About', href: '/about' },
]

// Shown only in the small-screen menu and the footer, to keep the bar short.
const MORE: SiteLink[] = [
  { label: 'Partners', href: '/partners' },
  { label: 'Trust and privacy', href: '/trust' },
  { label: 'Contact', href: '/contact' },
]

export function Wordmark({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} className="wordmark" aria-label="JobCred home">
      <LogoMark />
      <span>jobcred</span>
    </Link>
  )
}

export function LogoMark() {
  return (
    <svg className="logo-mark" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" className="logo-ground" />
      <path d="M13 8v11.2a4.3 4.3 0 0 1-6 3.9" className="logo-line" />
      <path d="M25 12.2a5.6 5.6 0 1 0 0 8.6" className="logo-line logo-line-accent" />
    </svg>
  )
}

export function SiteHeader({ variant = 'home' }: SiteHeaderProps) {
  const cta = variant === 'candidates'
    ? { label: 'Create your profile', href: '/sign-up' }
    : variant === 'partners'
      ? { label: 'Partner with us', href: '#partnership-inquiry' }
      : { label: 'Discuss a Hiring Pilot', href: variant === 'employers' ? '#request-pilot' : '/contact#contact-form' }

  return (
    <header className="site-header" id="top">
      <div className="site-bar">
        <Wordmark />
        <SiteMenu links={LINKS} more={MORE} cta={cta} />
      </div>
    </header>
  )
}
