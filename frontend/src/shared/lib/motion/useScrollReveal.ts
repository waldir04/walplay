import { useLayoutEffect, useRef, useState } from 'react'
import { useReducedMotionPreference } from './useReducedMotionPreference'

import { consumeRevealKey, isRevealKeyConsumed } from './revealRegistry'

export type RevealState = 'idle' | 'armed' | 'revealed' | 'skipped'

export interface UseScrollRevealOptions {
  readonly revealKey: string
  readonly disabled?: boolean
}

export interface UseScrollRevealResult<T extends HTMLElement> {
  readonly state: RevealState
  readonly setNode: (node: T | null) => void
}

const navigationType = (): string => {
  if (typeof performance === 'undefined' || typeof performance.getEntriesByType !== 'function') {
    return 'navigate'
  }
  const entry = performance.getEntriesByType('navigation')[0] as
    PerformanceNavigationTiming | undefined
  return entry?.type ?? 'navigate'
}

const hasHashTarget = (): boolean =>
  typeof window !== 'undefined' && window.location.hash.length > 0

/**
 * Arms below-the-fold content after layout and reveals it once per page load.
 * Already-visible content, hash destinations, history restores, reduced motion,
 * missing observers, disabled surfaces, and consumed keys render the final state
 * immediately and consume the key so nothing replays.
 */
export const useScrollReveal = <T extends HTMLElement>({
  revealKey,
  disabled = false,
}: UseScrollRevealOptions): UseScrollRevealResult<T> => {
  const [state, setState] = useState<RevealState>('idle')
  const nodeRef = useRef<T | null>(null)
  const reducedMotion = useReducedMotionPreference()

  useLayoutEffect(() => {
    const node = nodeRef.current
    if (node === null) {
      return undefined
    }

    const skip = (): void => {
      consumeRevealKey(revealKey)
      setState('skipped')
    }

    if (disabled || reducedMotion || hasHashTarget() || navigationType() === 'back_forward') {
      skip()
      return undefined
    }
    if (typeof IntersectionObserver === 'undefined') {
      skip()
      return undefined
    }
    if (isRevealKeyConsumed(revealKey)) {
      skip()
      return undefined
    }

    const rect = node.getBoundingClientRect()
    const viewportHeight = typeof window === 'undefined' ? 0 : window.innerHeight
    if (rect.top < viewportHeight) {
      skip()
      return undefined
    }

    setState('armed')
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        consumeRevealKey(revealKey)
        setState('revealed')
        observer.disconnect()
      }
    })
    observer.observe(node)

    return () => observer.disconnect()
  }, [disabled, reducedMotion, revealKey])

  return {
    state,
    setNode: (node: T | null) => {
      nodeRef.current = node
    },
  }
}
