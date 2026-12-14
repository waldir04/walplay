import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { renderWithProviders } from '@/test/renderWithProviders'

import { CircleIconControl } from './CircleIconControl'
import { PlayIcon } from './icons/PlayIcon'

describe('CircleIconControl', () => {
  it('renders a localized circular icon-only button with pressed and busy state', async () => {
    await renderWithProviders(
      <CircleIconControl
        as="button"
        label="Add Fight Club to watchlist"
        tooltip="Watchlist"
        icon={<PlayIcon />}
        pressed
        busy
        onClick={vi.fn()}
      />
    )

    const button = screen.getByRole('button', { name: 'Add Fight Club to watchlist' })
    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(button).toBeDisabled()
    expect(button.className).toContain('h-11')
    expect(button.className).toContain('w-11')
    expect(button.className).toContain('rounded-full')
    expect(button.className).toContain('focus-visible:outline-focus')
    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(button.querySelector('svg')).toHaveAttribute('focusable', 'false')
    expect(button.className).toContain('--motion-press-scale')
    expect(button.className).toContain('motion-reduce:transform-none')
    expect(button.className).toContain('motion-reduce:transition-none')
  })

  it('does not activate a disabled control', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    await renderWithProviders(
      <CircleIconControl
        as="button"
        label="Play video"
        tooltip="Play"
        icon={<PlayIcon />}
        disabled
        onClick={onClick}
      />
    )

    await user.click(screen.getByRole('button', { name: 'Play video' }))
    expect(onClick).not.toHaveBeenCalled()
  })

  it('renders an external link with safe new-tab behavior', async () => {
    await renderWithProviders(
      <CircleIconControl
        as="link"
        label="Watch on YouTube. Leaves Walplay. Opens in a new tab."
        tooltip="Leaves Walplay. Opens in a new tab."
        icon={<PlayIcon />}
        href="https://www.youtube.com/watch?v=abc"
        external
      />
    )

    const link = screen.getByRole('link', { name: /Watch on YouTube/ })
    expect(link).toHaveAttribute('href', 'https://www.youtube.com/watch?v=abc')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('exposes its tooltip on focus, associated by aria-describedby', async () => {
    const user = userEvent.setup()
    await renderWithProviders(
      <CircleIconControl
        as="button"
        label="Favorites"
        tooltip="Favorites"
        icon={<PlayIcon />}
        onClick={vi.fn()}
      />
    )

    await user.tab()
    const button = screen.getByRole('button', { name: 'Favorites' })
    expect(screen.getByRole('tooltip')).toHaveTextContent('Favorites')
    expect(button).toHaveAttribute('aria-describedby', screen.getByRole('tooltip').id)
  })
})
