import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { i18n } from '@/app/i18n'
import { TrailerSection } from './TrailerSection'
import { stubMeasuredWidth } from '@/test/measuredWidth'
import { availableTrailerEnvelope, trailerVideos } from '@/test/fixtures/trailer'
import { renderWithProviders } from '@/test/renderWithProviders'

const renderReady = () => {
  const envelope = availableTrailerEnvelope(trailerVideos())
  return renderWithProviders(
    <TrailerSection
      state={{ status: 'ready', data: envelope.data, meta: envelope.meta, onRetry: vi.fn() }}
    />
  )
}

describe('TrailerSection language changes', () => {
  it('localizes Walplay labels without interrupting or replacing active playback', async () => {
    stubMeasuredWidth(800)
    const user = userEvent.setup()
    await renderReady()

    await user.click(screen.getAllByRole('button', { name: 'Play Official Trailer' })[0]!)
    const frame = document.querySelector('iframe')
    expect(frame).not.toBeNull()
    const source = frame?.getAttribute('src')

    await act(async () => {
      await i18n.changeLanguage('es')
    })

    expect(screen.getByRole('heading', { level: 2, name: 'Videos' })).toBeInTheDocument()
    expect(document.querySelector('iframe')).toBe(frame)
    expect(document.querySelector('iframe')).toHaveAttribute('src', source)
    expect(
      screen.getAllByRole('button', { name: /Reproducir Official Trailer/ }).length
    ).toBeGreaterThan(0)
    expect(screen.getAllByText('Official Trailer').length).toBeGreaterThan(0)
    const list = screen.getByRole('list', { name: 'Videos disponibles' })
    expect(within(list).getAllByRole('listitem').length).toBeGreaterThan(0)
  })
})
