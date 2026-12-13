import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderWithProviders } from '@/test/renderWithProviders'

import { ReadinessWakingScreen } from './ReadinessWakingScreen'

describe('ReadinessWakingScreen', () => {
  it('shows the exact waking title and body as visible text', async () => {
    await renderWithProviders(<ReadinessWakingScreen />)

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Starting Walplay',
      })
    ).toBeVisible()
    expect(
      screen.getByText(
        "The free server sleeps after a few minutes of inactivity. We're waking it up; the first load can take up to a minute."
      )
    ).toBeVisible()
  })

  it('shows the Walplay brand lockup', async () => {
    const { container } = await renderWithProviders(<ReadinessWakingScreen />)

    expect(screen.getByText('Walplay')).toBeInTheDocument()
    expect(container.querySelector('svg')).not.toBeNull()
  })

  it('uses a neutral starting presentation with no error or provider-timeout wording', async () => {
    const { container } = await renderWithProviders(<ReadinessWakingScreen />)

    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(container.textContent).not.toMatch(/provider did not answer in time/i)
    expect(container.textContent).not.toMatch(/could not be loaded/i)
    expect(container.innerHTML).toContain('motion-safe:animate-pulse')
  })
})
