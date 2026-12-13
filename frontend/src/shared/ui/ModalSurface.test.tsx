import { useState } from 'react'
import { screen, waitFor, waitForElementToBeRemoved } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { installMatchMediaMock } from '@/test/matchMedia'
import { renderWithProviders } from '@/test/renderWithProviders'

import { ModalSurface } from './ModalSurface'

const Harness = () => {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Trigger
      </button>
      <button type="button">Outside</button>
      <ModalSurface
        open={open}
        onClose={() => setOpen(false)}
        titleId="surface-title"
        descriptionId="surface-description"
      >
        <h2 id="surface-title">Surface title</h2>
        <p id="surface-description">Surface description</p>
        <button type="button">Inside first</button>
        <button type="button">Inside last</button>
      </ModalSurface>
    </div>
  )
}

const openSurface = async () => {
  const user = userEvent.setup()
  const trigger = screen.getByRole('button', { name: 'Trigger' })
  await user.click(trigger)
  return { user, trigger }
}

describe('ModalSurface', () => {
  afterEach(() => {
    document.getElementById('root')?.remove()
  })

  it('renders a labelled modal, moves focus inside, and traps Tab', async () => {
    const user = userEvent.setup()
    await renderWithProviders(<Harness />)

    await user.click(screen.getByRole('button', { name: 'Trigger' }))
    const dialog = screen.getByRole('dialog', { name: 'Surface title' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAccessibleDescription('Surface description')
    expect(dialog.className).toContain('overflow-y-auto')
    expect(screen.getByRole('button', { name: 'Inside first' })).toHaveFocus()

    const last = screen.getByRole('button', { name: 'Inside last' })
    last.focus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Inside first' })).toHaveFocus()

    screen.getByRole('button', { name: 'Inside first' }).focus()
    await user.tab({ shift: true })
    expect(last).toHaveFocus()
  })

  it('locks scroll and marks the application root inert until close', async () => {
    const root = document.createElement('div')
    root.id = 'root'
    document.body.appendChild(root)
    await renderWithProviders(<Harness />)
    const { user, trigger } = await openSurface()

    expect(document.body.style.overflow).toBe('hidden')
    expect(root).toHaveAttribute('inert')
    expect(root).toHaveAttribute('aria-hidden', 'true')

    await user.keyboard('{Escape}')
    expect(document.body.style.overflow).toBe('')
    expect(root).not.toHaveAttribute('inert')
    expect(trigger).toHaveFocus()
  })

  it('cleans up immediately while the exiting panel is hidden and eventually removes it', async () => {
    const user = userEvent.setup()
    await renderWithProviders(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Trigger' }))

    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.body.style.overflow).toBe('')
    const exiting = document.querySelector('[role="dialog"]')
    expect(exiting).not.toBeNull()
    expect(exiting).toHaveAttribute('aria-hidden', 'true')
    expect(exiting).toHaveAttribute('inert')
    expect(exiting?.className).toContain('pointer-events-none')

    await waitForElementToBeRemoved(() => document.querySelector('[role="dialog"]'))
  })

  it('renders the final state instantly under reduced motion', async () => {
    installMatchMediaMock(true)
    const user = userEvent.setup()
    await renderWithProviders(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Trigger' }))

    await user.keyboard('{Escape}')
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull())
  })
})
