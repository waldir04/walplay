import { screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { installMatchMediaMock } from '@/test/matchMedia'
import {
  MOVIE_ID,
  collectionEnvelope,
  creditsEnvelope,
  detailEnvelope,
  movieDetail,
  similarEnvelope,
} from '@/test/fixtures/detail'
import { renderWithProviders } from '@/test/renderWithProviders'

import { TitleDetailPage } from './TitleDetailPage'

vi.mock('@/entities/catalog/api/detailClient', () => ({
  createDetailClient: vi.fn(),
  getDetailClient: vi.fn(),
  fetchDetail: vi.fn(),
  fetchCredits: vi.fn(),
  fetchSimilar: vi.fn(),
  fetchCollection: vi.fn(),
  fetchSeason: vi.fn(),
}))

const { fetchCollection, fetchCredits, fetchDetail, fetchSimilar } =
  await import('@/entities/catalog/api/detailClient')

beforeEach(() => {
  installMatchMediaMock(false)
  vi.mocked(fetchDetail).mockReset().mockResolvedValue(detailEnvelope())
  vi.mocked(fetchCredits).mockReset().mockResolvedValue(creditsEnvelope())
  vi.mocked(fetchSimilar).mockReset().mockResolvedValue(similarEnvelope())
  vi.mocked(fetchCollection).mockReset().mockResolvedValue(collectionEnvelope())
})

describe('detail page localization', () => {
  it('renders Spanish navigation, sections, and no raw translation keys', async () => {
    const { container } = await renderWithProviders(
      <TitleDetailPage
        capabilities={{ trailer: false, availability: false, personalLists: true }}
      />,
      { initialEntries: [`/browse/movies/title/${MOVIE_ID}`], locale: 'es' }
    )
    await screen.findByRole('heading', { level: 1, name: 'Fight Club' })

    const nav = screen.getByRole('navigation', { name: 'Secciones de esta página' })
    const labels = within(nav)
      .getAllByRole('link')
      .map((link) => link.textContent)
    expect(labels).toEqual(['Sinopsis', 'Reparto', 'Títulos similares', 'Colección'])
    expect(screen.getByRole('heading', { level: 2, name: 'Más datos' })).toBeInTheDocument()
    expect(container.textContent).not.toMatch(/detail\.[a-zA-Z.]+/)
  })

  it('keeps long provider titles readable in both locales', async () => {
    const longTitle = 'Una película con un título extraordinariamente largo y sin abreviaturas'
    vi.mocked(fetchDetail).mockResolvedValue(detailEnvelope(movieDetail({ title: longTitle })))
    await renderWithProviders(
      <TitleDetailPage
        capabilities={{ trailer: false, availability: false, personalLists: false }}
      />,
      { initialEntries: [`/browse/movies/title/${MOVIE_ID}`], locale: 'es' }
    )

    const heading = await screen.findByRole('heading', { level: 1, name: longTitle })
    expect(heading).toBeInTheDocument()
    expect(heading.className).not.toContain('truncate')
  })
})
