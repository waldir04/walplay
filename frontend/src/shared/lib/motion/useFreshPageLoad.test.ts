import { renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { installMatchMediaMock } from '@/test/matchMedia'

import { resetFreshPageLoad, useFreshPageLoad } from './useFreshPageLoad'

const navEntry = (type: string): void => {
  vi.spyOn(performance, 'getEntriesByType').mockReturnValue([
    { type } as unknown as PerformanceEntry,
  ])
}

const setScrollY = (value: number): void => {
  Object.defineProperty(window, 'scrollY', { configurable: true, value })
}

describe('useFreshPageLoad', () => {
  beforeEach(() => {
    resetFreshPageLoad()
    installMatchMediaMock(false)
    window.location.hash = ''
    setScrollY(0)
  })

  afterEach(() => {
    ;(performance.getEntriesByType as unknown as { mockRestore?: () => void }).mockRestore?.()
    window.location.hash = ''
    setScrollY(0)
  })

  it('is eligible for a fresh navigate at the top and consumes the flag', () => {
    navEntry('navigate')
    const first = renderHook(() => useFreshPageLoad())
    expect(first.result.current).toBe(true)
    first.unmount()

    const second = renderHook(() => useFreshPageLoad())
    expect(second.result.current).toBe(false)
  })

  it('is eligible after a manual reload at the top', () => {
    resetFreshPageLoad()
    navEntry('reload')
    const { result } = renderHook(() => useFreshPageLoad())
    expect(result.current).toBe(true)
  })

  it('is not eligible for history restore, hash, non-top scroll, or reduced motion', () => {
    navEntry('back_forward')
    expect(renderHook(() => useFreshPageLoad()).result.current).toBe(false)

    resetFreshPageLoad()
    navEntry('navigate')
    window.location.hash = '#overview'
    expect(renderHook(() => useFreshPageLoad()).result.current).toBe(false)

    resetFreshPageLoad()
    window.location.hash = ''
    setScrollY(120)
    expect(renderHook(() => useFreshPageLoad()).result.current).toBe(false)

    resetFreshPageLoad()
    setScrollY(0)
    installMatchMediaMock(true)
    expect(renderHook(() => useFreshPageLoad()).result.current).toBe(false)
  })
})
