import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { renderWithProviders } from '@/test/renderWithProviders'
import { trailerVideo } from '@/test/fixtures/trailer'

import { TrailerCover } from './TrailerCover'

describe('TrailerCover image fallback', () => {
  it('keeps the featured card and its controls when artwork fails', async () => {
    const { container } = await renderWithProviders(
      <TrailerCover
        video={trailerVideo()}
        onPlay={vi.fn()}
        artwork={{
          url: 'https://image.example.test/w780/artwork.jpg',
          urlLarge: 'https://image.example.test/w1280/artwork.jpg',
        }}
      />
    )

    const artwork = container.querySelector('img') as HTMLImageElement
    expect(artwork).toHaveAttribute('srcset', expect.stringContaining('1280w'))
    fireEvent.error(artwork)

    expect(container.querySelector('img')).toBeNull()
    expect(screen.getByRole('button', { name: 'Play Official Trailer' })).toBeInTheDocument()
    expect(screen.getByText('Official Trailer')).toBeInTheDocument()
  })
})
