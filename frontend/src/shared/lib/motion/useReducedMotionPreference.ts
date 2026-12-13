import { useEffect, useState } from 'react'

import { prefersReducedMotion } from '@/shared/lib/useSectionNavigation'

/**
 * Live reduced-motion preference. Runtime changes update state without reload,
 * matching the CSS media variants.
 */
export const useReducedMotionPreference = (): boolean => {
  const [reduced, setReduced] = useState(prefersReducedMotion)

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined
    }
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handleChange = (): void => setReduced(mediaQuery.matches)
    handleChange()
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  return reduced
}
