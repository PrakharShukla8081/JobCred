'use client'

import Link from 'next/link'
import { useRef } from 'react'
import { ArrowDownRight, ArrowUpRight, Check, ShieldCheck } from 'lucide-react'
import { gsap, useGSAP } from '@/lib/gsap'

export function HomeHero() {
  const heroRef = useRef<HTMLElement>(null)

  useGSAP(() => {
    const hero = heroRef.current
    if (!hero) return

    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const lines = gsap.utils.toArray<HTMLElement>('[data-hero-line]', hero)
      const description = hero.querySelector<HTMLElement>('.hero-description')
      const footnote = hero.querySelector<HTMLElement>('.hero-footnote')
      const actions = gsap.utils.toArray<HTMLElement>('.hero-actions a', hero)
      const card = hero.querySelector<HTMLElement>('.evidence-card-wrap')
      const skillRows = gsap.utils.toArray<HTMLElement>('.skill-line', hero)
      const statusTags = gsap.utils.toArray<HTMLElement>('.status-pill, .skill-tag, .needs-pill', hero)
      const reviewedBadge = hero.querySelector<HTMLElement>('.review-stamp')

      if (!lines.length || !description || !footnote || !actions.length || !card || !reviewedBadge) return

      const targets = [
        ...lines,
        description,
        footnote,
        ...actions,
        card,
        ...skillRows,
        ...statusTags,
        reviewedBadge,
      ]
      const timeline = gsap.timeline({ defaults: { ease: 'power2.out' } })
      const safetyTimer = window.setTimeout(() => {
        timeline.kill()
        gsap.set(targets, { clearProps: 'opacity,visibility,transform' })
      }, 6000)

      timeline
        .set(targets, { autoAlpha: 0, y: 12 })
        .to(lines[0], { autoAlpha: 1, y: 0, duration: 0.6 })
        .to(lines[1], { autoAlpha: 1, y: 0, duration: 0.6 })
        .to([description, footnote], { autoAlpha: 1, y: 0, duration: 0.36 })
        .to(actions, { autoAlpha: 1, y: 0, duration: 0.34, stagger: 0.08 })
        .to(card, { autoAlpha: 1, y: 0, duration: 0.42 })
        .to(skillRows, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.08 })
        .to(statusTags, { autoAlpha: 1, y: 0, duration: 0.24, stagger: 0.06 })
        .to(reviewedBadge, { autoAlpha: 1, y: 0, duration: 0.3 })
        .eventCallback('onComplete', () => {
          window.clearTimeout(safetyTimer)
          gsap.set(targets, { clearProps: 'opacity,visibility,transform' })
        })

      return () => {
        window.clearTimeout(safetyTimer)
        timeline.kill()
        gsap.set(targets, { clearProps: 'opacity,visibility,transform' })
      }
    })

    return () => media.revert()
  }, { scope: heroRef })

  return (
    <section className="hero section-wrap" ref={heroRef}>
      <div className="hero-copy">
        <span className="eyebrow"><span className="eyebrow-dot" />A more thoughtful way forward</span>
        <h1>
          <span className="hero-line hero-line-primary" data-hero-line>Hire better.</span><br />
          <span className="hero-line" data-hero-line>Become better.</span>
        </h1>
        <p className="hero-description">Better talent decisions start with better evidence. JobCred brings AI-assisted skills analysis and human judgment together—while helping people understand what they can grow into.</p>
        <div className="hero-actions"><Link className="button button-primary" href="/contact#contact-form">Discuss a hiring pilot<ArrowUpRight aria-hidden="true" /></Link><Link className="button button-text" href="#candidates">Explore career development<ArrowDownRight aria-hidden="true" /></Link></div>
        <div className="hero-footnote"><span className="footnote-rule" />Not a job portal. A clearer way to understand potential.</div>
      </div>
      <div className="evidence-visual" aria-label="Illustrative candidate evidence card">
        <div className="visual-orbit orbit-one" />
        <div className="visual-orbit orbit-two" />
        <div className="orbit-node node-one" /><div className="orbit-node node-two" /><div className="orbit-node node-three" />
        <div className="evidence-card-wrap">
          <div className="evidence-card">
            <div className="evidence-card-top"><span className="micro-label">CANDIDATE PROFILE</span><span className="status-pill"><span /> In review</span></div>
            <div className="profile-row">
              <div className="avatar-placeholder" aria-hidden="true">A</div>
              <div><strong>Candidate A</strong><span>Backend Developer</span></div>
              <span className="profile-menu" aria-hidden="true">···</span>
            </div>
            <div className="card-rule" />
            <div className="skills-heading"><span>Skills in context</span><span className="micro-label">4 SKILLS</span></div>
            <div className="skill-line"><div className="skill-icon"><Check /></div><div className="skill-copy"><strong>Node.js</strong></div><span className="skill-tag skill-tag-document">Document-supported</span></div>
            <div className="skill-line"><div className="skill-icon"><Check /></div><div className="skill-copy"><strong>Express</strong></div><span className="skill-tag skill-tag-self">Self-reported</span></div>
            <div className="skill-line"><div className="skill-icon"><Check /></div><div className="skill-copy"><strong>MongoDB</strong></div><span className="skill-tag skill-tag-document">Document-supported</span></div>
            <div className="skill-line skill-gap"><div className="gap-icon">?</div><div className="skill-copy"><strong>REST APIs</strong></div><span className="needs-pill">Needs evidence</span></div>
            <div className="review-stamp"><span className="review-check"><Check /></span><span><strong>Reviewed by JobCred</strong><small>Human review included</small></span><ShieldCheck className="review-shield" aria-hidden="true" /></div>
            <div className="card-foot"><span>Not a hiring recommendation</span></div>
          </div>
          <span className="illustrative-label">Illustrative example</span>
        </div>
        <div className="visual-caption"><span className="caption-line" />Skills, considered in context</div>
      </div>
    </section>
  )
}
