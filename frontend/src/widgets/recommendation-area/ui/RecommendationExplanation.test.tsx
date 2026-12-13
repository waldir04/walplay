import { screen } from '@testing-library/react'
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

const EXPLANATION_PARAGRAPHS = [
  "This section shows the provider's popular titles. It is not personalized.",
  'Walplay does not use the titles you saved to choose these suggestions.',
  'Walplay does not apply AI or machine learning to your activity and does not create a separate visitor profile.',
  'You are browsing as a guest. Personalized recommendations are not available in guest mode.',
  'Your saved lists stay in this browser and may be lost if you clear browsing data.',
  'You can switch between movies and TV shows and try again if something fails. Guest mode has no personalization controls.',
]

beforeEach(() => {
  vi.mocked(fetchSectionPage).mockReset()
  window.localStorage.clear()
})

describe('RecommendationExplanation disclosure', () => {
  it('shows exactly one trigger in loading, ready, stale, empty, and error states', async () => {
    vi.mocked(fetchSectionPage).mockImplementation(() => new Promise(() => undefined))
    const loading = await renderWithProviders(<HomePage />)
    await screen.findByText('Recommendations are loading')
    expect(screen.getAllByRole('button', { name: 'How recommendations work' })).toHaveLength(1)
    loading.unmount()

    vi.mocked(fetchSectionPage).mockResolvedValue(
      pageEnvelope({ items: [movieItem()], section: 'popular' })
    )
    const ready = await renderWithProviders(<HomePage />)
    await screen.findByRole('heading', { level: 2, name: 'Popular now, Movies' })
    expect(screen.getAllByRole('button', { name: 'How recommendations work' })).toHaveLength(1)
    ready.unmount()

    vi.mocked(fetchSectionPage).mockResolvedValue(
      pageEnvelope({ items: [movieItem()], section: 'popular', stale: true })
    )
    const stale = await renderWithProviders(<HomePage />)
    await screen.findByText('These suggestions were loaded earlier and may not be current.')
    expect(screen.getAllByRole('button', { name: 'How recommendations work' })).toHaveLength(1)
    stale.unmount()

    vi.mocked(fetchSectionPage).mockResolvedValue(pageEnvelope({ items: [], section: 'popular' }))
    const empty = await renderWithProviders(<HomePage />)
    await screen.findByText('No suggestions are available right now')
    expect(screen.getAllByRole('button', { name: 'How recommendations work' })).toHaveLength(1)
    empty.unmount()

    vi.mocked(fetchSectionPage).mockRejectedValue(new CatalogApiError('CATALOG_TIMEOUT', 504))
    await renderWithProviders(<HomePage />)
    await screen.findByRole('alert')
    expect(screen.getAllByRole('button', { name: 'How recommendations work' })).toHaveLength(1)
  })

  it('keeps the complete explanation closed until the trigger opens the named dialog', async () => {
    vi.mocked(fetchSectionPage).mockResolvedValue(
      pageEnvelope({ items: [movieItem()], section: 'popular' })
    )
    const user = userEvent.setup()
    await renderWithProviders(<HomePage />)
    await screen.findByRole('heading', { level: 2, name: 'Popular now, Movies' })

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    for (const paragraph of EXPLANATION_PARAGRAPHS) {
      expect(screen.queryByText(paragraph)).not.toBeInTheDocument()
    }

    await user.click(screen.getByRole('button', { name: 'How recommendations work' }))

    const dialog = screen.getByRole('dialog', { name: 'How recommendations work' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAccessibleDescription(
      'How these titles are chosen and what data Walplay uses.'
    )
    expect(
      screen.getByText('How these titles are chosen and what data Walplay uses.').className
    ).toContain('sr-only')
    for (const paragraph of EXPLANATION_PARAGRAPHS) {
      expect(screen.getByText(paragraph)).toBeInTheDocument()
    }
  })

  it('moves focus into the dialog and keeps Tab and Shift+Tab contained', async () => {
    vi.mocked(fetchSectionPage).mockResolvedValue(
      pageEnvelope({ items: [movieItem()], section: 'popular' })
    )
    const user = userEvent.setup()
    await renderWithProviders(<HomePage />)
    const trigger = await screen.findByRole('button', { name: 'How recommendations work' })

    await user.click(trigger)

    const close = screen.getByRole('button', { name: 'Close the explanation' })
    expect(close).toHaveFocus()

    await user.tab()
    expect(close).toHaveFocus()

    await user.tab({ shift: true })
    expect(close).toHaveFocus()
  })

  it('closes with Escape and the close control, restoring focus to the trigger', async () => {
    vi.mocked(fetchSectionPage).mockResolvedValue(
      pageEnvelope({ items: [movieItem()], section: 'popular' })
    )
    const user = userEvent.setup()
    await renderWithProviders(<HomePage />)
    const trigger = await screen.findByRole('button', { name: 'How recommendations work' })

    await user.click(trigger)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()

    await user.click(trigger)
    await user.click(screen.getByRole('button', { name: 'Close the explanation' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('localizes the trigger, dialog, close label, and body in Spanish with no raw keys', async () => {
    vi.mocked(fetchSectionPage).mockResolvedValue(
      pageEnvelope({ items: [movieItem()], section: 'popular' })
    )
    const user = userEvent.setup()
    await renderWithProviders(<HomePage />, { locale: 'es' })

    const trigger = await screen.findByRole('button', {
      name: 'Cómo funcionan las recomendaciones',
    })
    await user.click(trigger)

    const dialog = screen.getByRole('dialog', { name: 'Cómo funcionan las recomendaciones' })
    expect(dialog).toHaveAccessibleDescription(
      'Cómo se eligen estos títulos y qué datos usa Walplay.'
    )
    expect(
      screen.getByText('Cómo se eligen estos títulos y qué datos usa Walplay.').className
    ).toContain('sr-only')
    expect(screen.getByRole('button', { name: 'Cerrar la explicación' })).toBeInTheDocument()
    expect(
      screen.getByText('Walplay no usa los títulos que guardaste para elegir estas sugerencias.')
    ).toBeInTheDocument()
    expect(document.body.textContent).not.toMatch(/recommendations\./)
  })
})
