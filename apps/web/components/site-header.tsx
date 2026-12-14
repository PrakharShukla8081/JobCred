import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { HeaderMotion } from '@/components/header-motion'
import { SiteHeaderNavigation } from '@/components/site-header-navigation'

type SiteHeaderProps = {
  variant?: 'home' | 'employers' | 'candidates' | 'resources' | 'contact' | 'about' | 'partners' | 'trust'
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
  const isContact = variant === 'contact'
  const isAbout = variant === 'about'
  const isPartners = variant === 'partners'
  const isTrust = variant === 'trust'
  const ctaHref = isEmployers ? '#request-pilot' : isCandidates ? '/contact?type=candidate_interest#contact-form' : isContact ? '#contact-form' : isAbout || isTrust ? '/contact' : isPartners ? '#partnership-inquiry' : '/contact#contact-form'
  const ctaLabel = variant === 'home' || isEmployers || isContact ? 'Discuss a Hiring Pilot' : isPartners ? 'Partnership inquiry' : isTrust ? 'Contact JobCred' : isCandidates ? 'Explore Career Development' : 'Discuss a hiring pilot'

  return (
    <HeaderMotion>
      <div className="header-inner">
        <Wordmark href="/" />
        <SiteHeaderNavigation ctaHref={ctaHref} ctaLabel={ctaLabel} />
        <Link className="button button-small button-dark header-cta" href={ctaHref}>
          {ctaLabel}<ArrowUpRight className="motion-arrow-up-right" aria-hidden="true" />
        </Link>
      </div>
    </HeaderMotion>
  )
}
