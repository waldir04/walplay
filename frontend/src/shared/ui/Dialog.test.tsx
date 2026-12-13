import { useState } from 'react'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { runAxe } from '@/test/axe'
import { renderWithProviders } from '@/test/renderWithProviders'

import { Dialog } from './Dialog'

const Harness = ({ onClose = vi.fn() }: { readonly onClose?: () => void }) => {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Open disclosure
      </button>
      <Dialog
        open={open}
        onClose={() => {
          setOpen(false)
          onClose()
        }}
        title="YouTube disclosure"
        description="What activation loads"
        closeLabel="Close"
      >
        <p>Complete disclosure body</p>
        <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener noreferrer">
          Terms
        </a>
        <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
          Privacy
        </a>
      </Dialog>
    </div>
  )
}

describe('Dialog', () => {
  it('renders an accessible modal with a name, description, and close control', async () => {
    const user = userEvent.setup()
    await renderWithProviders(<Harness />)

    await user.click(screen.getByRole('button', { name: 'Open disclosure' }))

    const dialog = screen.getByRole('dialog', { name: 'YouTube disclosure' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAccessibleDescription('What activation loads')
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus()
    expect(dialog.className).toContain('overflow-y-auto')
    expect(dialog.className).toContain('motion-reduce:transition-none')
  })

  it('locks background scroll and marks the application root inert', async () => {
    const root = document.createElement('div')
    root.id = 'root'
    document.body.appendChild(root)
    const user = userEvent.setup()
    await renderWithProviders(<Harness />)

    await user.click(screen.getByRole('button', { name: 'Open disclosure' }))
    expect(document.body.style.overflow).toBe('hidden')
    expect(root).toHaveAttribute('inert')
    expect(root).toHaveAttribute('aria-hidden', 'true')

    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(document.body.style.overflow).toBe('')
    expect(root).not.toHaveAttribute('inert')
    root.remove()
  })

  it('contains Tab and Shift+Tab within the dialog', async () => {
    const user = userEvent.setup()
    await renderWithProviders(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Open disclosure' }))

    const close = screen.getByRole('button', { name: 'Close' })
    const privacy = screen.getByRole('link', { name: 'Privacy' })
    expect(close).toHaveFocus()

    privacy.focus()
    await user.tab()
    expect(close).toHaveFocus()

    await user.tab({ shift: true })
    expect(privacy).toHaveFocus()
  })

  it('closes on Escape, by the close control, and restores focus to the trigger', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    await renderWithProviders(<Harness onClose={onClose} />)
    const trigger = screen.getByRole('button', { name: 'Open disclosure' })

    await user.click(trigger)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(trigger).toHaveFocus()

    await user.click(trigger)
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(onClose).toHaveBeenCalledTimes(2)
    expect(trigger).toHaveFocus()
  })

  it('has no accessibility violations while open', async () => {
    const user = userEvent.setup()
    await renderWithProviders(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Open disclosure' }))

    expect(await runAxe(screen.getByRole('dialog'))).toHaveNoViolations()
  })

  it('removes the dialog content from the DOM while closed', async () => {
    await renderWithProviders(<Harness />)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.queryByText('Complete disclosure body')).toBeNull()
  })
})
