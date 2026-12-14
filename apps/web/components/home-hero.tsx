'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { ArrowDownRight, ArrowUpRight, Check, ShieldCheck } from 'lucide-react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { gsap, useGSAP } from '@/lib/gsap'

const reviewerNote = 'Evidence supports backend experience. Explore API depth in conversation.'

export function HomeHero() {
  const heroRef = useRef<HTMLElement>(null)
  const finePointer = useRef(false)
  const [expressDocumentSupported, setExpressDocumentSupported] = useState(false)
  const [typedReviewerNote, setTypedReviewerNote] = useState(reviewerNote)
  const reduceMotion = useReducedMotion()
  const rotateXValue = useMotionValue(0)
  const rotateYValue = useMotionValue(0)
  const rotateX = useSpring(rotateXValue, { stiffness: 180, damping: 22 })
  const rotateY = useSpring(rotateYValue, { stiffness: 180, damping: 22 })

  useEffect(() => {
    const desktopMotion = window.matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)')
    const desktopFinePointer = window.matchMedia('(min-width: 1024px) and (pointer: fine)')

    function updateMotionSupport() {
      finePointer.current = desktopMotion.matches && desktopFinePointer.matches
      if (!desktopMotion.matches) {
        setExpressDocumentSupported(true)
        setTypedReviewerNote(reviewerNote)
      }
    }

    updateMotionSupport()
    desktopMotion.addEventListener('change', updateMotionSupport)
    desktopFinePointer.addEventListener('change', updateMotionSupport)

    return () => {
      desktopMotion.removeEventListener('change', updateMotionSupport)
      desktopFinePointer.removeEventListener('change', updateMotionSupport)
    }
  }, [])

  function handleCardPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!finePointer.current || reduceMotion) return

    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - 0.5
    const y = (event.clientY - bounds.top) / bounds.height - 0.5
    rotateXValue.set(-y * 8)
    rotateYValue.set(x * 8)
  }

  useGSAP(() => {
    const hero = heroRef.current
    if (!hero) return

    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference) and (min-width: 1024px)', () => {
      const description = hero.querySelector<HTMLElement>('.hero-description')
      const footnote = hero.querySelector<HTMLElement>('.hero-footnote')
      const actions = gsap.utils.toArray<HTMLElement>('.hero-actions a', hero)
      const card = hero.querySelector<HTMLElement>('.evidence-card-wrap')
      const skillRows = gsap.utils.toArray<HTMLElement>('.skill-line', hero)
      const statusTags = gsap.utils.toArray<HTMLElement>('.status-pill, .skill-tag, .needs-pill', hero)
      const reviewerNoteElement = hero.querySelector<HTMLElement>('.hero-reviewer-note')
      const reviewedBadge = hero.querySelector<HTMLElement>('.review-stamp')

      if (!description || !footnote || !actions.length || !card || !reviewerNoteElement || !reviewedBadge) return

      const targets = [
        description,
        footnote,
        ...actions,
        card,
        ...skillRows,
        ...statusTags,
        reviewerNoteElement,
        reviewedBadge,
      ]
      const timeline = gsap.timeline({ defaults: { ease: 'power2.out' } })
      const typingProgress = { value: 0 }
      const safetyTimer = window.setTimeout(() => {
        timeline.kill()
        gsap.set(targets, { clearProps: 'opacity,visibility,transform' })
      }, 8000)

      timeline
        .set(targets, { autoAlpha: 0, y: 12 })
        .to([description, footnote], { autoAlpha: 1, y: 0, duration: 0.36 })
        .to(actions, { autoAlpha: 1, y: 0, duration: 0.34, stagger: 0.08 })
        .to(card, { autoAlpha: 1, y: 0, duration: 0.42 })
        .to(skillRows, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.08 })
        .to(statusTags, { autoAlpha: 1, y: 0, duration: 0.24, stagger: 0.06 })
        .call(() => setExpressDocumentSupported(true))
        .to({}, { duration: 0.28 })
        .to(reviewerNoteElement, { autoAlpha: 1, y: 0, duration: 0.1 })
        .call(() => setTypedReviewerNote(''))
        .to(typingProgress, {
          value: 1,
          duration: reviewerNote.length * 0.03,
          ease: 'none',
          onUpdate: () => {
            setTypedReviewerNote(reviewerNote.slice(0, Math.floor(typingProgress.value * reviewerNote.length)))
          },
        })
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
        <div className="hero-actions"><Link className="button button-primary" href="/contact#contact-form">Discuss a hiring pilot<ArrowUpRight className="motion-arrow-up-right" aria-hidden="true" /></Link><Link className="button button-text" href="/candidates">Explore career development<ArrowDownRight className="motion-arrow-down-right" aria-hidden="true" /></Link></div>
        <div className="hero-footnote"><span className="footnote-rule" />Not a job portal. A clearer way to understand potential.</div>
      </div>
      <div className="evidence-visual" aria-label="Illustrative candidate evidence card">
        <div className="visual-orbit orbit-one" />
        <div className="visual-orbit orbit-two" />
        <div className="orbit-node node-one" /><div className="orbit-node node-two" /><div className="orbit-node node-three" />
        <div className="evidence-card-wrap">
          <motion.div
            className="evidence-card-tilt"
            style={{ rotateX, rotateY }}
            onPointerMove={handleCardPointerMove}
            onPointerLeave={() => {
              rotateXValue.set(0)
              rotateYValue.set(0)
            }}
          >
          <div className="evidence-card">
            <div className="evidence-card-top"><span className="micro-label">CANDIDATE PROFILE</span><span className="status-pill"><span /> Reviewed</span></div>
            <div className="profile-row">
              <div className="avatar-placeholder" aria-hidden="true">A</div>
              <div><strong>Candidate A</strong><span>Backend Developer</span></div>
              <span className="profile-menu" aria-hidden="true">···</span>
            </div>
            <div className="card-rule" />
            <div className="skills-heading"><span>Skills in context</span><span className="micro-label">4 SKILLS</span></div>
            <div className="skill-line"><div className="skill-icon"><Check /></div><div className="skill-copy"><strong>Node.js</strong></div><span className="skill-tag skill-tag-document">Document-supported</span></div>
            <div className="skill-line"><div className="skill-icon"><Check /></div><div className="skill-copy"><strong>Express</strong></div><span className={`skill-tag skill-tag-transition ${expressDocumentSupported ? 'skill-tag-document is-document-supported' : 'skill-tag-self'}`} aria-hidden="true"><span className="skill-tag-label skill-tag-label-self">Self-reported</span><span className="skill-tag-label skill-tag-label-document">Document-supported</span></span><span className="visually-hidden">{expressDocumentSupported ? 'Document-supported' : 'Self-reported'}</span></div>
            <div className="skill-line"><div className="skill-icon"><Check /></div><div className="skill-copy"><strong>MongoDB</strong></div><span className="skill-tag skill-tag-document">Document-supported</span></div>
            <div className="skill-line skill-gap"><div className="gap-icon">?</div><div className="skill-copy"><strong>REST APIs</strong></div><span className="needs-pill">Needs evidence</span></div>
            <p className="hero-reviewer-note" aria-hidden="true">{typedReviewerNote}</p>
            <span className="visually-hidden">{reviewerNote}</span>
            <div className="review-stamp"><span className="review-check"><Check /></span><span><strong>Reviewed by JobCred</strong><small>Human review included</small></span><ShieldCheck className="review-shield" aria-hidden="true" /></div>
            <div className="card-foot"><span>Not a hiring recommendation</span></div>
          </div>
          </motion.div>
          <span className="illustrative-label">Illustrative example</span>
        </div>
        <div className="visual-caption"><span className="caption-line" />Skills, considered in context</div>
      </div>
    </section>
  )
}
