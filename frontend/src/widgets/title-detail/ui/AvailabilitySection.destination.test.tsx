import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import type { AvailableData } from '@/entities/catalog'

import { AvailabilitySection } from './AvailabilitySection'
import {
  availabilityDestinationUrl,
  availabilityMeta,
  availableData,
  noInformationData,
  unsupportedRegionData,
} from '@/test/fixtures/availability'
import { renderWithProviders } from '@/test/renderWithProviders'

const renderState = async (
  data:
    AvailableData | ReturnType<typeof noInformationData> | ReturnType<typeof unsupportedRegionData>
) =>
  renderWithProviders(
    <AvailabilitySection
      region="CO"
      state={{ status: 'ready', data, meta: availabilityMeta(), onRetry: vi.fn() }}
    />
  )

const renderAvailable = (data: AvailableData) => renderState(data)

describe('AvailabilitySection TMDB availability mark', () => {
  it('links exactly the source destination with the TMDB mark only', async () => {
    await renderAvailable(availableData())

    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', availabilityDestinationUrl)
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(link).toHaveAccessibleName(/View availability details on TMDB/)
    expect(link).toHaveAccessibleName(/Opens TMDB in a new tab/)
    expect(link.className).toContain('rounded-full')
    expect(link.querySelector('img')).not.toBeNull()

    expect(screen.getAllByRole('link')).toHaveLength(1)
    expect(screen.getAllByRole('button')).toHaveLength(1)
    expect(screen.queryByRole('button', { name: /TMDB availability link/ })).toBeNull()
    expect(screen.queryByText('View availability details')).toBeNull()
    expect(screen.queryByText(/Opens www\.themoviedb\.org in a new tab/)).toBeNull()
  })

  it('explains the warning from the mark tooltip without a separate information control', async () => {
    const user = userEvent.setup()
    const address = window.location.pathname
    await renderAvailable(availableData())

    const mark = screen.getByRole('link')
    await user.hover(mark)
    expect(screen.getByRole('tooltip')).toHaveTextContent(
      'Leaves Walplay. Opens TMDB in a new tab.'
    )
    expect(screen.queryByRole('button', { name: /TMDB availability link/ })).toBeNull()
    expect(window.location.pathname).toBe(address)
  })

  it('renders an accessible TMDB fallback when the mark asset fails', async () => {
    await renderAvailable(availableData())
    const link = screen.getByRole('link')
    fireEvent.error(link.querySelector('img') as HTMLImageElement)

    expect(link.querySelector('img')).toBeNull()
    expect(screen.getByText('TMDB')).toBeVisible()
    expect(link).toHaveAttribute('href', availabilityDestinationUrl)
  })

  it('keeps the destination for a no-information result', async () => {
    await renderState(noInformationData())
    expect(screen.getByRole('link')).toHaveAttribute('href', availabilityDestinationUrl)
  })

  it.each([
    ['absent', undefined],
    ['malformed', { url: 'not-a-url' }],
    ['unauthorized scheme', { url: 'http://www.themoviedb.org/movie/550/watch' }],
    ['non-TMDB host', { url: 'https://evil.example.test/movie/550/watch' }],
    ['credentialed host', { url: 'https://user:pass@www.themoviedb.org/movie/550/watch' }],
  ])('omits the mark when the destination is %s', async (_label, destination) => {
    const data = {
      state: 'available',
      region: 'CO',
      groups: [{ category: 'free', providers: [{ name: 'Free service' }] }],
      ...(destination === undefined ? {} : { destination }),
    } as AvailableData
    await renderAvailable(data)

    expect(screen.queryByRole('link')).toBeNull()
    expect(screen.queryByRole('img', { name: 'TMDB' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'About the TMDB availability link' })).toBeNull()
    expect(screen.getByRole('img', { name: 'Free service' })).toBeInTheDocument()
  })

  it('shows no mark, freshness, or offers for an unsupported region', async () => {
    await renderState(unsupportedRegionData('FR'))
    expect(screen.queryByRole('link')).toBeNull()
    expect(screen.queryByRole('listitem')).toBeNull()
    expect(screen.getByText('Region not supported')).toBeInTheDocument()
  })
})
