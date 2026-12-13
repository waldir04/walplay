import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { AvailabilityAttribution, ProviderAttribution } from '@/widgets/provider-attribution'

import { AvailabilitySection } from './AvailabilitySection'
import { availabilityMeta, availableData } from '@/test/fixtures/availability'
import { renderWithProviders } from '@/test/renderWithProviders'

describe('service identity marks', () => {
  it('keeps the page-level TMDB attribution non-linked and separate', async () => {
    const { container } = await renderWithProviders(<ProviderAttribution />)

    const mark = container.querySelector('img')
    expect(mark).toHaveAttribute('alt', 'TMDB')
    expect(mark?.closest('a')).toBeNull()
    expect(container.querySelector('a')).toBeNull()
    expect(container.textContent).toContain(
      'This product uses the TMDB API but is not endorsed or certified by TMDB.'
    )
  })

  it('keeps the JustWatch attribution visible, textual, and non-interactive', async () => {
    const { container } = await renderWithProviders(<AvailabilityAttribution />)

    expect(container.textContent).toContain('Availability data provided by JustWatch')
    expect(container.querySelector('a')).toBeNull()
    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('[role="button"]')).toBeNull()
  })

  it('shows both service identities together without describing one as the other', async () => {
    const { container } = await renderWithProviders(
      <div>
        <ProviderAttribution />
        <AvailabilitySection
          region="CO"
          state={{
            status: 'ready',
            data: availableData(),
            meta: availabilityMeta(),
            onRetry: vi.fn(),
          }}
          attribution={<AvailabilityAttribution />}
        />
      </div>
    )

    expect(screen.getByText('Availability data provided by JustWatch')).toBeVisible()
    expect(container.textContent).toContain('not endorsed or certified by TMDB')
    expect(container.textContent).not.toContain('JustWatch is not endorsed')
    expect(container.textContent).not.toContain('TMDB availability data provided by JustWatch')
    const marks = screen.getAllByRole('img').filter((image) => image.getAttribute('alt') === 'TMDB')
    expect(marks).toHaveLength(1)
    expect(marks[0]?.closest('a')).toBeNull()
  })
})
