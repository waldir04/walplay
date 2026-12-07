import { screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { movieItem, pageEnvelope } from '@/test/fixtures/catalog'
import { renderWithProviders } from '@/test/renderWithProviders'
import { runAxe } from '@/test/axe'

import { CatalogCategoryPage } from './CatalogCategoryPage'

vi.mock('@/entities/catalog/api/catalogClient', () => ({
  createCatalogClient: vi.fn(),
  getCatalogClient: vi.fn(),
  fetchCapabilities: vi.fn(),
  fetchSectionPage: vi.fn(),
  fetchItem: vi.fn(),
}))

const { fetchSectionPage } = await import('@/entities/catalog/api/catalogClient')

beforeEach(() => {
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 })
  Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 })
  vi.mocked(fetchSectionPage)
    .mockReset()
    .mockResolvedValue(pageEnvelope({ items: [movieItem()], section: 'popular' }))
})

describe('CatalogCategoryPage accessibility', () => {
  it('has no critical or serious violations when loaded', async () => {
    const { container } = await renderWithProviders(<CatalogCategoryPage />, {
      initialEntries: ['/browse/movies/popular'],
    })
    await screen.findByText('Fight Club')
    const results = await runAxe(container)
    expect(results.violations).toHaveLength(0)
  })

  it('keeps one localized 44px back-to-top control and stays axe-clean at the threshold', async () => {
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 800 })
    const { container } = await renderWithProviders(<CatalogCategoryPage />, {
      initialEntries: ['/browse/movies/popular'],
    })
    await screen.findByText('Fight Club')

    const controls = screen.getAllByRole('button', { name: 'Back to top' })
    expect(controls).toHaveLength(1)
    expect(controls[0]?.className).toContain('h-11')
    expect(controls[0]?.className).toContain('w-11')

    const root = container.firstElementChild as HTMLElement
    expect(root.className).not.toMatch(/overflow-x-(auto|scroll)/)
    expect(document.querySelectorAll('[class*="w-["]')).toHaveLength(0)

    const results = await runAxe(container)
    expect(results.violations).toHaveLength(0)
  })
})
