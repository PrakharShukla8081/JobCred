import Link from 'next/link'

import { Wordmark } from '@/components/site-header'
import { ThemePicker } from '@/components/site/theme-picker'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-main">
        <div className="footer-brand">
          <Wordmark />
          <p>Hire better. Become better.</p>
        </div>
        <nav aria-label="Explore">
          <h2>Explore</h2>
          <Link href="/employers">For employers</Link>
          <Link href="/candidates">For candidates</Link>
          <Link href="/how-it-works">How it works</Link>
          <Link href="/resources">Resources</Link>
        </nav>
        <nav aria-label="Company">
          <h2>Company</h2>
          <Link href="/about">About</Link>
          <Link href="/partners">Partners</Link>
          <Link href="/contact">Contact</Link>
        </nav>
        <nav aria-label="Privacy and legal">
          <h2>Privacy and legal</h2>
          <Link href="/trust">Trust and privacy</Link>
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/terms">Terms</Link>
        </nav>
      </div>
      <div className="wrap footer-end">
        <span>© {new Date().getFullYear()} JobCred. All rights reserved.</span>
        <ThemePicker />
      </div>
    </footer>
  )
}
