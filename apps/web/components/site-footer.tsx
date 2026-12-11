import Link from 'next/link'
import { Wordmark } from '@/components/site-header'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main section-wrap">
        <div className="footer-brand">
          <Wordmark href="/" />
          <p>Talent intelligence with a human point of view.</p>
        </div>
        <div className="footer-column">
          <span>Explore</span>
          <Link href="/employers">For employers</Link>
          <Link href="/candidates">For candidates</Link>
          <Link href="/how-it-works">How it works</Link>
          <Link href="/resources">Resources</Link>
        </div>
        <div className="footer-column">
          <span>Company</span>
          <Link href="/about">About</Link>
          <Link href="/partners">Partners</Link>
          <Link href="/trust">Trust &amp; privacy</Link>
          <Link href="/contact">Contact</Link>
        </div>
        <div className="footer-column">
          <span>Legal</span>
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/terms">Terms</Link>
        </div>
      </div>
      <div className="footer-bottom section-wrap">
        <span>© {new Date().getFullYear()} JobCred. All rights reserved.</span>
        <span>Hire better. Become better.</span>
      </div>
    </footer>
  )
}
