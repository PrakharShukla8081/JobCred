'use client'

import { useEffect, useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'motion/react'

export function Spotlight() {
  const spotlightRef = useRef<HTMLDivElement>(null)
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const x = useSpring(pointerX, { stiffness: 150, damping: 26, mass: 0.35 })
  const y = useSpring(pointerY, { stiffness: 150, damping: 26, mass: 0.35 })

  useEffect(() => {
    const spotlightElement = spotlightRef.current
    if (!spotlightElement) return
    const sectionElement = spotlightElement.closest<HTMLElement>('.closing-section')
    if (!sectionElement) return
    const spotlight = spotlightElement!
    const section = sectionElement!

    const media = window.matchMedia(
      '(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    )
    let enabled = false

    function handlePointerMove(event: PointerEvent) {
      const bounds = section.getBoundingClientRect()
      pointerX.set(event.clientX - bounds.left)
      pointerY.set(event.clientY - bounds.top)
      spotlight.classList.add('is-active')
    }

    function handlePointerLeave() {
      spotlight.classList.remove('is-active')
    }

    function syncPointerTracking() {
      if (enabled === media.matches) return
      enabled = media.matches

      if (enabled) {
        section.addEventListener('pointermove', handlePointerMove)
        section.addEventListener('pointerleave', handlePointerLeave)
      } else {
        section.removeEventListener('pointermove', handlePointerMove)
        section.removeEventListener('pointerleave', handlePointerLeave)
        spotlight.classList.remove('is-active')
      }
    }

    syncPointerTracking()
    media.addEventListener('change', syncPointerTracking)

    return () => {
      media.removeEventListener('change', syncPointerTracking)
      section.removeEventListener('pointermove', handlePointerMove)
      section.removeEventListener('pointerleave', handlePointerLeave)
    }
  }, [pointerX, pointerY])

  return <motion.div aria-hidden="true" className="closing-spotlight" ref={spotlightRef} style={{ x, y }} />
}
