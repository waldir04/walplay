import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { TrailerItem } from './TrailerItem'
import { renderWithProviders } from '@/test/renderWithProviders'
import { trailerVideo } from '@/test/fixtures/trailer'

describe('TrailerItem actions', () => {
  it('renders circular play and YouTube controls with localized names', async () => {
    const user = userEvent.setup()
    await renderWithProviders(
      <TrailerItem video={trailerVideo()} selected={false} playing={false} onSelect={vi.fn()} />
    )

    const play = screen.getByRole('button', { name: 'Play Official Trailer' })
    expect(play).toHaveAttribute('aria-pressed', 'false')
    expect(play.className).toContain('h-11')
    expect(play.className).toContain('w-11')
    expect(play.className).toContain('rounded-full')

    const youtube = screen.getByRole('link', { name: /Watch on YouTube/ })
    expect(youtube).toHaveAttribute('href', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ')
    expect(youtube).toHaveAttribute('target', '_blank')
    expect(youtube).toHaveAttribute('rel', 'noopener noreferrer')
    expect(youtube.getAttribute('aria-label')).toContain('Leaves Walplay')
    expect(youtube.getAttribute('aria-label')).toContain('Opens in a new tab')
    expect(youtube.querySelector('svg')).not.toBeNull()

    await user.hover(youtube)
    expect(screen.getByRole('tooltip')).toHaveTextContent('Leaves Walplay. Opens in a new tab.')
  })

  it('pins the action row to the bottom of the card', async () => {
    await renderWithProviders(
      <TrailerItem video={trailerVideo()} selected={false} playing={false} onSelect={vi.fn()} />
    )

    const item = screen.getByRole('listitem')
    const actions = item.lastElementChild
    expect(actions?.className).toContain('mt-auto')
    expect(actions?.querySelectorAll('button, a').length).toBeGreaterThan(0)
  })

  it('does not render a separate external information button', async () => {
    await renderWithProviders(
      <TrailerItem video={trailerVideo()} selected={false} playing={false} onSelect={vi.fn()} />
    )

    expect(
      screen.queryByRole('button', { name: /About this external link|Leaves Walplay/ })
    ).toBeNull()
    expect(screen.getAllByRole('button')).toHaveLength(1)
    expect(screen.getAllByRole('link')).toHaveLength(1)
  })

  it('keeps play pressed and described while the video is selected and playing', async () => {
    await renderWithProviders(
      <TrailerItem video={trailerVideo()} selected playing onSelect={vi.fn()} />
    )
    const play = screen.getByRole('button', {
      name: /Play Official Trailer\. Playing in the player/,
    })
    expect(play).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('listitem')).toHaveAttribute('aria-current', 'true')
  })

  it('omits the external control without an authorized destination', async () => {
    await renderWithProviders(
      <TrailerItem
        video={trailerVideo({ externalUrl: undefined })}
        selected={false}
        playing={false}
        onSelect={vi.fn()}
      />
    )
    expect(screen.queryByRole('link')).toBeNull()
    expect(screen.getAllByRole('button')).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'Play Official Trailer' })).toBeInTheDocument()
  })
})
