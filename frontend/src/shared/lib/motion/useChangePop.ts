import { useEffect, useRef, useState } from 'react'
import { useReducedMotionPreference } from './useReducedMotionPreference'

import { readMotionTimeSeconds } from './motionTokens'

/**
 * Returns true for one short pop only when the supplied boolean changes after
 * mount. Initial render, re-renders, pending/data/language updates, and reduced
 * motion never trigger a pop.
 */
export const useChangePop = (value: boolean): boolean => {
  const previous = useRef(value)
  const reducedMotion = useReducedMotionPreference()
  const [popping, setPopping] = useState(false)

  useEffect(() => {
    if (previous.current === value) {
      return undefined
    }
    previous.current = value

    if (reducedMotion) {
      setPopping(false)
      return undefined
    }

    setPopping(true)
    const durationMs = readMotionTimeSeconds('--motion-fast') * 1000
    const timer = window.setTimeout(() => setPopping(false), durationMs)
    return () => window.clearTimeout(timer)
  }, [reducedMotion, value])

  return popping
}
