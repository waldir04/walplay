import { screen, waitFor, within, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { CatalogSectionCapability } from '@/entities/catalog'
import { CatalogApiError } from '@/shared/api/httpClient'
import { CAPABILITIES, movieItem, pageEnvelope, tvItem } from '@/test/fixtures/catalog'
import { installMatchMediaMock } from '@/test/matchMedia'
import { renderApp } from '@/test/renderApp'
import { renderWithProviders } from '@/test/renderWithProviders'

import { BrowsePage } from './BrowsePage'

vi.mock('@/entities/catalog/api/catalogClient', () => ({
  createCatalogClient: vi.fn(),
  getCatalogClient: vi.fn(),
  fetchCapabilities: vi.fn(),
  fetchSectionPage: vi.fn(),
  fetchItem: vi.fn(),
}))

const { fetchCapabilities, fetchSectionPage } = await import('@/entities/catalog/api/catalogClient')

const NAVIGATION_NAME = 'Catalog sections on this page'

const capabilitiesFor = (
  sections: readonly CatalogSectionCapability[]
): { data: { sections: readonly CatalogSectionCapability[] } } => ({ data: { sections } })

const stubViewport = (): void => {
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 })
  Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 })
  Object.defineProperty(document.documentElement, 'scrollHeight', {
    configurable: true,
    value: 5000,
  })
}

const setSectionTop = (id: string, top: number): void => {
  const element = document.getElementById(id)
  if (element === null) {
    return
  }
  element.getBoundingClientRect = () =>
    ({
      top,
      height: 10,
      width: 100,
      left: 0,
      right: 100,
      bottom: top + 10,
      x: 0,
      y: top,
      toJSON: () => ({}),
    }) as DOMRect
}

beforeEach(() => {
  stubViewport()
  installMatchMediaMock(false)
  vi.mocked(fetchCapabilities).mockReset()
  vi.mocked(fetchSectionPage).mockReset()
  vi.mocked(fetchCapabilities).mockResolvedValue({ data: { sections: CAPABILITIES } })
  vi.mocked(fetchSectionPage).mockImplementation(async ({ section }) =>
    pageEnvelope({ items: [movieItem()], section })
  )
})

describe('BrowsePage section navigation', () => {
  it('renders a labelled landmark with one item per rendered section in order', async () => {
    await renderWithProviders(<BrowsePage />, { initialEntries: ['/browse/movies'] })

    const nav = await screen.findByRole('navigation', { name: NAVIGATION_NAME })
    const links = within(nav).getAllByRole('link')

    expect(links.map((link) => link.textContent)).toEqual(['Trending', 'Popular', 'Top rated'])

    setSectionTop('catalog-section-trending', 100)
    setSectionTop('catalog-section-popular', 400)
    setSectionTop('catalog-section-top-rated', 700)
    act(() => window.dispatchEvent(new Event('scroll')))

    await waitFor(() =>
      expect(within(nav).getByRole('link', { name: 'Trending' })).toHaveAttribute(
        'aria-current',
        'location'
      )
    )
    expect(within(nav).getAllByRole('link', { name: 'Popular' })).toHaveLength(1)
    expect(within(nav).getAllByRole('link', { name: 'Top rated' })).toHaveLength(1)
  })

  it('shows a back-to-top control only while the section navigation is stuck', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
    const user = userEvent.setup()

    await renderWithProviders(<BrowsePage />, { initialEntries: ['/browse/movies'] })
    const nav = await screen.findByRole('navigation', { name: NAVIGATION_NAME })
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
    act(() => window.dispatchEvent(new Event('scroll')))

    const button = await screen.findByRole('button', { name: 'Back to top' })
    await user.click(button)

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
    expect(document.activeElement).toBe(document.getElementById('page-heading'))

    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 })
    act(() => window.dispatchEvent(new Event('scroll')))

    await waitFor(() => expect(screen.queryByRole('button', { name: 'Back to top' })).toBeNull())
  })

  it('uses a contained horizontal strip with 44px targets and no menu or dialog', async () => {
    await renderWithProviders(<BrowsePage />, { initialEntries: ['/browse/movies'] })
    const nav = await screen.findByRole('navigation', { name: NAVIGATION_NAME })

    const list = within(nav).getByRole('list')
    expect(list.className).toContain('overflow-x-auto')
    expect(list.className).toContain('overscroll-x-contain')

    for (const link of within(nav).getAllByRole('link')) {
      expect(link.className).toContain('min-h-11')
      expect(link.className).toContain('focus-visible:outline-2')
    }

    expect(within(nav).queryByRole('menu')).toBeNull()
    expect(within(nav).queryByRole('dialog')).toBeNull()
  })

  it('activates a section without changing the address or history and moves focus', async () => {
    const user = userEvent.setup()
    const scrollIntoView = vi.fn()
    HTMLElement.prototype.scrollIntoView = scrollIntoView
    const historyLength = window.history.length

    await renderWithProviders(<BrowsePage />, { initialEntries: ['/browse/movies'] })
    const nav = await screen.findByRole('navigation', { name: NAVIGATION_NAME })

    await user.click(within(nav).getByRole('link', { name: 'Popular' }))

    expect(document.activeElement).toBe(document.getElementById('catalog-section-popular'))
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start', behavior: 'smooth' })
    expect(within(nav).getByRole('link', { name: 'Popular' })).toHaveAttribute(
      'aria-current',
      'location'
    )
    expect(window.location.hash).toBe('')
    expect(window.history.length).toBe(historyLength)
  })

  it('localizes the landmark and item labels in Spanish', async () => {
    await renderWithProviders(<BrowsePage />, {
      initialEntries: ['/browse/movies'],
      locale: 'es',
    })

    const nav = await screen.findByRole('navigation', {
      name: 'Secciones del catálogo en esta página',
    })
    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => link.textContent)
    ).toEqual(['Tendencias', 'Popular', 'Mejor valoradas'])

    const popularRegion = await screen.findByRole('region', { name: 'Popular' })
    const seeAll = within(popularRegion).getByRole('link', { name: 'Ver todo Popular' })
    expect(seeAll).toHaveTextContent(/^Ver todo$/)

    Object.defineProperty(window, 'scrollY', { configurable: true, value: 100 })
    act(() => window.dispatchEvent(new Event('scroll')))

    expect(await screen.findByRole('button', { name: 'Volver arriba' })).toBeInTheDocument()
  })

  it('does not steal focus on load', async () => {
    await renderWithProviders(<BrowsePage />, { initialEntries: ['/browse/movies'] })
    await screen.findByRole('navigation', { name: NAVIGATION_NAME })

    expect(document.activeElement).toBe(document.body)
  })

  it('hides with fewer than two rendered sections', async () => {
    vi.mocked(fetchCapabilities).mockResolvedValue(
      capabilitiesFor([{ id: 'trending', order: 1, mediaTypes: ['movie'], paginated: false }])
    )

    await renderWithProviders(<BrowsePage />, { initialEntries: ['/browse/movies'] })
    expect(await screen.findByRole('heading', { level: 2, name: 'Trending' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: NAVIGATION_NAME })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Back to top' })).toBeNull()
  })

  it('is not rendered while capabilities are pending', async () => {
    vi.mocked(fetchCapabilities).mockReturnValue(new Promise<never>(() => undefined))

    await renderWithProviders(<BrowsePage />, { initialEntries: ['/browse/movies'] })

    expect(screen.queryByRole('navigation', { name: NAVIGATION_NAME })).toBeNull()
  })

  it('is not rendered when the page-level all-failed error replaces the sections', async () => {
    vi.mocked(fetchSectionPage).mockRejectedValue(new CatalogApiError('CATALOG_UNAVAILABLE'))

    await renderWithProviders(<BrowsePage />, { initialEntries: ['/browse/movies'] })

    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument())
    await waitFor(() =>
      expect(screen.queryByRole('navigation', { name: NAVIGATION_NAME })).toBeNull()
    )
  })

  it('keeps items for loading, empty, and inline-error sections', async () => {
    vi.mocked(fetchCapabilities).mockResolvedValue({
      data: {
        sections: [
          { id: 'trending', order: 1, mediaTypes: ['movie'], paginated: false },
          { id: 'popular', order: 2, mediaTypes: ['movie'], paginated: true },
        ],
      },
    })
    vi.mocked(fetchSectionPage).mockImplementation(async ({ section }) => {
      if (section === 'trending') {
        return pageEnvelope({ items: [movieItem()], section })
      }
      throw new CatalogApiError('CATALOG_UNAVAILABLE')
    })

    await renderWithProviders(<BrowsePage />, { initialEntries: ['/browse/movies'] })
    const nav = await screen.findByRole('navigation', { name: NAVIGATION_NAME })

    expect(within(nav).getAllByRole('link')).toHaveLength(2)
    expect(await screen.findByText('This section could not be loaded')).toBeInTheDocument()

    const user = userEvent.setup()
    await user.click(within(nav).getByRole('link', { name: 'Popular' }))
    expect(document.activeElement).toBe(document.getElementById('catalog-section-popular'))
  })

  it('keeps the item for an empty section', async () => {
    vi.mocked(fetchSectionPage).mockImplementation(async ({ section }) => {
      if (section === 'popular') {
        return pageEnvelope({ items: [], section })
      }
      return pageEnvelope({ items: [movieItem()], section })
    })

    await renderWithProviders(<BrowsePage />, { initialEntries: ['/browse/movies'] })
    const nav = await screen.findByRole('navigation', { name: NAVIGATION_NAME })

    expect(await screen.findAllByText('No titles available right now')).not.toHaveLength(0)
    expect(within(nav).getByRole('link', { name: 'Popular' })).toBeInTheDocument()

    const user = userEvent.setup()
    await user.click(within(nav).getByRole('link', { name: 'Popular' }))
    expect(document.activeElement).toBe(document.getElementById('catalog-section-popular'))
  })

  it('resets the current section to the first rendered section after a media switch', async () => {
    vi.mocked(fetchSectionPage).mockImplementation(async ({ mediaType, section }) =>
      pageEnvelope({
        items: [mediaType === 'movie' ? movieItem() : tvItem()],
        section,
      })
    )
    const user = userEvent.setup()

    await renderWithProviders(<BrowsePage />, { initialEntries: ['/browse/movies'] })
    const nav = await screen.findByRole('navigation', { name: NAVIGATION_NAME })
    await user.click(within(nav).getByRole('link', { name: 'Popular' }))
    expect(within(nav).getByRole('link', { name: 'Popular' })).toHaveAttribute(
      'aria-current',
      'location'
    )

    await user.click(screen.getByRole('link', { name: 'TV Shows' }))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Browse TV Shows' })
    ).toBeInTheDocument()

    const tvNav = await screen.findByRole('navigation', { name: NAVIGATION_NAME })
    await waitFor(() =>
      expect(within(tvNav).getByRole('link', { name: 'Trending' })).toHaveAttribute(
        'aria-current',
        'location'
      )
    )
  })

  it('hides after switching to a media type with fewer than two sections', async () => {
    vi.mocked(fetchCapabilities).mockResolvedValue({
      data: {
        sections: [
          { id: 'trending', order: 1, mediaTypes: ['movie', 'tv'], paginated: false },
          { id: 'popular', order: 2, mediaTypes: ['movie'], paginated: true },
        ],
      },
    })
    const user = userEvent.setup()

    await renderWithProviders(<BrowsePage />, { initialEntries: ['/browse/movies'] })
    expect(await screen.findByRole('navigation', { name: NAVIGATION_NAME })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'TV Shows' }))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Browse TV Shows' })
    ).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: NAVIGATION_NAME })).toBeNull()
  })

  it('keeps the final media type state after rapid switches', async () => {
    const { router } = renderApp(['/browse/movies'])
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Browse Movies' })
    ).toBeInTheDocument()

    await act(async () => {
      await router.navigate('/browse/tv-shows')
    })
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Browse TV Shows' })
    ).toBeInTheDocument()

    await act(async () => {
      await router.navigate('/browse/movies')
    })
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Browse Movies' })
    ).toBeInTheDocument()

    const nav = await screen.findByRole('navigation', { name: NAVIGATION_NAME })
    await waitFor(() =>
      expect(within(nav).getByRole('link', { name: 'Trending' })).toHaveAttribute(
        'aria-current',
        'location'
      )
    )
  })
})
