import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { AvailabilityRegionSelector } from '@/features/select-availability-region'
import type { AvailableData } from '@/entities/catalog'

import { AvailabilitySection } from './AvailabilitySection'
import type { AvailabilitySectionProps } from './AvailabilitySection'
import { availableData, availabilityMeta } from '@/test/fixtures/availability'
import { renderWithProviders } from '@/test/renderWithProviders'

const renderSection = async (props: Partial<AvailabilitySectionProps> = {}) =>
  renderWithProviders(
    <AvailabilitySection
      region="CO"
      state={{
        status: 'ready',
        data: availableData(),
        meta: availabilityMeta(),
        onRetry: vi.fn(),
      }}
      {...props}
    />
  )

describe('AvailabilitySection available state', () => {
  it('renders the heading and places the selector where the region line used to be', async () => {
    await renderSection({
      regionSelector: (
        <AvailabilityRegionSelector value="CO" regions={['CO', 'US']} onChange={vi.fn()} />
      ),
    })

    expect(screen.getByRole('heading', { level: 2, name: 'Where to watch' })).toBeInTheDocument()
    expect(screen.getByLabelText('Availability region')).toBeInTheDocument()
    expect(screen.queryByText(/Availability in Colombia/)).toBeNull()
    const section = screen.getByRole('region', { name: 'Where to watch' })
    expect(section).not.toHaveAttribute('aria-describedby', 'availability-region-context')
    expect(section.querySelector('#availability-region-context')).toBeNull()
  })

  it('renders categories in the fixed order regardless of source order', async () => {
    const data: AvailableData = {
      state: 'available',
      region: 'CO',
      groups: [
        { category: 'buy', providers: [{ name: 'Buy service' }] },
        { category: 'rent', providers: [{ name: 'Rent service' }] },
        { category: 'subscription', providers: [{ name: 'Streaming service' }] },
      ],
    }
    await renderSection({
      state: { status: 'ready', data, meta: availabilityMeta(), onRetry: vi.fn() },
    })

    const headings = screen
      .getAllByRole('heading', { level: 3 })
      .map((heading) => heading.textContent)
    expect(headings).toEqual(['Included with a subscription', 'Rent', 'Buy'])
  })

  it('renders provider names in source order', async () => {
    await renderSection()

    const badges = screen
      .getAllByRole('img')
      .map((badge) => badge.getAttribute('aria-label'))
      .filter((name) => name !== null && name !== '')
    expect(badges).toEqual(['HBO Max', 'Movistar Play', 'Google Play Movies'])
  })

  it('renders a provider that appears in two categories in both categories', async () => {
    const data: AvailableData = {
      state: 'available',
      region: 'CO',
      groups: [
        { category: 'subscription', providers: [{ name: 'HBO Max' }] },
        { category: 'rent', providers: [{ name: 'HBO Max' }] },
      ],
    }
    await renderSection({
      state: { status: 'ready', data, meta: availabilityMeta(), onRetry: vi.fn() },
    })

    expect(screen.getAllByRole('img', { name: 'HBO Max' })).toHaveLength(2)
  })

  it('never renders provider rows as links', async () => {
    const { container } = await renderSection({
      state: {
        status: 'ready',
        data: {
          state: 'available',
          region: 'CO',
          groups: [{ category: 'free', providers: [{ name: 'Free service' }] }],
        },
        meta: availabilityMeta(),
        onRetry: vi.fn(),
      },
    })

    expect(container.querySelectorAll('a')).toHaveLength(0)
    expect(
      within(screen.getByRole('region', { name: 'Where to watch' })).queryByRole('link')
    ).toBeNull()
  })

  it('does not offer playback, download, or subscription actions', async () => {
    await renderSection()

    expect(screen.getAllByRole('button')).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'JustWatch disclaimer' })).toBeInTheDocument()
    expect(screen.queryByText(/play now|download|subscribe now|start watching/i)).toBeNull()
  })

  it('keeps the attribution visible and the complete disclaimer behind its trigger', async () => {
    await renderSection({ attribution: <p>Availability attribution</p> })

    expect(screen.getByText('Availability attribution')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'JustWatch disclaimer' })).toBeInTheDocument()
    expect(screen.queryByText(/Walplay does not host or stream content/)).toBeNull()
  })
})
