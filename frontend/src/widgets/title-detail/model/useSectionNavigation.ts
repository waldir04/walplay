import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { scrollToTarget } from '@/shared/lib/scrollToTarget'

import { DETAIL_SECTION_IDS } from './detailSections'
import type { DetailSectionId } from './detailSections'

const FALLBACK_SECTION_ID: DetailSectionId = 'overview'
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

export interface SectionNavigationOptions {
  readonly ids: readonly DetailSectionId[]
}

export interface SectionNavigation {
  readonly activeId: DetailSectionId
  readonly navHeight: number
  readonly navRef: (element: HTMLElement | null) => void
  readonly setActiveId: (id: DetailSectionId) => void
}

interface SectionPosition {
  readonly id: DetailSectionId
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

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const useSectionNavigation = ({ ids }: SectionNavigationOptions): SectionNavigation => {
  const idKey = ids.join('|')
  const stableIds = useMemo(() => idKey.split('|').filter(Boolean) as DetailSectionId[], [idKey])

  const [activeId, setActiveIdState] = useState<DetailSectionId>(
    () => stableIds[0] ?? FALLBACK_SECTION_ID
  )
  const [navHeight, setNavHeight] = useState(0)
  const [navElement, setNavElement] = useState<HTMLElement | null>(null)

  const pendingRef = useRef<DetailSectionId | null>(null)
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
    (id: DetailSectionId) => {
      pendingRef.current = id
      setActiveIdState((current) => (current === id ? current : id))
      scheduleSettle()
    },
    [scheduleSettle]
  )

  useEffect(() => {
    if (stableIds.length === 0) {
      setActiveIdState(FALLBACK_SECTION_ID)
      return
    }
    if (!stableIds.includes(activeId)) {
      const activeOrder = DETAIL_SECTION_IDS.indexOf(activeId)
      const nearest =
        stableIds.find((id) => DETAIL_SECTION_IDS.indexOf(id) >= activeOrder) ??
        stableIds[stableIds.length - 1] ??
        FALLBACK_SECTION_ID
      setActiveIdState(nearest)
    }
  }, [activeId, stableIds])

  useEffect(() => {
    if (pendingRef.current !== null && !stableIds.includes(pendingRef.current)) {
      pendingRef.current = null
      clearSettleTimer()
    }
  }, [clearSettleTimer, stableIds])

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
      return undefined
    }

    let frame: number | null = null
    const firstSection = document.getElementById(stableIds[0] ?? '')
    const scrollMarginInset = scrollMarginInsetFor(firstSection)

    const applyObserved = (): void => {
      if (pendingRef.current !== null) {
        return
      }
      const threshold = navHeight + scrollMarginInset + 1
      const positions: SectionPosition[] = []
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

      let next = positions[0]?.id ?? stableIds[0] ?? FALLBACK_SECTION_ID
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
  }, [clearSettleTimer, navHeight, scheduleSettle, settle, stableIds])

  return {
    activeId,
    navHeight,
    navRef,
    setActiveId: activate,
  }
}

/**
 * Scrolls to a rendered section and moves focus to it without touching history.
 * Exposed separately so navigation controls stay presentational and testable.
 */
export const activateDetailSection = (id: DetailSectionId): void => {
  scrollToTarget(document.getElementById(id), { focus: true })
}

export const detailSectionMotionPreference = prefersReducedMotion
