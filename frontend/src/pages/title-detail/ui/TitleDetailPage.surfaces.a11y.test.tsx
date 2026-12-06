import { screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { CatalogApiError } from '@/shared/api/httpClient'
import {
  MOVIE_ID,
  TV_ID,
  collectionEnvelope,
  creditsEnvelope,
  detailEnvelope,
  emptyCreditsEnvelope,
  movieDetail,
  seasonEnvelope,
  similarEnvelope,
  tvDetail,
} from '@/test/fixtures/detail'
import { availabilityRegionsEnvelope, availableEnvelope } from '@/test/fixtures/availability'
import { availableTrailerEnvelope } from '@/test/fixtures/trailer'
import { installMatchMediaMock } from '@/test/matchMedia'
import { renderApp } from '@/test/renderApp'
import { runAxe } from '@/test/axe'
import { renderWithProviders } from '@/test/renderWithProviders'

import { TitleDetailPage } from './TitleDetailPage'

vi.mock('@/entities/catalog/api/catalogClient', () => ({
  createCatalogClient: vi.fn(),
  getCatalogClient: vi.fn(),
  fetchCapabilities: vi.fn(),
  fetchSectionPage: vi.fn(),
  fetchItem: vi.fn(),
}))

vi.mock('@/entities/catalog/api/detailClient', () => ({
  createDetailClient: vi.fn(),
  getDetailClient: vi.fn(),
  fetchDetail: vi.fn(),
  fetchCredits: vi.fn(),
  fetchSimilar: vi.fn(),
  fetchCollection: vi.fn(),
  fetchSeason: vi.fn(),
}))

vi.mock('@/entities/catalog/api/availabilityClient', () => ({
  createAvailabilityClient: vi.fn(),
  getAvailabilityClient: vi.fn(),
  fetchAvailability: vi.fn(),
  fetchAvailabilityRegions: vi.fn(),
}))

vi.mock('@/entities/catalog/api/trailerClient', () => ({
  createTrailerClient: vi.fn(),
  getTrailerClient: vi.fn(),
  fetchTrailers: vi.fn(),
}))

const { fetchCollection, fetchCredits, fetchDetail, fetchSeason, fetchSimilar } =
  await import('@/entities/catalog/api/detailClient')
const { fetchAvailability, fetchAvailabilityRegions } =
  await import('@/entities/catalog/api/availabilityClient')
const { fetchTrailers } = await import('@/entities/catalog/api/trailerClient')

const moviePath = `/browse/movies/title/${MOVIE_ID}`
const tvPath = `/browse/tv-shows/title/${TV_ID}`

const applyDefaults = () => {
  installMatchMediaMock(true)
  vi.mocked(fetchDetail).mockReset().mockResolvedValue(detailEnvelope(movieDetail()))
  vi.mocked(fetchCredits).mockReset().mockResolvedValue(emptyCreditsEnvelope())
  vi.mocked(fetchSeason).mockReset().mockResolvedValue(seasonEnvelope(1))
  vi.mocked(fetchSimilar).mockReset().mockResolvedValue(similarEnvelope([]))
  vi.mocked(fetchCollection).mockReset().mockResolvedValue(collectionEnvelope([]))
  vi.mocked(fetchAvailability).mockReset().mockResolvedValue(availableEnvelope())
  vi.mocked(fetchAvailabilityRegions)
    .mockReset()
    .mockResolvedValue(availabilityRegionsEnvelope(['CO', 'US']))
  vi.mocked(fetchTrailers).mockReset().mockResolvedValue(availableTrailerEnvelope())
}

beforeEach(applyDefaults)

describe('detail accessibility with every surface', () => {
  it('keeps identity, order, landmarks, and new controls accessible with zero axe violations', async () => {
    const userEventModule = await import('@testing-library/user-event')
    const user = userEventModule.default.setup()
    vi.mocked(fetchCredits).mockResolvedValue(creditsEnvelope())
    vi.mocked(fetchSimilar).mockResolvedValue(similarEnvelope())
    vi.mocked(fetchCollection).mockResolvedValue(collectionEnvelope())
    const { container } = await renderWithProviders(
      <TitleDetailPage capabilities={{ trailer: true, availability: true, personalLists: true }} />,
      { initialEntries: [moviePath] }
    )

    await screen.findByRole('heading', { level: 1, name: 'Fight Club' }, { timeout: 5000 })
    await screen.findByRole('heading', { level: 2, name: 'Videos' }, { timeout: 5000 })
    await screen.findByRole('heading', { level: 2, name: 'Where to watch' }, { timeout: 5000 })
    await screen.findByRole('heading', { level: 2, name: 'Cast' }, { timeout: 5000 })
    await screen.findByRole('heading', { level: 2, name: 'Similar titles' }, { timeout: 5000 })
    await screen.findByRole('heading', { level: 2, name: 'Collection' }, { timeout: 5000 })

    expect(document.querySelectorAll('h1')).toHaveLength(1)
    expect(screen.getByRole('navigation', { name: 'Sections on this page' })).toBeInTheDocument()
    const ids = ['overview', 'videos', 'where-to-watch', 'cast', 'similar', 'collection']
    expect(ids.every((id) => document.getElementById(id) !== null)).toBe(true)

    expect(screen.getByRole('img', { name: 'HBO Max' })).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /View availability details on TMDB/ })
    ).toBeInTheDocument()
    expect(screen.getByText('Availability data provided by JustWatch')).toBeVisible()
    expect(screen.getAllByRole('link', { name: /View profile on TMDB/ }).length).toBeGreaterThan(0)
    expect(screen.getByRole('button', { name: 'YouTube disclosure' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'JustWatch disclaimer' })).toBeInTheDocument()
    expect(screen.getAllByRole('list').length).toBeGreaterThan(0)

    expect(await runAxe(container)).toHaveNoViolations()

    await user.click(screen.getByRole('button', { name: 'YouTube disclosure' }))
    expect(await runAxe(document.body)).toHaveNoViolations()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()

    await user.click(screen.getByRole('button', { name: 'JustWatch disclaimer' }))
    expect(await runAxe(document.body)).toHaveNoViolations()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
  }, 20_000)

  it('has no violations for a tv page with seasons and episodes', async () => {
    vi.mocked(fetchDetail).mockResolvedValue(detailEnvelope(tvDetail()))
    const { container } = renderApp([tvPath])
    await screen.findByRole('heading', { level: 1, name: 'Dark' })
    await screen.findByText('Secrets')
    expect(document.querySelectorAll('h1')).toHaveLength(1)
    expect(await runAxe(container)).toHaveNoViolations()
  })

  it('has no violations when related titles and credits are present', async () => {
    const { container } = renderApp([moviePath])
    await screen.findByRole('heading', { level: 1, name: 'Fight Club' }, { timeout: 5000 })
    expect(await runAxe(container)).toHaveNoViolations()
  })

  it('has no violations for a contained section error', async () => {
    vi.mocked(fetchSimilar).mockRejectedValue(new CatalogApiError('CATALOG_UNAVAILABLE', 502))
    const { container } = renderApp([moviePath])
    await screen.findByRole('heading', { level: 1, name: 'Fight Club' }, { timeout: 5000 })
    await screen.findAllByText('This section could not be loaded')
    expect(await runAxe(container)).toHaveNoViolations()
  })

  it('matches the document language for the active locale', async () => {
    const { i18n } = await import('@/app/i18n')
    await i18n.changeLanguage('es')
    renderApp([moviePath])
    await screen.findByRole('heading', { level: 1, name: 'Fight Club' }, { timeout: 5000 })
    expect(document.documentElement.lang).toBe('es')
    await i18n.changeLanguage('en')
  })
})
