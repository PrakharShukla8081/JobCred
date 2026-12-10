'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { animate, inView, useReducedMotion } from 'motion/react'

const revealSelector = 'main section:not(.hero):not(.process-section)'
const staggerSelector = [
  '.journey-card',
  '.pilot-step',
  '.trust-list > li',
  '.difference-grid > .difference-card',
  '.evidence-types > .evidence-type',
  '.problem-grid > .problem-card',
  '.help-grid > .help-card',
  '.candidate-principles > .candidate-principle',
  '.resource-grid > .resource-card',
].join(',')

function clearMotionStyles(elements: HTMLElement[]) {
  for (const element of elements) {
    element.style.removeProperty('opacity')
    element.style.removeProperty('transform')
  }
}

function revealOnView(trigger: HTMLElement, targets: HTMLElement[], stagger = false) {
  let disposed = false
  let started = false
  let completed = false
  let safetyTimer: number | undefined
  let stopObserving = () => {}
  let controls: ReturnType<typeof animate>[] = []

  function finish(error?: unknown) {
    if (disposed || completed) return
    completed = true
    stopObserving()
    if (safetyTimer !== undefined) window.clearTimeout(safetyTimer)
    controls.forEach((control) => control.stop())
    clearMotionStyles(targets)
    trigger.dataset.motionReveal = 'visible'
    if (error) console.error('A motion reveal failed; content was restored to its visible state.', error)
  }

  function start() {
    if (disposed || started || trigger.dataset.motionReveal === 'visible') return
    started = true
    stopObserving()
    trigger.dataset.motionReveal = 'started'
    if (safetyTimer !== undefined) window.clearTimeout(safetyTimer)

    try {
      controls = []
      targets.forEach((target, index) => {
        controls.push(animate(
          target,
          { opacity: [0, 1], y: [12, 0] },
          { duration: 0.36, delay: stagger ? index * 0.08 : 0, ease: 'easeOut' },
        ))
      })
      safetyTimer = window.setTimeout(() => finish(), 4000)
      void Promise.all(controls.map((control) => control.finished)).then(
        () => finish(),
        (error: unknown) => finish(error),
      )
    } catch (error) {
      finish(error)
    }
  }

  if (trigger.getBoundingClientRect().bottom <= 0) {
    trigger.dataset.motionReveal = 'visible'
    return () => {
      delete trigger.dataset.motionReveal
    }
  }

  stopObserving = inView(trigger, start, { amount: 0.01 })
  if (started) stopObserving()
  if (trigger.getBoundingClientRect().top >= window.innerHeight) {
    for (const target of targets) {
      target.style.opacity = '0'
      target.style.transform = 'translateY(12px)'
    }
    safetyTimer = window.setTimeout(() => finish(), 6000)
  }

  return () => {
    disposed = true
    stopObserving()
    if (safetyTimer !== undefined) window.clearTimeout(safetyTimer)
    controls.forEach((control) => control.stop())
    clearMotionStyles(targets)
    delete trigger.dataset.motionReveal
  }
}

function staggeredChildren(section: HTMLElement) {
  const children = Array.from(section.querySelectorAll<HTMLElement>(staggerSelector))
    .filter((element) => element.closest('section') === section)
  const groups = new Map<HTMLElement, HTMLElement[]>()

  for (const child of children) {
    const parent = child.parentElement
    if (!parent) continue
    const group = groups.get(parent) ?? []
    group.push(child)
    groups.set(parent, group)
  }

  return Array.from(groups.values()).flat()
}

function initializeMotion() {
  if (!('IntersectionObserver' in window)) return () => {}

  const cleanups: Array<() => void> = []
  const sections = document.querySelectorAll<HTMLElement>(revealSelector)
  for (const section of sections) {
    const cards = staggeredChildren(section)
    cleanups.push(revealOnView(section, [section, ...cards], cards.length > 0))
  }

  for (const grid of document.querySelectorAll<HTMLElement>('.process-section .responsibility-grid')) {
    const cards = Array.from(grid.querySelectorAll<HTMLElement>(':scope > .responsibility-card'))
    if (cards.length) cleanups.push(revealOnView(grid, cards, true))
  }

  return () => cleanups.forEach((cleanup) => cleanup())
}

export function MotionEffects() {
  const pathname = usePathname()
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (reduceMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let cleanup = () => {}
    const frame = window.requestAnimationFrame(() => {
      cleanup = initializeMotion()
    })

    return () => {
      window.cancelAnimationFrame(frame)
      cleanup()
    }
  }, [pathname, reduceMotion])

  return null
}
