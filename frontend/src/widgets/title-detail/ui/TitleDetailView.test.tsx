import type { ComponentProps } from 'react'
import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import type { CatalogItem } from '@/entities/catalog'
import { TitleDetailView } from './TitleDetailView'
import type { CreditsSectionState } from './CreditsSection'
import type { RelatedSectionState } from './RelatedSection'
import type { TitleDetailSeasonProps } from './TitleDetailView'
import { movieDetail, tvDetail, creditsEnvelope, tvSeasons } from '@/test/fixtures/detail'
import { secondMovieItem } from '@/test/fixtures/catalog'
import { renderWithProviders } from '@/test/renderWithProviders'

const loadedCredits = (): CreditsSectionState => ({
  status: 'loaded',
  data: creditsEnvelope().data,
  onRetry: vi.fn(),
})
const loadedRelated = (items: readonly CatalogItem[]): RelatedSectionState => ({
  status: 'loaded',
  items,
  onRetry: vi.fn(),
})
const season = (): TitleDetailSeasonProps => ({
  seasons: tvSeasons(),
  selectedSeason: 1,
  onSelectSeason: vi.fn(),
  announcement: '',
  busy: false,
  season: { status: 'loaded', data: { season: { number: 1 }, episodes: [] }, onRetry: vi.fn() },
})

const renderView = (overrides: Partial<ComponentProps<typeof TitleDetailView>> = {}) =>
  renderWithProviders(
    <TitleDetailView
      detail={movieDetail()}
      returnAction={<a href="/browse/movies">Return</a>}
      attribution={<p>Attribution</p>}
      credits={loadedCredits()}
      similar={loadedRelated([secondMovieItem()])}
      collection={loadedRelated([secondMovieItem()])}
      trailer={
        <section id="videos" tabIndex={-1}>
          <h2>Videos</h2>
        </section>
      }
      availability={
        <section id="where-to-watch" tabIndex={-1}>
          <h2>Where to watch</h2>
        </section>
      }
      {...overrides}
    />
  )

const sectionIds = (container: HTMLElement): string[] =>
  Array.from(container.querySelectorAll('section[id]')).map((element) => element.id)

describe('TitleDetailView composition', () => {
  it('renders the registry order with overview first and provider metadata last', async () => {
    const { container } = await renderView()

    expect(sectionIds(container)).toEqual([
      'overview',
      'videos',
      'where-to-watch',
      'cast',
      'similar',
      'collection',
    ])
    expect(container.lastElementChild?.textContent).toContain('Attribution')
  })

  it('derives navigation items from the same registry as the rendered sections', async () => {
    await renderView()

    const nav = screen.getByRole('navigation', { name: 'Sections on this page' })
    const labels = Array.from(nav.querySelectorAll('a')).map((link) => link.textContent)
    expect(labels).toEqual([
      'Overview',
      'Videos',
      'Where to watch',
      'Cast',
      'Similar titles',
      'Collection',
    ])
  })

  it('hides navigation when fewer than two sections render', async () => {
    await renderWithProviders(
      <TitleDetailView
        detail={movieDetail()}
        returnAction={<a href="/browse/movies">Return</a>}
        attribution={<p>Attribution</p>}
      />
    )

    expect(screen.queryByRole('navigation', { name: 'Sections on this page' })).toBeNull()
    expect(document.getElementById('overview')).not.toBeNull()
  })

  it('removes loaded-empty related and credits targets and items', async () => {
    const { container } = await renderView({
      credits: { status: 'loaded', data: { cast: [], crew: [] }, onRetry: vi.fn() },
      similar: loadedRelated([]),
      collection: loadedRelated([]),
    })

    expect(sectionIds(container)).toEqual(['overview', 'videos', 'where-to-watch'])
    expect(screen.queryByRole('link', { name: 'Cast' })).toBeNull()
    expect(screen.queryByRole('link', { name: 'Similar titles' })).toBeNull()
    expect(screen.queryByRole('link', { name: 'Collection' })).toBeNull()
  })

  it('keeps failed sections reachable through navigation', async () => {
    await renderView({
      credits: { status: 'error', onRetry: vi.fn() },
      similar: { status: 'error', onRetry: vi.fn() },
    })

    expect(document.getElementById('cast')).not.toBeNull()
    expect(document.getElementById('similar')).not.toBeNull()
    expect(screen.getByRole('link', { name: 'Cast' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Similar titles' })).toBeInTheDocument()
  })

  it('renders seasons for TV only in registry order', async () => {
    const { container } = await renderView({
      detail: tvDetail(),
      collection: undefined,
      season: season(),
    })

    expect(sectionIds(container)).toEqual([
      'overview',
      'videos',
      'where-to-watch',
      'seasons',
      'cast',
      'similar',
    ])
  })

  it('never renders seasons for a movie even when season props are supplied', async () => {
    const { container } = await renderView({ season: season() })
    expect(sectionIds(container)).not.toContain('seasons')
  })
})
