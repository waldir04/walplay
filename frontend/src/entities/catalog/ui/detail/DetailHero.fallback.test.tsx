import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { movieDetail } from '@/test/fixtures/detail'
import { renderWithProviders } from '@/test/renderWithProviders'

import { DetailHero } from './DetailHero'

describe('DetailHero image fallback', () => {
  it('removes a failed backdrop without collapsing the reserved hero container', async () => {
    const { container } = await renderWithProviders(
      <DetailHero
        detail={movieDetail()}
        mediaTypeLabel="Movie"
        originalTitleLabel="Original title"
        returnAction={<a href="/browse">Back</a>}
      />
    )

    const backdrop = container.querySelector('img.opacity-20') as HTMLImageElement
    expect(backdrop).toHaveAttribute('src', 'https://image.example.test/w780/backdrop.jpg')
    fireEvent.error(backdrop)

    const header = container.querySelector('header')
    expect(header).not.toBeNull()
    expect(container.querySelector('img.opacity-20')).toBeNull()
    expect(screen.getByRole('heading', { name: 'Fight Club' })).toBeInTheDocument()
  })

  it('replaces a failed poster with the shared poster fallback', async () => {
    const { container } = await renderWithProviders(
      <DetailHero
        detail={movieDetail()}
        mediaTypeLabel="Movie"
        originalTitleLabel="Original title"
        returnAction={<a href="/browse">Back</a>}
      />
    )

    const poster = container.querySelector('.aspect-\\[2\\/3\\]') as HTMLImageElement
    expect(poster).toHaveAttribute('loading', 'eager')
    expect(poster).toHaveAttribute('fetchpriority', 'high')
    fireEvent.error(poster)

    expect(container.querySelector('img.aspect-\\[2\\/3\\]')).toBeNull()
    expect(container.querySelector('[data-image-state="failed"]')).not.toBeNull()
    expect(container.querySelector('header')).not.toBeNull()
  })
})
