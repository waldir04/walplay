import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { i18n } from '@/app/i18n'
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

const expectNoRawKeys = (): void => {
  expect(document.body.textContent).not.toMatch(/recommendations\./)
}

beforeEach(() => {
  vi.mocked(fetchSectionPage).mockReset()
  window.localStorage.clear()
})

describe('RecommendationArea localization', () => {
  it('renders every Walplay-owned area string in English', async () => {
    vi.mocked(fetchSectionPage).mockResolvedValue(
      pageEnvelope({ items: [movieItem()], section: 'popular' })
    )
    const user = userEvent.setup()
    await renderWithProviders(<HomePage />)

    const region = await screen.findByRole('region', { name: 'Popular now, Movies' })
    expect(
      within(region).getByRole('heading', { level: 2, name: 'Popular now, Movies' })
    ).toBeInTheDocument()
    expect(screen.getByText('Based on provider popularity, not personalized')).toBeInTheDocument()
    expect(within(region).getByRole('link', { name: 'See all' })).toHaveAttribute(
      'href',
      '/browse/movies/popular'
    )
    expect(
      within(region).getByRole('button', { name: 'How recommendations work' })
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Movies' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'TV shows' })).toBeInTheDocument()
    await waitFor(() =>
      expect(document.querySelector('[aria-live="polite"]')?.textContent).toBe(
        'Popular suggestions updated.'
      )
    )
    expectNoRawKeys()

    await user.click(screen.getByRole('button', { name: 'How recommendations work' }))
    const dialog = screen.getByRole('dialog', { name: 'How recommendations work' })
    expect(dialog).toHaveAccessibleDescription(
      'How these titles are chosen and what data Walplay uses.'
    )
    expect(dialog).toHaveTextContent(
      'Walplay does not apply AI or machine learning to your activity and does not create a separate visitor profile.'
    )
    expect(dialog).toHaveTextContent(
      'Walplay does not use the titles you saved to choose these suggestions.'
    )
    expect(screen.getByRole('button', { name: 'Close the explanation' })).toBeInTheDocument()
    expectNoRawKeys()
  })

  it('renders all Walplay copy in Spanish while provider titles stay as supplied', async () => {
    vi.mocked(fetchSectionPage).mockResolvedValue(
      pageEnvelope({ items: [movieItem()], section: 'popular' })
    )
    const user = userEvent.setup()
    await renderWithProviders(<HomePage />, { locale: 'es' })

    const region = await screen.findByRole('region', { name: 'Popular ahora, Películas' })
    expect(
      within(region).getByRole('heading', { level: 2, name: 'Popular ahora, Películas' })
    ).toBeInTheDocument()
    expect(
      screen.getByText('Según la popularidad del proveedor, no personalizado')
    ).toBeInTheDocument()
    expect(within(region).getByRole('link', { name: 'Ver todos' })).toHaveAttribute(
      'href',
      '/browse/movies/popular'
    )
    expect(
      screen.getByRole('button', { name: 'Cómo funcionan las recomendaciones' })
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Películas' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    expect(screen.getByRole('button', { name: 'Series' })).toBeInTheDocument()
    expect(screen.getByText('Fight Club')).toBeInTheDocument()
    await waitFor(() =>
      expect(document.querySelector('[aria-live="polite"]')?.textContent).toBe(
        'Sugerencias populares actualizadas.'
      )
    )
    expectNoRawKeys()

    await user.click(screen.getByRole('button', { name: 'Cómo funcionan las recomendaciones' }))
    const dialog = screen.getByRole('dialog', {
      name: 'Cómo funcionan las recomendaciones',
    })
    expect(dialog).toHaveAccessibleDescription(
      'Cómo se eligen estos títulos y qué datos usa Walplay.'
    )
    expect(
      screen.getByText('Walplay no usa los títulos que guardaste para elegir estas sugerencias.')
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cerrar la explicación' })).toBeInTheDocument()
    expectNoRawKeys()
  })

  it('localizes empty and error actions in Spanish', async () => {
    vi.mocked(fetchSectionPage).mockResolvedValue(pageEnvelope({ items: [], section: 'popular' }))
    const empty = await renderWithProviders(<HomePage />, { locale: 'es' })
    const message = await screen.findByText('No hay sugerencias disponibles ahora')
    const panel = message.closest('[role="status"]') as HTMLElement
    expect(within(panel).getByRole('link', { name: 'Explorar el catálogo' })).toBeInTheDocument()
    expect(within(panel).getByRole('link', { name: 'Buscar títulos' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Ver todos' })).not.toBeInTheDocument()
    expectNoRawKeys()
    empty.unmount()

    vi.mocked(fetchSectionPage).mockRejectedValue(new CatalogApiError('CATALOG_RATE_LIMITED', 429))
    await renderWithProviders(<HomePage />, { locale: 'es' })
    expect(
      await screen.findByText('Las sugerencias están limitadas temporalmente')
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Volver a intentar' })).toBeInTheDocument()
    expectNoRawKeys()
  })

  it('keeps the active media scope and refetches it once when the language changes', async () => {
    vi.mocked(fetchSectionPage).mockResolvedValue(
      pageEnvelope({ items: [movieItem()], section: 'popular' })
    )
    const user = userEvent.setup()
    await renderWithProviders(<HomePage />)
    await screen.findByRole('heading', { level: 2, name: 'Popular now, Movies' })

    await user.click(screen.getByRole('button', { name: 'TV shows' }))
    await screen.findByRole('heading', { level: 2, name: 'Popular now, TV shows' })
    const requestsBefore = vi.mocked(fetchSectionPage).mock.calls.length

    await act(async () => {
      await i18n.changeLanguage('es')
    })

    expect(await screen.findByRole('button', { name: 'Series' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    expect(fetchSectionPage).toHaveBeenCalledTimes(requestsBefore + 1)
    expect(fetchSectionPage).toHaveBeenLastCalledWith(
      expect.objectContaining({ mediaType: 'tv', language: 'es' })
    )
    expect(
      screen.getByRole('heading', { level: 2, name: 'Popular ahora, Series' })
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver todos' })).toHaveAttribute(
      'href',
      '/browse/tv-shows/popular'
    )
  })
})
