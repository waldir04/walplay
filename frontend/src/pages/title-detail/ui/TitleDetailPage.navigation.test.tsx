import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  MOVIE_ID,
  collectionEnvelope,
  creditsEnvelope,
  detailEnvelope,
  similarEnvelope,
} from '@/test/fixtures/detail'
import { installMatchMediaMock } from '@/test/matchMedia'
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

const capabilities = { trailer: false, availability: false, personalLists: true }

beforeEach(() => {
  installMatchMediaMock(false)
  vi.mocked(fetchDetail).mockReset().mockResolvedValue(detailEnvelope())
  vi.mocked(fetchCredits).mockReset().mockResolvedValue(creditsEnvelope())
  vi.mocked(fetchSimilar).mockReset().mockResolvedValue(similarEnvelope())
  vi.mocked(fetchCollection).mockReset().mockResolvedValue(collectionEnvelope())
})

const renderMovie = () =>
  renderWithProviders(<TitleDetailPage capabilities={capabilities} />, {
    initialEntries: [`/browse/movies/title/${MOVIE_ID}`],
  })

describe('detail page section navigation', () => {
  it('renders one labeled navigation derived from rendered sections', async () => {
    await renderMovie()
    const nav = await screen.findByRole('navigation', { name: 'Sections on this page' })
    const labels = within(nav)
      .getAllByRole('link')
      .map((link) => link.textContent)
    expect(labels).toEqual(['Overview', 'Cast', 'Similar titles', 'Collection'])
  })

  it('activates a section without changing the address or history and moves focus', async () => {
    const user = userEvent.setup()
    const scrollIntoView = vi.fn()
    HTMLElement.prototype.scrollIntoView = scrollIntoView
    const historyLength = window.history.length
    const address = `${window.location.pathname}${window.location.search}${window.location.hash}`
    const { container } = await renderMovie()
    await screen.findByRole('heading', { level: 1, name: 'Fight Club' })

    await user.click(await screen.findByRole('link', { name: 'Cast' }))

    expect(document.activeElement).toBe(document.getElementById('cast'))
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start', behavior: 'smooth' })
    expect(`${window.location.pathname}${window.location.search}${window.location.hash}`).toBe(
      address
    )
    expect(window.history.length).toBe(historyLength)
    expect(
      within(screen.getByRole('navigation')).getByRole('link', { name: 'Cast' })
    ).toHaveAttribute('aria-current', 'location')
    expect(container.querySelectorAll('[aria-current="location"]')).toHaveLength(1)

    window.dispatchEvent(new Event('scroll'))
    await waitFor(() => {
      expect(
        within(screen.getByRole('navigation')).getByRole('link', { name: 'Cast' })
      ).toHaveAttribute('aria-current', 'location')
      expect(container.querySelectorAll('[aria-current="location"]')).toHaveLength(1)
    })
    expect(window.location.hash).toBe('')
  })

  it('shows a localized back-to-top control only while the section navigation is stuck', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
    const user = userEvent.setup()
    await renderMovie()
    await screen.findByRole('heading', { level: 1, name: 'Fight Club' })
    const nav = await screen.findByRole('navigation', { name: 'Sections on this page' })

    expect(screen.queryByRole('button', { name: 'Back to top' })).toBeNull()

    Object.defineProperty(window, 'scrollY', { configurable: true, value: 100 })
    nav.getBoundingClientRect = () =>
      ({
        top: 0,
        height: 44,
        width: 320,
        left: 0,
        right: 320,
        bottom: 44,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect
    window.dispatchEvent(new Event('scroll'))

    const button = await screen.findByRole('button', { name: 'Back to top' })
    await user.click(button)

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
    expect(document.activeElement).toBe(document.getElementById('page-heading'))

    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 })
    window.dispatchEvent(new Event('scroll'))

    await waitFor(() => expect(screen.queryByRole('button', { name: 'Back to top' })).toBeNull())
  })

  it('does not push or replace history when a section is activated', async () => {
    const pushState = vi.spyOn(window.history, 'pushState')
    const replaceState = vi.spyOn(window.history, 'replaceState')
    await renderMovie()
    await screen.findByRole('heading', { level: 1, name: 'Fight Club' })

    await userEvent.click(await screen.findByRole('link', { name: 'Similar titles' }))

    expect(pushState).not.toHaveBeenCalled()
    expect(replaceState).not.toHaveBeenCalled()
  })

  it('keeps the return action as a visible text link with a decorative arrow', async () => {
    await renderMovie()
    await screen.findByRole('heading', { level: 1, name: 'Fight Club' })
    const back = screen.getByRole('link', { name: 'Return to the catalog' })
    expect(back).toBeVisible()
    expect(back.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(back.className).toContain('text-text-muted')
  })

  it('keeps an active item while scrolling without announcing scroll changes', async () => {
    const { container } = await renderMovie()
    await screen.findByRole('heading', { level: 1, name: 'Fight Club' })
    await waitFor(() => expect(screen.getAllByRole('link').length).toBeGreaterThan(0))

    window.dispatchEvent(new Event('scroll'))

    await waitFor(() => {
      const current = container.querySelectorAll('[aria-current="location"]')
      expect(current).toHaveLength(1)
    })
    expect(container.textContent).not.toMatch(/Moved to/)
  })
})
