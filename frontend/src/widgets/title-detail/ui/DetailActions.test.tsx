import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { movieDetail } from '@/test/fixtures/detail'
import { renderWithProviders } from '@/test/renderWithProviders'

import { DetailActions } from './DetailActions'

describe('DetailActions', () => {
  it('renders nothing when every capability is disabled', async () => {
    const { container } = await renderWithProviders(
      <DetailActions
        detail={movieDetail()}
        capabilities={{ trailer: false, availability: false, personalLists: false }}
      />
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('renders nothing when the trailer capability is enabled without a known inventory', async () => {
    const { container } = await renderWithProviders(
      <DetailActions
        detail={movieDetail()}
        capabilities={{ trailer: true, availability: false, personalLists: false }}
      />
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('renders circular icon-only personal-list controls with localized names and tooltips', async () => {
    const user = userEvent.setup()
    await renderWithProviders(<DetailActions detail={movieDetail()} />)

    const watchlist = screen.getByRole('button', { name: 'Add Fight Club to watchlist' })
    const favorites = screen.getByRole('button', { name: 'Add Fight Club to favorites' })
    expect(watchlist).toHaveAttribute('aria-pressed', 'false')
    expect(favorites).toHaveAttribute('aria-pressed', 'false')
    expect(watchlist.className).toContain('rounded-full')
    expect(screen.queryByText('Add to watchlist')).toBeNull()

    await user.tab()
    expect(screen.getByRole('tooltip')).toHaveTextContent('Add to watchlist')
  })

  it('renders a keyboard-operable circular trailer entry only when inventory is known', async () => {
    const user = userEvent.setup()
    const scrollIntoView = vi.fn()
    HTMLElement.prototype.scrollIntoView = scrollIntoView
    await renderWithProviders(
      <>
        <DetailActions
          detail={movieDetail()}
          capabilities={{ trailer: true, availability: false, personalLists: false }}
          trailerEntry={{ targetId: 'videos' }}
        />
        <div id="videos" />
      </>
    )
    const entry = screen.getByRole('button', { name: 'Watch trailer' })
    expect(entry.className).toContain('rounded-full')

    await user.click(entry)
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start', behavior: 'smooth' })
    expect(document.querySelector('iframe')).toBeNull()
    expect(document.querySelector('video')).toBeNull()
  })

  it('never renders availability, disabled, or coming-soon controls', async () => {
    await renderWithProviders(
      <DetailActions
        detail={movieDetail()}
        capabilities={{ trailer: true, availability: false, personalLists: true }}
        trailerEntry={{ targetId: 'videos' }}
      />
    )
    expect(document.body.textContent).not.toMatch(/coming soon|availability/i)
    expect(screen.queryByRole('button', { name: /availability/i })).toBeNull()
  })

  it('keeps the guest-storage notice visible below the icon controls', async () => {
    await renderWithProviders(<DetailActions detail={movieDetail()} />)
    expect(screen.getByText('Saved titles stay on this device only.')).toBeVisible()
    expect(screen.queryByText('Actions')).toBeNull()
  })
})
