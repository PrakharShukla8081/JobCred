import type { ReactNode } from 'react'
import Link from 'next/link'

export function PageHero({ id, title, text, art, children }: { id: string; title: string; text: string; art?: ReactNode; children?: ReactNode }) {
  return (
    <section className={`page-hero wrap${art ? '' : ' page-hero-plain'}`} aria-labelledby={id}>
      <div className="page-hero-copy">
        <h1 id={id}>{title}</h1>
        <p className="lead">{text}</p>
        {children}
      </div>
      {art && <div className="page-hero-art">{art}</div>}
    </section>
  )
}

export function SectionHead({ id, title, text, children }: { id?: string; title: ReactNode; text?: string; children?: ReactNode }) {
  return (
    <div className="section-head">
      <h2 id={id}>{title}</h2>
      {text && <p>{text}</p>}
      {children}
    </div>
  )
}

export function Closing({ title, text, primary, secondary }: { title: string; text: string; primary: { label: string; href: string }; secondary?: { label: string; href: string } }) {
  return (
    <section className="closing-section" aria-labelledby="closing-heading">
      <div className="wrap closing-panel">
        <div>
          <h2 id="closing-heading">{title}</h2>
          <p>{text}</p>
        </div>
        <div className="closing-actions">
          <Link className="button button-bright" href={primary.href}>{primary.label}</Link>
          {secondary && <Link className="button button-ghost" href={secondary.href}>{secondary.label}</Link>}
        </div>
      </div>
    </section>
  )
}
