import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { renderWithProviders } from '@/test/renderWithProviders'

import { ReadinessFailureScreen } from './ReadinessFailureScreen'

describe('ReadinessFailureScreen', () => {
  it('shows the exact failure copy with a recoverable alert and an operable retry', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()

    await renderWithProviders(<ReadinessFailureScreen phase="failed" onRetry={onRetry} />)

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByText("We couldn't start the app. Try again.")).toBeVisible()

    const retry = screen.getByRole('button', { name: 'Try again' })
    retry.focus()
    expect(retry).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('reuses the existing error copy for the offline phase without waking content', async () => {
    await renderWithProviders(<ReadinessFailureScreen phase="offline" onRetry={() => undefined} />)

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 2, name: 'This page could not be loaded' })
    ).toBeInTheDocument()
    expect(
      screen.getByText('Something went wrong while preparing this page. Try again, or return home.')
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
    expect(screen.queryByText('Starting Walplay')).not.toBeInTheDocument()
    expect(screen.queryByText(/free server sleeps/i)).not.toBeInTheDocument()
  })
})
