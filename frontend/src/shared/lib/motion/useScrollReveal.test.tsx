import { act, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { installMatchMediaMock, setMatchMediaMatches } from '@/test/matchMedia'
import { renderWithProviders } from '@/test/renderWithProviders'

import { resetRevealRegistry } from './revealRegistry'
import { useScrollReveal } from './useScrollReveal'

class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = []
  readonly callback: IntersectionObserverCallback
  observed: Element | null = null

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback
    MockIntersectionObserver.instances.push(this)
  }

  observe(element: Element): void {
    this.observed = element
  }

  disconnect(): void {
    this.observed = null
  }

  unobserve(): void {}

  takeRecords(): IntersectionObserverEntry[] {
    return []
  }

  trigger(isIntersecting: boolean): void {
    this.callback(
      [{ isIntersecting } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver
    )
  }
}

const Probe = ({ revealKey, disabled }: { revealKey: string; disabled?: boolean }) => {
  const { state, setNode } = useScrollReveal<HTMLDivElement>({ revealKey, disabled })
  return <div ref={setNode} data-testid="probe" data-state={state} />
}

const state = () => screen.getByTestId('probe').getAttribute('data-state')

describe('useScrollReveal', () => {
  beforeEach(() => {
    resetRevealRegistry()
    MockIntersectionObserver.instances = []
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      top: 2000,
      bottom: 2200,
      left: 0,
      right: 100,
      width: 100,
      height: 200,
      x: 0,
      y: 2000,
      toJSON: () => ({}),
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    ;(performance.getEntriesByType as unknown as { mockRestore?: () => void }).mockRestore?.()
    ;(
      HTMLElement.prototype.getBoundingClientRect as unknown as { mockRestore?: () => void }
    ).mockRestore?.()
    window.location.hash = ''
  })

  it('moves from idle to armed and reveals once on intersection', async () => {
    await renderWithProviders(<Probe revealKey="browse:movie:trending" />)

    expect(state()).toBe('armed')
    expect(MockIntersectionObserver.instances).toHaveLength(1)

    act(() => MockIntersectionObserver.instances[0]?.trigger(true))
    expect(state()).toBe('revealed')
    expect(MockIntersectionObserver.instances[0]?.observed).toBeNull()
  })

  it('does not replay on remount within the page load', async () => {
    const first = await renderWithProviders(<Probe revealKey="search-results" />)
    act(() => MockIntersectionObserver.instances[0]?.trigger(true))
    expect(state()).toBe('revealed')
    first.unmount()

    await renderWithProviders(<Probe revealKey="search-results" />)
    expect(state()).toBe('skipped')
    expect(MockIntersectionObserver.instances).toHaveLength(1)
  })

  it('skips reduced motion, hash targets, history restore, and disabled surfaces', async () => {
    installMatchMediaMock(true)
    const reduced = await renderWithProviders(<Probe revealKey="reduced" />)
    expect(state()).toBe('skipped')
    reduced.unmount()

    installMatchMediaMock(false)
    window.location.hash = '#overview'
    const hash = await renderWithProviders(<Probe revealKey="hash" />)
    expect(state()).toBe('skipped')
    hash.unmount()
    window.location.hash = ''

    vi.spyOn(performance, 'getEntriesByType').mockReturnValue([
      { type: 'back_forward' } as unknown as PerformanceEntry,
    ])
    const restored = await renderWithProviders(<Probe revealKey="history" />)
    expect(state()).toBe('skipped')
    restored.unmount()
    ;(performance.getEntriesByType as unknown as { mockRestore?: () => void }).mockRestore?.()

    await renderWithProviders(<Probe revealKey="disabled" disabled />)
    expect(state()).toBe('skipped')
  })

  it('skips already-visible content and missing observers', async () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      top: 10,
      bottom: 210,
      left: 0,
      right: 100,
      width: 100,
      height: 200,
      x: 0,
      y: 10,
      toJSON: () => ({}),
    })
    const visible = await renderWithProviders(<Probe revealKey="visible" />)
    expect(state()).toBe('skipped')
    visible.unmount()

    vi.unstubAllGlobals()
    vi.stubGlobal('IntersectionObserver', undefined)
    await renderWithProviders(<Probe revealKey="no-observer" />)
    expect(state()).toBe('skipped')
  })

  it('delivers the final state when reduced motion turns on at runtime', async () => {
    installMatchMediaMock(false)
    await renderWithProviders(<Probe revealKey="runtime" />)
    expect(state()).toBe('armed')

    act(() => setMatchMediaMatches(true))
    expect(state()).toBe('skipped')
  })
})
