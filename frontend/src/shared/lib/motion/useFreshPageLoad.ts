import { useLayoutEffect, useState } from 'react'

import { prefersReducedMotion } from '@/shared/lib/useSectionNavigation'

let heroConsumed = false

/** Test-only helper mirroring a full page reload. */
export const resetFreshPageLoad = (): void => {
  heroConsumed = false
}

const navigationType = (): string => {
  if (typeof performance === 'undefined' || typeof performance.getEntriesByType !== 'function') {
    return 'navigate'
  }
  const entry = performance.getEntriesByType('navigation')[0] as
    PerformanceNavigationTiming | undefined
  return entry?.type ?? 'navigate'
}

const isEligible = (): boolean => {
  if (heroConsumed || prefersReducedMotion()) {
    return false
  }
  if (typeof window !== 'undefined' && window.location.hash.length > 0) {
    return false
  }
  if (typeof window !== 'undefined' && window.scrollY !== 0) {
    return false
  }
  return navigationType() !== 'back_forward'
}

/**
 * True only for a fresh navigate/reload at the top of the page. The module flag
 * is consumed when the sequence starts so in-app route re-entry cannot replay.
 */
export const useFreshPageLoad = (): boolean => {
  const [eligible] = useState(isEligible)

  useLayoutEffect(() => {
    if (eligible) {
      heroConsumed = true
    }
  }, [eligible])

  return eligible
}
