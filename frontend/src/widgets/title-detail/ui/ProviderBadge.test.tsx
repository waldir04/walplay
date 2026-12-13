import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { renderWithProviders } from '@/test/renderWithProviders'

import { ProviderBadge } from './ProviderBadge'

describe('ProviderBadge', () => {
  it('renders a circular elevated, named, non-interactive mark with a centered logo', async () => {
    await renderWithProviders(
      <ProviderBadge name="HBO Max" logo={{ url: 'https://image.example.test/w92/hbo.png' }} />
    )

    const badge = screen.getByRole('img', { name: 'HBO Max' })
    expect(badge.className).toContain('h-12')
    expect(badge.className).toContain('w-12')
    expect(badge.className).toContain('rounded-full')
    expect(badge.className).toContain('items-center')
    expect(badge.className).toContain('justify-center')
    expect(badge).not.toHaveAttribute('role', 'button')
    expect(badge).not.toHaveAttribute('role', 'link')
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.queryByRole('link')).toBeNull()
    expect(screen.queryByText('HBO Max')).toBeNull()

    const image = badge.querySelector('img') as HTMLImageElement
    expect(image.className).toContain('object-contain')
    expect(image).toHaveAttribute('loading', 'lazy')
  })

  it('shows initials in the same container when no logo is supplied', async () => {
    await renderWithProviders(<ProviderBadge name="Movistar Play" />)

    expect(screen.getByRole('img', { name: 'Movistar Play' })).toBeInTheDocument()
    expect(screen.getByText('MP')).toBeVisible()
    expect(document.querySelector('img')).toBeNull()
  })

  it('replaces a failed logo with initials and no broken-image indicator', async () => {
    await renderWithProviders(
      <ProviderBadge
        name="Google Play Movies"
        logo={{ url: 'https://image.example.test/w92/google.png' }}
      />
    )

    fireEvent.error(document.querySelector('img') as HTMLImageElement)

    expect(document.querySelector('img')).toBeNull()
    expect(screen.getByText('GP')).toBeVisible()
    expect(screen.getByRole('img', { name: 'Google Play Movies' })).toBeInTheDocument()
  })

  it('recovers and retries when a successful source changes and then fails', async () => {
    const { rerender } = await renderWithProviders(
      <ProviderBadge name="HBO Max" logo={{ url: 'https://image.example.test/first.png' }} />
    )
    const first = document.querySelector('img') as HTMLImageElement
    fireEvent.load(first)

    rerender(
      <ProviderBadge name="HBO Max" logo={{ url: 'https://image.example.test/second.png' }} />
    )
    const second = document.querySelector('img') as HTMLImageElement
    expect(second).toHaveAttribute('src', 'https://image.example.test/second.png')
    fireEvent.error(second)
    expect(document.querySelector('img')).toBeNull()
    expect(screen.getByText('HM')).toBeVisible()
  })

  it('exposes its tooltip on hover without performing an action', async () => {
    const user = userEvent.setup()
    await renderWithProviders(<ProviderBadge name="HBO Max" />)

    const badge = screen.getByRole('img', { name: 'HBO Max' })
    await user.hover(badge)
    expect(screen.getByRole('tooltip')).toHaveTextContent('HBO Max')
    expect(badge).toHaveAttribute('aria-describedby', screen.getByRole('tooltip').id)
  })
})
