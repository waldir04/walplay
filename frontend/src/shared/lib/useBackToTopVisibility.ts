import { useEffect, useState } from 'react'

/**
 * Scalar one-viewport rule for incremental lists. Distinct from the
 * pinned-navigation `isStuck` rule used by Browse and title detail.
 */
const computeVisible = (): boolean =>
  typeof window !== 'undefined' && window.scrollY >= window.innerHeight

/**
 * Reports whether the document is scrolled at least one viewport deep.
 * Scroll and resize events are coalesced into one animation frame and React
 * state is written only when the boolean changes.
 */
export const useBackToTopVisibility = (): boolean => {
  const [visible, setVisible] = useState(computeVisible)

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined
    }

    let frame: number | null = null

    const evaluate = (): void => {
      frame = null
      const next = computeVisible()
      setVisible((previous) => (previous === next ? previous : next))
    }

    const schedule = (): void => {
      if (frame === null) {
        frame = window.requestAnimationFrame(evaluate)
      }
    }

    evaluate()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)

    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame !== null) {
        window.cancelAnimationFrame(frame)
      }
    }
  }, [])

  return visible
}
