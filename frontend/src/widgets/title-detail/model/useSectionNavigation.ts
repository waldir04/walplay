import { useCallback, useEffect, useMemo, useState } from 'react'

import { scrollToTarget } from '@/shared/lib/scrollToTarget'

import { DETAIL_SECTION_IDS } from './detailSections'
import type { DetailSectionId } from './detailSections'

const FALLBACK_SECTION_ID: DetailSectionId = 'overview'
const END_TOLERANCE_PX = 2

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

  const navRef = useCallback((element: HTMLElement | null) => {
    setNavElement(element)
  }, [])

  const setActiveId = useCallback((id: DetailSectionId) => {
    setActiveIdState((current) => (current === id ? current : id))
  }, [])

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

    const update = (): void => {
      const threshold = navHeight + 1
      const positions: SectionPosition[] = []
      for (const id of stableIds) {
        const element = document.getElementById(id)
        if (element === null) {
          continue
        }
        positions.push({ id, top: element.getBoundingClientRect().top })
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

    const schedule =
      typeof window.requestAnimationFrame === 'function'
        ? window.requestAnimationFrame.bind(window)
        : (callback: FrameRequestCallback): number =>
            window.setTimeout(() => callback(performance.now()), 16)
    const cancel =
      typeof window.cancelAnimationFrame === 'function'
        ? window.cancelAnimationFrame.bind(window)
        : window.clearTimeout.bind(window)

    const onScroll = (): void => {
      if (frame !== null) {
        return
      }
      frame = schedule(() => {
        frame = null
        update()
      })
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame !== null) {
        cancel(frame)
      }
    }
  }, [navHeight, stableIds])

  const activate = useCallback(
    (id: DetailSectionId) => {
      setActiveId(id)
    },
    [setActiveId]
  )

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
