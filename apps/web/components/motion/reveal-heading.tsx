'use client'

import { useEffect, useRef } from 'react'
import type { HTMLAttributes, ReactNode } from 'react'
import { animate, inView } from 'motion/react'

type RevealHeadingProps = Omit<HTMLAttributes<HTMLHeadingElement>, 'children'> & {
  as: 'h1' | 'h2'
  children: ReactNode
}

function splitHeadingWords(heading: HTMLHeadingElement) {
  const existingWords = heading.querySelectorAll<HTMLElement>('[data-reveal-word]')
  if (existingWords.length) return Array.from(existingWords)

  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT)
  const textNodes: Text[] = []
  let node: Node | null

  while ((node = walker.nextNode())) {
    if (node.textContent?.trim()) textNodes.push(node as Text)
  }

  for (const textNode of textNodes) {
    const text = textNode.textContent ?? ''
    const fragment = document.createDocumentFragment()
    const wordPattern = /\S+/g
    let cursor = 0
    let match: RegExpExecArray | null

    while ((match = wordPattern.exec(text))) {
      if (match.index > cursor) fragment.append(text.slice(cursor, match.index))

      const word = document.createElement('span')
      word.dataset.revealWord = ''
      word.textContent = match[0]
      fragment.append(word)
      cursor = match.index + match[0].length
    }

    if (cursor < text.length) fragment.append(text.slice(cursor))
    textNode.replaceWith(fragment)
  }

  return Array.from(heading.querySelectorAll<HTMLElement>('[data-reveal-word]'))
}

function groupWordsByLine(words: HTMLElement[]) {
  const lines = new Map<number, HTMLElement[]>()

  for (const word of words) {
    const top = Math.round(word.getBoundingClientRect().top)
    const line = lines.get(top) ?? []
    line.push(word)
    lines.set(top, line)
  }

  return Array.from(lines.values())
}

export function RevealHeading({ as: Heading, children, ...props }: RevealHeadingProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const heading = headingRef.current
    if (
      !heading ||
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return

    const words = splitHeadingWords(heading)
    if (!words.length) return
    const startsBelowViewport = heading.getBoundingClientRect().top >= window.innerHeight

    if (startsBelowViewport) {
      for (const word of words) {
        word.style.opacity = '0'
        word.style.transform = 'translateY(16px)'
      }
    }

    let disposed = false
    let started = false
    let stopObserving = () => {}
    let controls: ReturnType<typeof animate>[] = []

    function clearStyles() {
      for (const word of words) {
        word.style.removeProperty('opacity')
        word.style.removeProperty('transform')
      }
    }

    function startReveal() {
      if (disposed || started) return
      started = true
      stopObserving()

      try {
        controls = groupWordsByLine(words).flatMap((line, lineIndex) =>
          line.map((word) => {
            word.style.opacity = '0'
            word.style.transform = 'translateY(16px)'
            return animate(
              word,
              { opacity: [0, 1], y: [16, 0] },
              { duration: 0.5, delay: lineIndex * 0.08, ease: 'easeOut' },
            )
          }),
        )

        void Promise.all(controls.map((control) => control.finished)).then(
          clearStyles,
          (error: unknown) => {
            if (disposed) return
            clearStyles()
            console.error('A heading reveal failed; the heading was restored to its visible state.', error)
          },
        )
      } catch (error) {
        clearStyles()
        console.error('A heading reveal failed; the heading was restored to its visible state.', error)
      }
    }

    stopObserving = inView(heading, startReveal, { amount: 0.1 })
    if (started) stopObserving()

    return () => {
      disposed = true
      stopObserving()
      controls.forEach((control) => control.stop())
      clearStyles()
    }
  }, [])

  return <Heading ref={headingRef} {...props}>{children}</Heading>
}
