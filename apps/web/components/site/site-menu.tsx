'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'

export type SiteLink = { label: string; href: string }

export function SiteMenu({ links, more, cta }: { links: SiteLink[]; more: SiteLink[]; cta: SiteLink }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const item = (link: SiteLink) => (
    <Link href={link.href} key={link.href} aria-current={pathname === link.href ? 'page' : undefined} onClick={() => setOpen(false)}>{link.label}</Link>
  )

  return (
    <>
      <nav className="site-nav" aria-label="Main navigation">{links.map(item)}</nav>
      <div className="site-bar-actions">
        <Link className="site-sign-in" href="/sign-in">Sign in</Link>
        <Link className="button button-primary button-small" href={cta.href}>{cta.label}</Link>
      </div>
      <button className="site-toggle" type="button" ref={toggle} aria-expanded={open} aria-controls="site-sheet" onClick={() => setOpen(!open)}>
        <span className="visually-hidden">{open ? 'Close menu' : 'Open menu'}</span>
        <i aria-hidden="true" /><i aria-hidden="true" />
      </button>
      <div className="site-sheet" id="site-sheet" hidden={!open}>
        <nav aria-label="Mobile navigation">{[...links, ...more].map(item)}</nav>
        <div className="site-sheet-actions">
          <Link className="button button-primary" href={cta.href} onClick={() => setOpen(false)}>{cta.label}</Link>
          <Link className="button button-outline" href="/sign-in" onClick={() => setOpen(false)}>Sign in</Link>
        </div>
      </div>
    </>
  )
}
