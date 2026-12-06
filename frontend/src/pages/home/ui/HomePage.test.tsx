import { screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { renderWithProviders } from '@/test/renderWithProviders'

import { HomePage } from './HomePage'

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
    recommendationsEnabled: false,
  }),
  getApiBaseUrl: () => 'http://localhost:4000',
}))

const { fetchSectionPage } = await import('@/entities/catalog/api/catalogClient')

beforeEach(() => {
  vi.mocked(fetchSectionPage).mockReset()
  window.localStorage.clear()
})

describe('HomePage disabled composition', () => {
  it('keeps one heading, the tagline, and a working catalog entry without recommendation surfaces', async () => {
    await renderWithProviders(<HomePage />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Welcome to Walplay' })
    ).toBeInTheDocument()
    expect(
      screen.getByText('A calm place to discover films and series worth your time.')
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Start browsing' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Browse the catalog' })).toHaveAttribute(
      'href',
      '/browse'
    )

    expect(screen.queryByRole('region')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'How recommendations work' })
    ).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /movies|tv shows/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'TMDB' })).not.toBeInTheDocument()
  })

  it('exposes a focusable page heading for route focus management', async () => {
    await renderWithProviders(<HomePage />)

    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toHaveAttribute('tabindex', '-1')
    expect(heading.id).toBe('page-heading')
  })

  it('contains no fabricated entertainment content', async () => {
    const { container } = await renderWithProviders(<HomePage />)

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getAllByRole('link')).toHaveLength(1)
    expect(container.querySelectorAll('img, picture, video')).toHaveLength(0)
    expect(container.textContent).not.toMatch(/\b(?:rating|watch now|availability)\b/i)
  })
})
