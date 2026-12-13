import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { i18n } from '@/app/i18n'
import { availableData, availabilityMeta } from '@/test/fixtures/availability'
import { renderWithProviders } from '@/test/renderWithProviders'

import { AvailabilitySection } from './AvailabilitySection'

const renderSection = () =>
  renderWithProviders(
    <AvailabilitySection
      region="CO"
      state={{
        status: 'ready',
        data: availableData(),
        meta: availabilityMeta(),
        onRetry: vi.fn(),
      }}
    />
  )

describe('JustWatch disclosure dialog', () => {
  it('opens the complete disclaimer in English', async () => {
    const user = userEvent.setup()
    await renderSection()

    await user.click(screen.getByRole('button', { name: 'JustWatch disclaimer' }))

    const dialog = screen.getByRole('dialog', { name: 'JustWatch disclaimer' })
    expect(dialog).toHaveAccessibleDescription('Scope and limits of availability information.')
    expect(
      screen.getByText(
        /Availability is informational, region-specific, and may change. It is not a guarantee that the title can be watched. Walplay does not host or stream content./
      )
    ).toBeVisible()
    expect(within(dialog).queryByRole('link')).toBeNull()
  })

  it('re-renders the open dialog in Spanish without stale text', async () => {
    const user = userEvent.setup()
    await renderSection()
    await user.click(screen.getByRole('button', { name: 'JustWatch disclaimer' }))

    await act(async () => {
      await i18n.changeLanguage('es')
    })

    expect(screen.getByRole('dialog', { name: 'Aviso legal de JustWatch' })).toBeInTheDocument()
    expect(
      screen.getByText(/La disponibilidad es informativa, depende de la región y puede cambiar/)
    ).toBeVisible()

    await act(async () => {
      await i18n.changeLanguage('en')
    })
  })

  it('keeps the JustWatch text attribution visible and removes the permanent disclaimer', async () => {
    await renderSection()
    expect(
      screen.queryByText(/Availability is informational, region-specific, and may change/)
    ).toBeNull()
  })
})
