import { act, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { installMatchMediaMock } from '@/test/matchMedia'
import { renderApp } from '@/test/renderApp'

import { resetFreshPageLoad } from '@/shared/lib/motion/useFreshPageLoad'

const navEntry = (type: string): void => {
  vi.spyOn(performance, 'getEntriesByType').mockReturnValue([
    { type } as unknown as PerformanceEntry,
  ])
}

const setScrollY = (value: number): void => {
  Object.defineProperty(window, 'scrollY', { configurable: true, value })
}

const expectStaticHome = async (): Promise<void> => {
  const rendered = renderApp(['/'])
  await screen.findByRole('heading', { level: 1, name: 'Welcome to Walplay' })
  expect(rendered.container.querySelector('[data-hero]')).toBeNull()
  rendered.unmount()
}

describe('HomePage hero sequence', () => {
  beforeEach(() => {
    resetFreshPageLoad()
    installMatchMediaMock(false)
    window.location.hash = ''
    setScrollY(0)
    navEntry('navigate')
  })

  afterEach(() => {
    ;(performance.getEntriesByType as unknown as { mockRestore?: () => void }).mockRestore?.()
    window.location.hash = ''
    setScrollY(0)
  })

  it('plays once on a fresh top-of-page load and never on route re-entry', async () => {
    const { container, router } = renderApp(['/'])
    await screen.findByRole('heading', { level: 1, name: 'Welcome to Walplay' })

    expect(container.querySelector('[data-hero="playing"]')).not.toBeNull()
    expect(container.querySelectorAll('[data-hero-item]').length).toBeGreaterThan(0)
    expect(container.querySelector('header [data-hero-item]')).toBeNull()
    expect(container.querySelector('[data-route-transition]')).toBeNull()

    act(() => void router.navigate('/settings'))
    await screen.findByRole('heading', { level: 1, name: 'Settings' })
    act(() => void router.navigate('/'))
    await screen.findByRole('heading', { level: 1, name: 'Welcome to Walplay' })

    expect(container.querySelector('[data-hero]')).toBeNull()
  })

  it('replays once after a manual reload at the top', async () => {
    const first = renderApp(['/'])
    await screen.findByRole('heading', { level: 1, name: 'Welcome to Walplay' })
    expect(first.container.querySelector('[data-hero="playing"]')).not.toBeNull()
    first.unmount()

    resetFreshPageLoad()
    const second = renderApp(['/'])
    await screen.findByRole('heading', { level: 1, name: 'Welcome to Walplay' })
    expect(second.container.querySelector('[data-hero="playing"]')).not.toBeNull()
  })

  it('shows the final state for history restore, hash, reduced motion, and non-top scroll', async () => {
    navEntry('back_forward')
    await expectStaticHome()

    resetFreshPageLoad()
    navEntry('navigate')
    window.location.hash = '#overview'
    await expectStaticHome()

    resetFreshPageLoad()
    window.location.hash = ''
    installMatchMediaMock(true)
    await expectStaticHome()

    resetFreshPageLoad()
    installMatchMediaMock(false)
    setScrollY(120)
    await expectStaticHome()
  })
})
