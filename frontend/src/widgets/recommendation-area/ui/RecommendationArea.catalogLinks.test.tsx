import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { HomePage } from '@/pages/home'
import { CatalogApiError } from '@/shared/api/httpClient'
import { movieItem, pageEnvelope } from '@/test/fixtures/catalog'
import { renderWithProviders } from '@/test/renderWithProviders'

vi.mock('@/entities/catalog/api/catalogClient', () => ({
  createCatalogClient: vi.fn(),
  getCatalogClient: vi.fn(),
  fetchCapabilities: vi.fn(),
  fetchSectionPage: vi.fn(),
  fetchItem: vi.fn(),
  fetchSearchPage: vi.fn(),
}))

vi.mock('@/shared/config/env', () => ({
  getAppConfig: () => ({
    environmentName: 'local',
    applicationVersion: '0.0.0',
    apiBaseUrl: 'http://localhost:4000',
    availabilityEnabled: false,
    trailersEnabled: false,
    recommendationsEnabled: true,
  }),
  getApiBaseUrl: () => 'http://localhost:4000',
}))

const { fetchSectionPage } = await import('@/entities/catalog/api/catalogClient')

beforeEach(() => {
  vi.mocked(fetchSectionPage).mockReset()
  window.localStorage.clear()
})

describe('RecommendationArea catalog links', () => {
  it('shows the header popular link for the active scope and one lower catalog link when ready', async () => {
    vi.mocked(fetchSectionPage).mockResolvedValue(
      pageEnvelope({ items: [movieItem()], section: 'popular' })
    )
    const user = userEvent.setup()
    await renderWithProviders(<HomePage />)

    const region = await screen.findByRole('region', { name: 'Popular now, Movies' })
    const heading = within(region).getByRole('heading', { level: 2, name: 'Popular now, Movies' })
    const headerLink = within(region).getByRole('link', { name: 'See all' })
    expect(headerLink).toHaveAttribute('href', '/browse/movies/popular')
    expect(heading.nextElementSibling).toBe(headerLink)
    const trigger = within(region).getByRole('button', { name: 'How recommendations work' })
    expect(headerLink.compareDocumentPosition(trigger) & Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(
      0
    )

    const lowerLink = within(region).getByRole('link', { name: 'Browse the catalog' })
    expect(lowerLink).toHaveAttribute('href', '/browse')
    expect(within(region).getAllByRole('link', { name: 'Browse the catalog' })).toHaveLength(1)

    headerLink.focus()
    expect(headerLink).toHaveFocus()
    lowerLink.focus()
    expect(lowerLink).toHaveFocus()

    await user.click(screen.getByRole('button', { name: 'TV shows' }))
    await screen.findByRole('heading', { level: 2, name: 'Popular now, TV shows' })

    expect(screen.getByRole('link', { name: 'See all' })).toHaveAttribute(
      'href',
      '/browse/tv-shows/popular'
    )
    expect(screen.getByRole('link', { name: 'Browse the catalog' })).toHaveAttribute(
      'href',
      '/browse'
    )
  })

  it('keeps both links when the data is stale', async () => {
    vi.mocked(fetchSectionPage).mockResolvedValue(
      pageEnvelope({ items: [movieItem()], section: 'popular', stale: true })
    )
    await renderWithProviders(<HomePage />)

    const region = await screen.findByRole('region', { name: 'Popular now, Movies' })
    expect(within(region).getByRole('link', { name: 'See all' })).toHaveAttribute(
      'href',
      '/browse/movies/popular'
    )
    expect(within(region).getByRole('link', { name: 'Browse the catalog' })).toHaveAttribute(
      'href',
      '/browse'
    )
  })

  it('shows only the lower catalog link while loading', async () => {
    vi.mocked(fetchSectionPage).mockImplementation(() => new Promise(() => undefined))
    await renderWithProviders(<HomePage />)

    const region = await screen.findByRole('region', { name: 'Popular now, Movies' })
    expect(within(region).queryByRole('link', { name: 'See all' })).toBeNull()
    const lowerLink = within(region).getByRole('link', { name: 'Browse the catalog' })
    expect(lowerLink).toHaveAttribute('href', '/browse')
  })

  it('adds no duplicate lower link in the empty state', async () => {
    vi.mocked(fetchSectionPage).mockResolvedValue(pageEnvelope({ items: [], section: 'popular' }))
    await renderWithProviders(<HomePage />)

    const panel = (await screen.findByText('No suggestions are available right now')).closest(
      '[role="status"]'
    ) as HTMLElement
    expect(screen.queryByRole('link', { name: 'See all' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Browse the catalog' })).toHaveLength(1)
    expect(within(panel).getByRole('link', { name: 'Browse the catalog' })).toHaveAttribute(
      'href',
      '/browse'
    )
  })

  it('adds no duplicate lower link in the error state', async () => {
    vi.mocked(fetchSectionPage).mockRejectedValue(new CatalogApiError('CATALOG_UNAVAILABLE', 502))
    await renderWithProviders(<HomePage />)

    const alert = await screen.findByRole('alert')
    expect(screen.queryByRole('link', { name: 'See all' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Browse the catalog' })).toHaveLength(1)
    expect(within(alert).getByRole('link', { name: 'Browse the catalog' })).toHaveAttribute(
      'href',
      '/browse'
    )
  })
})
