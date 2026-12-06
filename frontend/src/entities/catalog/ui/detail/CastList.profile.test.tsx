import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { renderWithProviders } from '@/test/renderWithProviders'

import { CastList } from './CastList'

const profile = { url: 'https://image.example.test/w185/norton.jpg' }
const url = 'https://www.themoviedb.org/person/819'

const renderCast = (credit: { name: string; character?: string; personId?: number }) =>
  renderWithProviders(<CastList cast={[{ ...credit, profile }]} />)

describe('CastList person profile links', () => {
  it('links the portrait, name, and icon to the same TMDB profile', async () => {
    const { container } = await renderWithProviders(
      <CastList
        cast={[{ name: 'Edward Norton', character: 'The Narrator', personId: 819, profile }]}
      />
    )

    const links = Array.from(container.querySelectorAll('a'))
    expect(links).toHaveLength(3)
    for (const link of links) {
      expect(link).toHaveAttribute('href', url)
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }
    expect(links.filter((link) => link.textContent === 'Edward Norton')).toHaveLength(1)
    expect(screen.getByText('as The Narrator')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'View profile on TMDB. Opens in a new tab' })
    ).toHaveAttribute('aria-label', expect.stringContaining('Opens in a new tab'))
  })

  it('links the name and icon when the portrait is missing', async () => {
    const { container } = await renderWithProviders(
      <CastList cast={[{ name: 'Edward Norton', personId: 819 }]} />
    )
    const links = Array.from(container.querySelectorAll('a'))
    expect(links).toHaveLength(2)
    for (const link of links) {
      expect(link).toHaveAttribute('href', url)
    }
    expect(container.querySelector('[data-image-state="failed"]')).not.toBeNull()
  })

  it('shows a localized tooltip on the external-link icon', async () => {
    const user = userEvent.setup()
    await renderCast({ name: 'Edward Norton', personId: 819 })
    const icon = screen.getByRole('link', { name: 'View profile on TMDB. Opens in a new tab' })
    await user.hover(icon)
    expect(screen.getByRole('tooltip')).toHaveTextContent('View profile on TMDB')
  })

  it('keeps a portrait without a valid identifier non-clickable', async () => {
    const { container } = await renderWithProviders(
      <CastList cast={[{ name: 'Edward Norton', profile }]} />
    )
    expect(container.querySelector('a')).toBeNull()
    expect(screen.queryByRole('img')).toBeNull()
    expect(screen.getByText('Edward Norton')).toBeInTheDocument()
  })

  it.each([0, -1, 1.5, Number.NaN])(
    'renders no link or icon for the invalid identifier %s',
    async (personId) => {
      const { container } = await renderWithProviders(
        <CastList cast={[{ name: 'Edward Norton', profile, personId }]} />
      )
      expect(container.querySelector('a')).toBeNull()
      expect(screen.queryByRole('link')).toBeNull()
    }
  )

  it('never derives a destination from the person name', async () => {
    const { container } = await renderWithProviders(
      <CastList cast={[{ name: 'Edward Norton', profile }]} />
    )
    expect(container.innerHTML).not.toContain('themoviedb.org/person')
  })
})
