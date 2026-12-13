import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { SeasonEpisodesSection } from './SeasonEpisodesSection'
import { renderWithProviders } from '@/test/renderWithProviders'
import { tvSeasons } from '@/test/fixtures/detail'

const renderSection = (status: 'loading' | 'loaded' | 'error') =>
  renderWithProviders(
    <SeasonEpisodesSection
      seasons={tvSeasons()}
      selectedSeason={1}
      onSelectSeason={vi.fn()}
      announcement=""
      busy={status === 'loading'}
      season={{
        status,
        ...(status === 'loaded'
          ? {
              data: {
                season: { number: 1, name: 'Season 1' },
                episodes: [{ number: 1, name: 'Secrets', overview: 'A short overview.' }],
              },
            }
          : {}),
        onRetry: vi.fn(),
      }}
    />
  )

describe('SeasonEpisodesSection', () => {
  it('renders one seasons target with a Seasons h2 and an Episodes h3', async () => {
    await renderSection('loaded')

    expect(document.getElementById('seasons')).toHaveAttribute('tabindex', '-1')
    expect(screen.getByRole('heading', { level: 2, name: 'Seasons' })).toHaveAttribute(
      'id',
      'seasons-heading'
    )
    expect(screen.getByRole('heading', { level: 3, name: 'Episodes' })).toHaveAttribute(
      'id',
      'episodes-heading'
    )
    expect(screen.getByRole('list', { name: 'Select season' })).toBeInTheDocument()
    expect(screen.getByText('Secrets')).toBeInTheDocument()
  })

  it('keeps the seasons target while loading and marks the episode group busy', async () => {
    await renderSection('loading')
    expect(document.getElementById('seasons')).not.toBeNull()
    expect(screen.getByText('Episodes are loading')).toBeInTheDocument()
    expect(document.getElementById('episodes-heading')?.parentElement).toHaveAttribute(
      'aria-busy',
      'true'
    )
  })

  it('keeps the seasons target and isolated retry on error', async () => {
    const onRetry = vi.fn()
    await renderWithProviders(
      <SeasonEpisodesSection
        seasons={tvSeasons()}
        selectedSeason={1}
        onSelectSeason={vi.fn()}
        announcement=""
        busy={false}
        season={{ status: 'error', onRetry }}
      />
    )
    expect(document.getElementById('seasons')).not.toBeNull()
    expect(screen.getByRole('alert')).toHaveTextContent('This section could not be loaded')
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})
