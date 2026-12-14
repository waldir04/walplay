import { act, screen, waitFor, waitForElementToBeRemoved } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { runAxe } from '@/test/axe'
import { renderWithProviders } from '@/test/renderWithProviders'

import { Tooltip } from './Tooltip'
import { DETAIL_DIALOG_OPEN_EVENT, useTooltip } from './useTooltip'

const Harness = () => {
  const tooltip = useTooltip({ text: 'Explain the action' })
  return (
    <div className="relative">
      <button ref={tooltip.setAnchorRef} type="button" {...tooltip.triggerProps}>
        Trigger
      </button>
      <Tooltip
        id={tooltip.id}
        text={tooltip.text}
        open={tooltip.open}
        anchor={tooltip.anchorElement}
      />
    </div>
  )
}

describe('Tooltip', () => {
  it('stays hidden and unassociated until hover or focus', async () => {
    await renderWithProviders(<Harness />)
    const trigger = screen.getByRole('button', { name: 'Trigger' })

    expect(screen.queryByRole('tooltip')).toBeNull()
    expect(trigger).not.toHaveAttribute('aria-describedby')
  })

  it('shows on hover, associates through aria-describedby, and hides on leave', async () => {
    const user = userEvent.setup()
    await renderWithProviders(<Harness />)
    const trigger = screen.getByRole('button', { name: 'Trigger' })

    await user.hover(trigger)
    const tooltip = screen.getByRole('tooltip')
    expect(tooltip).toHaveTextContent('Explain the action')
    expect(trigger).toHaveAttribute('aria-describedby', tooltip.id)
    expect(tooltip.className).toContain('motion-reduce:transition-none')
    expect(tooltip.parentElement).toBe(document.body)
    expect(tooltip.style.position).toBe('fixed')
    expect(tooltip.style.zIndex).toBe('60')

    await user.unhover(trigger)
    await waitForElementToBeRemoved(() => screen.queryByRole('tooltip'))
    expect(trigger).not.toHaveAttribute('aria-describedby')
  })

  it('shows on keyboard focus and dismisses on Escape', async () => {
    const user = userEvent.setup()
    await renderWithProviders(<Harness />)

    await user.tab()
    expect(screen.getByRole('tooltip')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull())
  })

  it('dismisses when a dialog opens', async () => {
    const user = userEvent.setup()
    await renderWithProviders(<Harness />)
    await user.hover(screen.getByRole('button', { name: 'Trigger' }))
    expect(screen.getByRole('tooltip')).toBeInTheDocument()

    act(() => {
      document.dispatchEvent(new Event(DETAIL_DIALOG_OPEN_EVENT))
    })
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull())
  })

  it('has no accessibility violations while open and stays above the modal layer', async () => {
    const user = userEvent.setup()
    await renderWithProviders(<Harness />)
    await user.hover(screen.getByRole('button', { name: 'Trigger' }))

    const tooltip = screen.getByRole('tooltip')
    expect(Number(tooltip.style.zIndex)).toBeGreaterThan(50)
    expect(await runAxe(tooltip)).toHaveNoViolations()
  })

  it('contains no interactive content and makes no supplemental request', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    await renderWithProviders(<Harness />)

    await user.hover(screen.getByRole('button', { name: 'Trigger' }))
    const tooltip = screen.getByRole('tooltip')
    expect(tooltip.querySelector('button, a, input, select, textarea')).toBeNull()
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})
