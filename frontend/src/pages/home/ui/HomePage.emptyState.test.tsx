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

describe('HomePage catalog entry while recommendations are disabled', () => {
  it('links to the Browse destination without issuing a popular request', async () => {
    await renderWithProviders(<HomePage />)

    const link = screen.getByRole('link', { name: 'Browse the catalog' })
    expect(link).toHaveAttribute('href', '/browse')
    expect(fetchSectionPage).not.toHaveBeenCalled()
  })

  it('adds no other catalog functionality or recommendation controls', async () => {
    await renderWithProviders(<HomePage />)

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getAllByRole('link')).toHaveLength(1)
    expect(screen.queryByRole('region')).not.toBeInTheDocument()
  })
})
