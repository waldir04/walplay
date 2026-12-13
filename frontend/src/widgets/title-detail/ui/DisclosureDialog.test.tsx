import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { renderWithProviders } from '@/test/renderWithProviders'

import { TrailerSection } from './TrailerSection'

const renderSection = () =>
  renderWithProviders(
    <TrailerSection
      state={{
        status: 'ready',
        data: { state: 'no-videos', videos: [] },
        onRetry: vi.fn(),
      }}
    />
  )

describe('YouTube disclosure dialog', () => {
  it('opens the complete disclosure from the section information control', async () => {
    const user = userEvent.setup()
    await renderSection()

    await user.click(screen.getByRole('button', { name: 'YouTube disclosure' }))

    const dialog = screen.getByRole('dialog', { name: 'YouTube disclosure' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAccessibleDescription(
      'What activation loads and how YouTube processes data.'
    )
    expect(screen.getByText('Activating a video loads content from YouTube.')).toBeVisible()
    expect(screen.getByText('Walplay does not host these videos.')).toBeVisible()
    expect(screen.getByText(/Privacy-enhanced playback limits personalization/)).toBeVisible()

    const terms = screen.getByRole('link', { name: /YouTube terms of service/ })
    const privacy = screen.getByRole('link', { name: /YouTube privacy policy/ })
    expect(terms).toHaveAttribute('href', 'https://www.youtube.com/t/terms')
    expect(privacy).toHaveAttribute('href', 'https://policies.google.com/privacy')
    expect(terms).toHaveAttribute('rel', 'noopener noreferrer')
    expect(privacy).toHaveAttribute('target', '_blank')
  })

  it('moves focus to close, contains Tab, closes with Escape, and restores focus', async () => {
    const user = userEvent.setup()
    await renderSection()
    const trigger = screen.getByRole('button', { name: 'YouTube disclosure' })

    await user.click(trigger)
    const close = screen.getByRole('button', { name: 'Close' })
    expect(close).toHaveFocus()

    await user.tab({ shift: true })
    expect(screen.getByRole('link', { name: /YouTube privacy policy/ })).toHaveFocus()
    await user.tab()
    expect(close).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(trigger).toHaveFocus()
  })

  it('keeps long content inside the dialog and leaves no permanent disclosure on the page', async () => {
    const user = userEvent.setup()
    await renderSection()

    expect(screen.queryByText('Walplay does not host these videos.')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'YouTube disclosure' }))
    const dialog = screen.getByRole('dialog')
    expect(dialog.className).toContain('overflow-y-auto')
    expect(document.body.style.overflow).toBe('hidden')
  })

  it('dismisses a visible tooltip and makes the application root inert', async () => {
    const root = document.createElement('div')
    root.id = 'root'
    document.body.appendChild(root)
    const user = userEvent.setup()
    await renderSection()

    const trigger = screen.getByRole('button', { name: 'YouTube disclosure' })
    await user.hover(trigger)
    expect(screen.getByRole('tooltip')).toBeInTheDocument()

    await user.click(trigger)
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull())
    expect(root).toHaveAttribute('inert')
    root.remove()
  })
})
