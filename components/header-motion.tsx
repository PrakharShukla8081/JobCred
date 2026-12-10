'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react'

export function HeaderMotion({ children }: { children: ReactNode }) {
  const { scrollY } = useScroll()
  const reduceMotion = useReducedMotion()
  const prefersReducedMotion = reduceMotion || (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [scrolled, setScrolled] = useState(false)
  const scrolledRef = useRef(false)

  useMotionValueEvent(scrollY, 'change', (value) => {
    const next = value > 20
    if (next !== scrolledRef.current) {
      scrolledRef.current = next
      setScrolled(next)
    }
  })

  useEffect(() => {
    const next = scrollY.get() > 20
    scrolledRef.current = next
    setScrolled(next)
  }, [scrollY])

  return (
    <motion.header
      animate={{
        backdropFilter: scrolled ? 'blur(8px)' : 'blur(0px)',
        boxShadow: scrolled ? '0 6px 24px rgba(16, 33, 59, 0.08)' : '0 0 0 rgba(16, 33, 59, 0)',
      }}
      className={`site-header${scrolled ? ' is-scrolled' : ''}`}
      id="top"
      transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: 'easeOut' }}
    >
      {children}
    </motion.header>
  )
}
