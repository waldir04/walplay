import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { movieItem } from '@/test/fixtures/catalog'
import { renderWithProviders } from '@/test/renderWithProviders'

import { CatalogCard } from './CatalogCard'

describe('CatalogCard image fallback', () => {
  it('preserves the responsive image attributes until failure', async () => {
    const { container } = await renderWithProviders(<CatalogCard item={movieItem()} />)
    const image = container.querySelector('img') as HTMLImageElement
    expect(image).toHaveAttribute('srcset', expect.stringContaining('780w'))
    expect(image).toHaveAttribute('sizes', expect.stringContaining('20vw'))
    expect(image).toHaveAttribute('loading', 'lazy')
    expect(image).toHaveAttribute('decoding', 'async')
  })

  it('swaps to the poster fallback inside the stable 2:3 container', async () => {
    const { container } = await renderWithProviders(<CatalogCard item={movieItem()} />)
    fireEvent.error(container.querySelector('img') as HTMLImageElement)

    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('[data-image-state="failed"]')).not.toBeNull()
    expect(screen.getAllByText('Fight Club').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Movies').length).toBeGreaterThan(0)
    expect(container.querySelector('.aspect-\\[2\\/3\\]')).not.toBeNull()
    expect(container.querySelector('.relative.block.overflow-hidden')).not.toBeNull()
  })
})
