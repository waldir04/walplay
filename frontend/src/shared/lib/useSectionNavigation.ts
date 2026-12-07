import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { scrollToTarget } from '@/shared/lib/scrollToTarget'

const END_TOLERANCE_PX = 2

/**
 * Bounded no-scroll window used to settle an activation scroll when the browser
 * does not emit `scrollend`. Long enough to survive intermediate frames and
 * short enough that a manual scroll is not held hostage.
 */
export const SECTION_NAVIGATION_SETTLE_MS = 180

const SCROLL_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  ' ',
  'Spacebar',
])

export interface SectionNavigationOptions<T extends string> {
  readonly ids: readonly T[]
  /** Active id used when no section is rendered. */
  readonly fallbackId: T
  /** Canonical order used to pick the nearest section when the active id disappears. */
  readonly order?: readonly T[]
  /** Changing this value resets the active section to the first rendered id. */
  readonly resetKey?: string | number
}

export interface SectionNavigation<T extends string> {
  readonly activeId: T
  readonly navHeight: number
  /** True once the page has scrolled and the sticky navigation is pinned to the top. */
  readonly isStuck: boolean
  readonly navRef: (element: HTMLElement | null) => void
  readonly setActiveId: (id: T) => void
}

interface SectionPosition<T extends string> {
  readonly id: T
  readonly top: number
}

const scrollMarginInsetFor = (element: HTMLElement | null): number => {
  if (
    element === null ||
    typeof window === 'undefined' ||
    typeof window.getComputedStyle !== 'function'
  ) {
    return 0
  }
  const raw = window.getComputedStyle(element).scrollMarginTop
  const parsed = Number.parseFloat(raw)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
}

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Tracks the current in-page section and measures the sticky navigation height.
 * Generic over the section identity so detail and Browse surfaces can share the
 * same behavior without sharing their domain types.
 */
export const useSectionNavigation = <T extends string>({
  ids,
  fallbackId,
  order,
  resetKey,
}: SectionNavigationOptions<T>): SectionNavigation<T> => {
  const idKey = ids.join('|')
  const stableIds = useMemo(() => idKey.split('|').filter(Boolean) as T[], [idKey])
  const orderKey = (order ?? ids).join('|')
  const stableOrder = useMemo(() => orderKey.split('|').filter(Boolean) as T[], [orderKey])

  const [activeId, setActiveIdState] = useState<T>(() => stableIds[0] ?? fallbackId)
  const [navHeight, setNavHeight] = useState(0)
  const [navElement, setNavElement] = useState<HTMLElement | null>(null)
  const [isStuck, setIsStuckState] = useState(false)

  const pendingRef = useRef<T | null>(null)
  const settleTimerRef = useRef<number | null>(null)
  const applyObservedRef = useRef<(() => void) | null>(null)

  const navRef = useCallback((element: HTMLElement | null) => {
    setNavElement(element)
  }, [])

  const clearSettleTimer = useCallback(() => {
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current)
      settleTimerRef.current = null
    }
  }, [])

  const settle = useCallback(() => {
    clearSettleTimer()
    if (pendingRef.current === null) {
      return
    }
    pendingRef.current = null
    applyObservedRef.current?.()
  }, [clearSettleTimer])

  const scheduleSettle = useCallback(() => {
    clearSettleTimer()
    settleTimerRef.current = window.setTimeout(settle, SECTION_NAVIGATION_SETTLE_MS)
  }, [clearSettleTimer, settle])

  const activate = useCallback(
    (id: T) => {
      pendingRef.current = id
      setActiveIdState((current) => (current === id ? current : id))
      scheduleSettle()
    },
    [scheduleSettle]
  )

  useEffect(() => {
    if (stableIds.length === 0) {
      setActiveIdState(fallbackId)
      return
    }
    if (!stableIds.includes(activeId)) {
      const activeOrder = stableOrder.indexOf(activeId)
      const nearest =
        stableIds.find((id) => stableOrder.indexOf(id) >= activeOrder) ??
        stableIds[stableIds.length - 1] ??
        fallbackId
      setActiveIdState(nearest)
    }
  }, [activeId, fallbackId, stableIds, stableOrder])

  useEffect(() => {
    if (pendingRef.current !== null && !stableIds.includes(pendingRef.current)) {
      pendingRef.current = null
      clearSettleTimer()
    }
  }, [clearSettleTimer, stableIds])

  const resetKeyRef = useRef(resetKey)
  useEffect(() => {
    if (resetKey === resetKeyRef.current) {
      return
    }
    resetKeyRef.current = resetKey
    pendingRef.current = null
    clearSettleTimer()
    setActiveIdState(stableIds[0] ?? fallbackId)
  }, [clearSettleTimer, fallbackId, resetKey, stableIds])

  useEffect(() => {
    const element = navElement
    if (element === null) {
      return undefined
    }
    const measure = (): void => {
      setNavHeight(element.getBoundingClientRect().height)
    }
    measure()
    if (typeof ResizeObserver === 'undefined') {
      return undefined
    }
    const observer = new ResizeObserver(() => measure())
    observer.observe(element)
    return () => observer.disconnect()
  }, [navElement])

  useEffect(() => {
    if (stableIds.length === 0) {
      setIsStuckState(false)
      return undefined
    }

    let frame: number | null = null
    const firstSection = document.getElementById(stableIds[0] ?? '')
    const scrollMarginInset = scrollMarginInsetFor(firstSection)

    const applyObserved = (): void => {
      const navRect = navElement?.getBoundingClientRect()
      const nextStuck = window.scrollY > 0 && navRect !== undefined && navRect.top <= 1
      setIsStuckState((current) => (current === nextStuck ? current : nextStuck))

      if (pendingRef.current !== null) {
        return
      }
      const threshold = navHeight + scrollMarginInset + 1
      const positions: SectionPosition<T>[] = []
      for (const id of stableIds) {
        const sectionElement = document.getElementById(id)
        if (sectionElement === null) {
          continue
        }
        positions.push({ id, top: sectionElement.getBoundingClientRect().top })
      }

      if (positions.length === 0) {
        return
      }

      let next = positions[0]?.id ?? stableIds[0] ?? fallbackId
      for (const position of positions) {
        if (position.top <= threshold) {
          next = position.id
        } else {
          break
        }
      }

      const documentElement = document.documentElement
      const atDocumentEnd =
        window.innerHeight + window.scrollY >= documentElement.scrollHeight - END_TOLERANCE_PX
      if (atDocumentEnd) {
        next = positions[positions.length - 1]?.id ?? next
      }

      setActiveIdState((current) => (current === next ? current : next))
    }

    applyObservedRef.current = applyObserved

    const schedule =
      typeof window.requestAnimationFrame === 'function'
        ? window.requestAnimationFrame.bind(window)
        : (callback: FrameRequestCallback): number =>
            window.setTimeout(() => callback(performance.now()), 16)
    const cancel =
      typeof window.cancelAnimationFrame === 'function'
        ? window.cancelAnimationFrame.bind(window)
        : window.clearTimeout.bind(window)

    const scheduleApply = (): void => {
      if (frame !== null) {
        return
      }
      frame = schedule(() => {
        frame = null
        applyObserved()
      })
    }

    const onScroll = (): void => {
      if (pendingRef.current !== null) {
        scheduleSettle()
        return
      }
      scheduleApply()
    }

    const onSettle = (): void => {
      settle()
    }

    const cancelPending = (): void => {
      if (pendingRef.current === null) {
        return
      }
      pendingRef.current = null
      clearSettleTimer()
      scheduleApply()
    }

    const onKeyDown = (event: KeyboardEvent): void => {
      if (SCROLL_KEYS.has(event.key)) {
        cancelPending()
      }
    }

    applyObserved()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('scrollend', onSettle)
    window.addEventListener('wheel', cancelPending, { passive: true })
    window.addEventListener('touchstart', cancelPending, { passive: true })
    window.addEventListener('keydown', onKeyDown)
    return () => {
      applyObservedRef.current = null
      clearSettleTimer()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('scrollend', onSettle)
      window.removeEventListener('wheel', cancelPending)
      window.removeEventListener('touchstart', cancelPending)
      window.removeEventListener('keydown', onKeyDown)
      if (frame !== null) {
        cancel(frame)
      }
    }
  }, [clearSettleTimer, fallbackId, navElement, navHeight, scheduleSettle, settle, stableIds])

  return {
    activeId,
    navHeight,
    isStuck,
    navRef,
    setActiveId: activate,
  }
}

/**
 * Scrolls to a rendered section and moves focus to it without touching history.
 * Exposed separately so navigation controls stay presentational and testable.
 */
export const activateSection = (id: string): void => {
  scrollToTarget(document.getElementById(id), { focus: true })
}
