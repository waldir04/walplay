import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { installMatchMediaMock } from '@/test/matchMedia'

import { useChangePop } from './useChangePop'

describe('useChangePop', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('never pops on mount', () => {
    const { result } = renderHook(() => useChangePop(true))
    expect(result.current).toBe(false)
  })

  it('pops once when the boolean changes and then rests', () => {
    const { result, rerender } = renderHook(({ value }) => useChangePop(value), {
      initialProps: { value: false },
    })

    rerender({ value: true })
    expect(result.current).toBe(true)

    act(() => {
      vi.advanceTimersByTime(150)
    })
    expect(result.current).toBe(false)

    rerender({ value: true })
    expect(result.current).toBe(false)
  })

  it('does not pop on unrelated re-renders', () => {
    const { result, rerender } = renderHook(({ value }) => useChangePop(value), {
      initialProps: { value: false },
    })

    rerender({ value: false })
    rerender({ value: false })
    expect(result.current).toBe(false)
  })

  it('never pops under reduced motion', () => {
    installMatchMediaMock(true)
    const { result, rerender } = renderHook(({ value }) => useChangePop(value), {
      initialProps: { value: false },
    })

    rerender({ value: true })
    expect(result.current).toBe(false)
  })
})
