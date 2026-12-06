import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { TrailerList } from './TrailerList'
import { renderWithProviders } from '@/test/renderWithProviders'
import { trailerVideo } from '@/test/fixtures/trailer'

const videos = Array.from({ length: 8 }, (_, index) =>
  trailerVideo({
    id: `youtube:video00000${index}`,
    videoId: `video00000${index}`,
    title: `Video ${index + 1}`,
    type: index === 0 ? 'trailer' : 'clip',
  })
)

describe('TrailerList', () => {
  it('shows six videos initially inside the shared carousel', async () => {
    await renderWithProviders(
      <TrailerList
        videos={videos}
        selectedId={videos[0]!.id}
        playingVideoId={null}
        onSelect={vi.fn()}
      />
    )

    const list = screen.getByRole('list', { name: 'Available videos' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(6)
    expect(screen.getByRole('region', { name: 'Available videos' })).toBeInTheDocument()
    expect(screen.queryByText('Video 7')).toBeNull()
  })

  it('reveals the remaining inventory in place without a new request and announces once', async () => {
    const user = userEvent.setup()
    await renderWithProviders(
      <TrailerList
        videos={videos}
        selectedId={videos[0]!.id}
        playingVideoId={null}
        onSelect={vi.fn()}
      />
    )

    await user.click(screen.getByRole('button', { name: 'Show more videos' }))

    const list = screen.getByRole('list', { name: 'Available videos' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(8)
    expect(screen.getByText('Showing all 8 videos')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Show fewer videos' })).toHaveAttribute(
      'aria-expanded',
      'true'
    )
    expect(document.querySelector('iframe')).toBeNull()
  })

  it('renders selected and playing state in text', async () => {
    await renderWithProviders(
      <TrailerList
        videos={videos.slice(0, 2)}
        selectedId={videos[0]!.id}
        playingVideoId={videos[0]!.id}
        onSelect={vi.fn()}
      />
    )
    expect(screen.getAllByText('Selected').length).toBeGreaterThan(0)
    expect(screen.getByText('Playing in the player')).toBeInTheDocument()
  })
})
