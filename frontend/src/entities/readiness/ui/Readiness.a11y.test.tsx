import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { runAxe } from '@/test/axe'
import { installMatchMediaMock } from '@/test/matchMedia'
import { renderWithProviders } from '@/test/renderWithProviders'

import { ReadinessFailureScreen } from './ReadinessFailureScreen'
import { ReadinessWakingScreen } from './ReadinessWakingScreen'

const seriousViolations = (violations: { impact?: string | null }[]): unknown[] =>
  violations.filter(
    (violation) => violation.impact === 'critical' || violation.impact === 'serious'
  )

describe('readiness accessibility', () => {
  it('exposes exactly one polite waking status with real text and no alert', async () => {
    const { container } = await renderWithProviders(<ReadinessWakingScreen />)

    const statuses = screen.getAllByRole('status')
    expect(statuses).toHaveLength(1)
    expect(statuses[0]).toHaveAttribute('aria-live', 'polite')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Starting Walplay' })).toBeVisible()

    const results = await runAxe(container)
    expect(seriousViolations(results.violations)).toEqual([])
    expect(results).toHaveNoViolations()
  })

  it('keeps the starting message and minimizes motion under reduced motion', async () => {
    installMatchMediaMock(true)
    const { container } = await renderWithProviders(<ReadinessWakingScreen />)

    expect(screen.getByRole('heading', { level: 2, name: 'Starting Walplay' })).toBeVisible()
    expect(screen.getByText(/free server sleeps/i)).toBeVisible()
    expect(container.querySelector('.animate-pulse')).toBeNull()
    expect(container.innerHTML).toContain('motion-reduce:animate-none')
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull()
  })

  it('exposes the failure surfaces as alerts with accessible retry actions', async () => {
    const failed = await renderWithProviders(
      <ReadinessFailureScreen phase="failed" onRetry={() => undefined} />
    )
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
    expect(seriousViolations((await runAxe(failed.container)).violations)).toEqual([])

    failed.unmount()

    const offline = await renderWithProviders(
      <ReadinessFailureScreen phase="offline" onRetry={() => undefined} />
    )
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
    expect(seriousViolations((await runAxe(offline.container)).violations)).toEqual([])
  })
})
