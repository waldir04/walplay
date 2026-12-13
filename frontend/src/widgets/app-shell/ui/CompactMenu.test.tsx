import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { runAxe } from '@/test/axe'
import { installMatchMediaMock } from '@/test/matchMedia'
import { renderApp } from '@/test/renderApp'

const openMenu = async (): Promise<{ dialog: HTMLElement; trigger: HTMLElement }> => {
  const user = userEvent.setup()
  const trigger = screen.getByRole('button', { name: 'Open navigation menu' })
  await user.click(trigger)
  const dialog = screen.getByRole('dialog')
  return { dialog, trigger }
}

describe('CompactMenu', () => {
  it('opens a labelled dialog and exposes expanded state', async () => {
    installMatchMediaMock(false)
    renderApp(['/'])
    await screen.findByRole('heading', { level: 1 })

    const { dialog, trigger } = await openMenu()

    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(trigger).toHaveAttribute('aria-controls', dialog.id)
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAttribute('aria-labelledby')
    expect(screen.getByRole('heading', { level: 2, name: 'Navigation' })).toBeInTheDocument()
  })

  it('moves focus into the dialog and contains Tab navigation', async () => {
    installMatchMediaMock(false)
    renderApp(['/'])
    await screen.findByRole('heading', { level: 1 })

    const { dialog } = await openMenu()
    const focusables = Array.from(
      dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
    )
    const first = focusables[0]
    const last = focusables.at(-1)
    const firstNavigationItem = dialog.querySelector<HTMLElement>('nav a[href]')

    expect(document.activeElement).toBe(firstNavigationItem)

    last?.focus()
    fireEvent.keyDown(dialog, { key: 'Tab' })
    expect(document.activeElement).toBe(first)

    first?.focus()
    fireEvent.keyDown(dialog, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(last)
  })

  it('closes on Escape and returns focus to the trigger', async () => {
    installMatchMediaMock(false)
    renderApp(['/'])
    await screen.findByRole('heading', { level: 1 })

    const { dialog, trigger } = await openMenu()
    fireEvent.keyDown(dialog, { key: 'Escape' })

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(trigger).toHaveFocus()
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('has no accessibility violations and preserves touch and focus targets', async () => {
    installMatchMediaMock(false)
    renderApp(['/'])
    await screen.findByRole('heading', { level: 1 })
    const { dialog } = await openMenu()

    expect(await runAxe(dialog)).toHaveNoViolations()
    const navLinks = Array.from(dialog.querySelectorAll<HTMLElement>('nav a[href]'))
    expect(navLinks.length).toBeGreaterThan(0)
    for (const link of navLinks) {
      expect(link.className).toContain('min-h-11')
      expect(link.className).toContain('focus-visible:outline-2')
    }
  })

  it('closes on route change', async () => {
    installMatchMediaMock(false)
    const user = userEvent.setup()
    renderApp(['/'])
    await screen.findByRole('heading', { level: 1 })

    await openMenu()
    await user.click(screen.getByRole('link', { name: 'Settings' }))

    await screen.findByRole('heading', { level: 1, name: 'Settings' })
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('closes when the viewport widens without leaving focus in a hidden control', async () => {
    const controller = installMatchMediaMock(false)
    renderApp(['/'])
    await screen.findByRole('heading', { level: 1 })

    const { dialog } = await openMenu()

    act(() => {
      controller.setMatches(true)
    })

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Open navigation menu' })).not.toBeInTheDocument()
    })
    expect(dialog.isConnected).toBe(false)
    expect(document.activeElement?.closest('[role="dialog"]')).toBeNull()
  })
})
