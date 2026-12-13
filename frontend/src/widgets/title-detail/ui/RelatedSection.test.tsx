import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { RelatedSection } from './RelatedSection'
import { secondMovieItem } from '@/test/fixtures/catalog'
import { renderWithProviders } from '@/test/renderWithProviders'

const items = [secondMovieItem()]

describe('RelatedSection', () => {
  it('renders a stable section target and carousel in provider order', async () => {
    await renderWithProviders(
      <RelatedSection
        sectionId="similar"
        label="Similar titles"
        related={{ status: 'loaded', items, onRetry: vi.fn() }}
      />
    )

    expect(document.getElementById('similar')).toHaveAttribute('tabindex', '-1')
    expect(screen.getByRole('heading', { level: 2, name: 'Similar titles' })).toBeInTheDocument()
    expect(screen.getAllByRole('region', { name: 'Similar titles' }).length).toBeGreaterThan(0)
    expect(screen.getByRole('list', { name: 'Similar titles' })).toBeInTheDocument()
    expect(screen.getByText('Arrival')).toBeInTheDocument()
  })

  it('renders nothing for a loaded empty list and removes the target', async () => {
    const { container } = await renderWithProviders(
      <RelatedSection
        sectionId="collection"
        label="Collection"
        related={{ status: 'loaded', items: [], onRetry: vi.fn() }}
      />
    )
    expect(container).toBeEmptyDOMElement()
    expect(document.getElementById('collection')).toBeNull()
  })

  it('keeps loading and error states at the stable target', async () => {
    await renderWithProviders(
      <RelatedSection
        sectionId="similar"
        label="Similar titles"
        related={{ status: 'error', onRetry: vi.fn() }}
      />
    )
    expect(document.getElementById('similar')).not.toBeNull()
    expect(screen.getByRole('alert')).toHaveTextContent('This section could not be loaded')
  })

  it('labels stale data without changing the target', async () => {
    await renderWithProviders(
      <RelatedSection
        sectionId="similar"
        label="Similar titles"
        related={{
          status: 'stale',
          items,
          onRetry: vi.fn(),
          lastUpdatedLabel: 'Cached data from Nov 20, 2026',
        }}
      />
    )
    expect(document.getElementById('similar')).not.toBeNull()
    expect(screen.getByText(/Showing cached section data/)).toBeInTheDocument()
  })
})
