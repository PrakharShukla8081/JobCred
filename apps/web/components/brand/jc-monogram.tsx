'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'motion/react'

export function JcMonogram({ className }: { className?: string }) {
  const markRef = useRef<SVGSVGElement>(null)
  const isInView = useInView(markRef, { once: true, amount: 0.05 })
  const [drawEnabled, setDrawEnabled] = useState(false)

  useEffect(() => {
    const motionQuery = window.matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)')
    const updateDrawPreference = () => setDrawEnabled(motionQuery.matches)

    updateDrawPreference()
    motionQuery.addEventListener('change', updateDrawPreference)
    return () => motionQuery.removeEventListener('change', updateDrawPreference)
  }, [])

  return (
    <motion.svg
      ref={markRef}
      viewBox="0 0 220 140"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <motion.path
        key={drawEnabled ? 'draw' : 'static'}
        d="M44 24 V76 C44 96 64 108 82 95 L103 77 C103 49 122 24 149 24 C177 24 194 51 185 78 C177 104 147 115 122 101"
        initial={drawEnabled ? { pathLength: 0 } : false}
        animate={{ pathLength: drawEnabled ? (isInView ? 1 : 0) : 1 }}
        transition={drawEnabled ? { duration: 1.2, ease: 'easeInOut' } : { duration: 0 }}
        fill="none"
        stroke="currentColor"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <motion.circle
        cx="44"
        cy="24"
        r="8"
        initial={drawEnabled ? { opacity: 0 } : false}
        animate={{ opacity: drawEnabled ? (isInView ? 1 : 0) : 1 }}
        transition={drawEnabled ? { duration: 0.2 } : { duration: 0 }}
        fill="#0C988C"
      />
      <motion.circle
        cx="122"
        cy="101"
        r="8"
        initial={drawEnabled ? { opacity: 0 } : false}
        animate={{ opacity: drawEnabled ? (isInView ? 1 : 0) : 1 }}
        transition={drawEnabled ? { duration: 0.2, delay: 1 } : { duration: 0 }}
        fill="#0C988C"
      />
    </motion.svg>
  )
}
