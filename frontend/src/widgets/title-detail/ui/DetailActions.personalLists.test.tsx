import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { movieDetail } from '@/test/fixtures/detail'
import { renderWithProviders } from '@/test/renderWithProviders'

import { DetailActions } from './DetailActions'

describe('DetailActions personal lists', () => {
  it('renders the watchlist icon control when the capability is enabled', async () => {
    await renderWithProviders(
      <DetailActions
        detail={movieDetail()}
        capabilities={{ trailer: false, availability: false, personalLists: true }}
      />
    )

    expect(screen.getByRole('button', { name: 'Add Fight Club to watchlist' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add Fight Club to favorites' })).toBeInTheDocument()
    expect(screen.getAllByText('Saved titles stay on this device only.')).toHaveLength(1)
    expect(screen.queryByRole('heading', { level: 2, name: 'Actions' })).toBeNull()
  })

  it('updates the accessible name and selected state after saving', async () => {
    const user = userEvent.setup()
    await renderWithProviders(
      <DetailActions
        detail={movieDetail()}
        capabilities={{ trailer: false, availability: false, personalLists: true }}
      />
    )

    await user.click(screen.getByRole('button', { name: 'Add Fight Club to watchlist' }))

    const saved = await screen.findByRole('button', {
      name: 'Remove Fight Club from watchlist',
    })
    expect(saved).toHaveAttribute('aria-pressed', 'true')
    expect(saved.querySelector('svg')).toHaveAttribute('fill', 'currentColor')
    expect(screen.getByText('Fight Club added to your watchlist.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Add Fight Club to favorites' }))
    const savedFavorite = await screen.findByRole('button', {
      name: 'Remove Fight Club from favorites',
    })
    expect(savedFavorite.querySelector('svg')).toHaveAttribute('fill', 'currentColor')
  })

  it('renders no personal control when the capability is disabled', async () => {
    const { container } = await renderWithProviders(
      <DetailActions
        detail={movieDetail()}
        capabilities={{ trailer: false, availability: false, personalLists: false }}
      />
    )

    expect(container).toBeEmptyDOMElement()
    expect(screen.queryByRole('button', { name: /watchlist|favorite/i })).toBeNull()
  })
})
