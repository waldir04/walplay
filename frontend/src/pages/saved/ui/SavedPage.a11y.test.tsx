import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { createSavedLibraryStore } from '@/entities/saved-library'
import type { SavedEntry, SavedStorage } from '@/entities/saved-library'
import { CatalogApiError } from '@/shared/api/httpClient'
import { runAxe } from '@/test/axe'
import { SAVED_AT, savedEnvelope, savedEntry } from '@/test/fixtures/saved'
import { renderWithProviders } from '@/test/renderWithProviders'

import { SavedPage } from './SavedPage'

vi.mock('@/entities/catalog/api/catalogClient', () => ({
  createCatalogClient: vi.fn(),
  fetchCapabilities: vi.fn(),
  fetchItem: vi.fn(),
  fetchSearchPage: vi.fn(),
  fetchSectionPage: vi.fn(),
}))

const { fetchItem } = await import('@/entities/catalog/api/catalogClient')

const createStore = (entries: readonly SavedEntry[] = []) => {
  let value: string | null = JSON.stringify(savedEnvelope({ watchlist: [...entries] }))
  const storage: SavedStorage = {
    getItem: () => value,
    setItem: (_key, next) => {
      value = next
    },
    removeItem: () => {
      value = null
    },
  }
  return createSavedLibraryStore({ storage, now: () => SAVED_AT })
}

const criticalOrSerious = (violations: { impact?: string | null }[]): unknown[] =>
  violations.filter(
    (violation) => violation.impact === 'critical' || violation.impact === 'serious'
  )

const setViewport = (scrollY: number): void => {
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 })
  Object.defineProperty(window, 'scrollY', { configurable: true, value: scrollY })
}

beforeEach(() => {
  setViewport(0)
  vi.mocked(fetchItem).mockReset().mockRejectedValue(new CatalogApiError('CATALOG_TIMEOUT', 504))
})

const renderPage = (store: ReturnType<typeof createStore>) =>
  renderWithProviders(<SavedPage store={store} />, { initialEntries: ['/saved/watchlist'] })

describe('SavedPage accessibility', () => {
  it('has no violations in the empty state', async () => {
    const { container } = await renderPage(createStore())
    await screen.findByRole('heading', { level: 2, name: 'Your watchlist is empty' })

    const results = await runAxe(container)
    expect(criticalOrSerious(results.violations)).toEqual([])
    expect(results).toHaveNoViolations()
  })

  it('has no violations in the populated state', async () => {
    const { container } = await renderPage(createStore([savedEntry()]))
    await screen.findByRole('link', { name: 'Fight Club' })

    const results = await runAxe(container)
    expect(criticalOrSerious(results.violations)).toEqual([])
    expect(results).toHaveNoViolations()
  })

  it('exposes 44px membership and back-to-top targets with visible focus', async () => {
    setViewport(800)
    await renderPage(createStore([savedEntry()]))
    await screen.findByRole('link', { name: 'Fight Club' })

    const controls = [
      screen.getByRole('button', { name: 'Remove Fight Club from watchlist' }),
      screen.getByRole('button', { name: 'Add Fight Club to favorites' }),
      screen.getByRole('button', { name: 'Back to top' }),
    ]
    for (const control of controls) {
      expect(control.className).toContain('h-11')
      expect(control.className).toContain('w-11')
      expect(control.className).toContain('focus-visible:outline-2')
      control.focus()
      expect(control).toHaveFocus()
    }
  })

  it('does not steal focus when the control appears or state changes', async () => {
    const user = userEvent.setup()
    await renderPage(createStore([savedEntry()]))
    await screen.findByRole('link', { name: 'Fight Club' })
    const heading = screen.getByRole('heading', { level: 1, name: 'Watchlist' })
    expect(document.activeElement).toBe(heading)

    setViewport(800)
    act(() => window.dispatchEvent(new Event('scroll')))
    const backToTop = await screen.findByRole('button', { name: 'Back to top' })
    expect(backToTop).not.toHaveFocus()
    expect(document.activeElement).toBe(heading)

    const other = screen.getByRole('button', { name: 'Add Fight Club to favorites' })
    await user.click(other)
    await screen.findByText('Fight Club added to favorites.')
    expect(other).toHaveFocus()
  })

  it('has no violations with the icon controls and back-to-top visible', async () => {
    setViewport(800)
    const { container } = await renderPage(createStore([savedEntry()]))
    await screen.findByRole('button', { name: 'Back to top' })

    const results = await runAxe(container)
    expect(criticalOrSerious(results.violations)).toEqual([])
    expect(results).toHaveNoViolations()
  })
})
