import { fireEvent, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import type { AvailableData } from '@/entities/catalog'
import { availabilityMeta } from '@/test/fixtures/availability'
import { renderWithProviders } from '@/test/renderWithProviders'

import { AvailabilitySection } from './AvailabilitySection'

const renderWithProvidersData = async (data: AvailableData) => {
  const result = await renderWithProviders(
    <AvailabilitySection
      region="CO"
      state={{ status: 'ready', data, meta: availabilityMeta(), onRetry: vi.fn() }}
    />
  )
  return result
}

describe('AvailabilitySection provider badges', () => {
  it('renders an initials fallback in the circular badge when no logo is supplied', async () => {
    await renderWithProvidersData({
      state: 'available',
      region: 'CO',
      groups: [{ category: 'free', providers: [{ name: 'Free service' }] }],
    })

    expect(document.querySelectorAll('img')).toHaveLength(0)
    expect(screen.queryByText('Free service')).toBeNull()
    expect(screen.getByRole('img', { name: 'Free service' })).toBeVisible()
    expect(screen.getByText('FS')).toBeVisible()
  })

  it('renders a centered logo inside the circular badge with no adjacent name text', async () => {
    const { container } = await renderWithProvidersData({
      state: 'available',
      region: 'CO',
      groups: [
        {
          category: 'subscription',
          providers: [
            {
              name: 'HBO Max',
              logo: { url: 'https://image.example.test/w92/hbo.png' },
            },
          ],
        },
      ],
    })

    const badge = screen.getByRole('img', { name: 'HBO Max' })
    expect(badge.className).toContain('h-12')
    expect(badge.className).toContain('w-12')
    expect(badge.className).toContain('rounded-full')
    const image = container.querySelector('img')
    expect(image).not.toBeNull()
    expect(image?.className).toContain('object-contain')
    expect(screen.queryByText('HBO Max')).toBeNull()
  })

  it('falls back to initials without a broken image on error', async () => {
    await renderWithProvidersData({
      state: 'available',
      region: 'CO',
      groups: [
        {
          category: 'subscription',
          providers: [
            {
              name: 'Movistar Play',
              logo: { url: 'https://image.example.test/w92/movistar.png' },
            },
          ],
        },
      ],
    })

    fireEvent.error(document.querySelector('img') as HTMLImageElement)

    expect(document.querySelectorAll('img')).toHaveLength(0)
    expect(screen.getByText('MP')).toBeVisible()
    expect(screen.getByRole('img', { name: 'Movistar Play' })).toBeInTheDocument()
  })

  it('preserves category grouping and source order around the badges', async () => {
    await renderWithProvidersData({
      state: 'available',
      region: 'CO',
      groups: [
        {
          category: 'subscription',
          providers: [{ name: 'HBO Max' }, { name: 'Movistar Play' }],
        },
        {
          category: 'rent',
          providers: [{ name: 'Google Play Movies' }],
        },
      ],
    })

    const headings = screen
      .getAllByRole('heading', { level: 3 })
      .map((heading) => heading.textContent)
    expect(headings).toEqual(['Included with a subscription', 'Rent'])
    const subscription = screen
      .getByRole('heading', { name: 'Included with a subscription' })
      .closest('section') as HTMLElement
    expect(
      within(subscription)
        .getAllByRole('img')
        .map((badge) => badge.getAttribute('aria-label'))
    ).toEqual(['HBO Max', 'Movistar Play'])
  })

  it('keeps long and non-Latin provider names as the accessible badge names', async () => {
    await renderWithProvidersData({
      state: 'available',
      region: 'CO',
      groups: [
        {
          category: 'buy',
          providers: [{ name: 'Proveedor de películas en línea' }, { name: '映画ストア' }],
        },
      ],
    })

    expect(screen.getByRole('img', { name: 'Proveedor de películas en línea' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: '映画ストア' })).toBeInTheDocument()
  })
})
