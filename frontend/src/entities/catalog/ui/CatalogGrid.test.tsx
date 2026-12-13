import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { resetRevealRegistry } from '@/shared/lib/motion/revealRegistry'

import { movieItem, secondMovieItem } from '@/test/fixtures/catalog'
import { renderWithProviders } from '@/test/renderWithProviders'

import { CatalogCard } from './CatalogCard'
import { CatalogGrid } from './CatalogGrid'

describe('CatalogGrid', () => {
  it('renders a semantic list with an accessible name in provider order', async () => {
    await renderWithProviders(
      <CatalogGrid label="Popular">
        {[movieItem(), secondMovieItem()].map((item) => (
          <li key={item.id}>
            <CatalogCard item={item} />
          </li>
        ))}
      </CatalogGrid>
    )

    const list = screen.getByRole('list', { name: 'Popular' })
    const items = screen.getAllByRole('listitem')
    expect(list).toBeInTheDocument()
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('Fight Club')
    expect(items[1]).toHaveTextContent('Arrival')
  })

  it('marks the initial reveal with bounded stagger and keeps reveal state on load-more', async () => {
    resetRevealRegistry()
    const renderGrid = (count: number) => (
      <CatalogGrid label="Popular" revealKey="catalog-category:movie:popular">
        {[movieItem(), secondMovieItem()].slice(0, count).map((item) => (
          <li key={item.id}>
            <CatalogCard item={item} />
          </li>
        ))}
      </CatalogGrid>
    )
    const first = await renderWithProviders(renderGrid(1))

    const list = screen.getByRole('list', { name: 'Popular' })
    expect(list).toHaveAttribute('data-reveal-stagger')
    expect(list.getAttribute('data-reveal')).toBe('skipped')

    first.unmount()
    await renderWithProviders(renderGrid(2))
    expect(screen.getByRole('list', { name: 'Popular' })).toHaveAttribute('data-reveal', 'skipped')
  })

  it('declares the responsive column contract', async () => {
    await renderWithProviders(<CatalogGrid label="Popular">{null}</CatalogGrid>)
    const list = screen.getByRole('list')
    expect(list.className).toContain('grid-cols-2')
    expect(list.className).toContain('md:grid-cols-3')
    expect(list.className).toContain('lg:grid-cols-4')
    expect(list.className).toContain('xl:grid-cols-5')
  })
})
