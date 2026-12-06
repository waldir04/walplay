import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderWithProviders } from '@/test/renderWithProviders'

import { CrewList } from './CrewList'

const profile = { url: 'https://image.example.test/w185/fincher.jpg' }
const url = 'https://www.themoviedb.org/person/7467'

describe('CrewList person profile links', () => {
  it('links the portrait, name, and icon to the same TMDB profile', async () => {
    const { container } = await renderWithProviders(
      <CrewList crew={[{ name: 'David Fincher', role: 'director', personId: 7467, profile }]} />
    )

    const links = Array.from(container.querySelectorAll('a'))
    expect(links).toHaveLength(3)
    for (const link of links) {
      expect(link).toHaveAttribute('href', url)
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }
    expect(links.filter((link) => link.textContent === 'David Fincher')).toHaveLength(1)
    expect(screen.getByText('Director')).toBeInTheDocument()
  })

  it('keeps the crew role informational while the name and icon link', async () => {
    await renderWithProviders(
      <CrewList crew={[{ name: 'David Fincher', role: 'director', personId: 7467 }]} />
    )
    const role = screen.getByText('Director')
    expect(role.closest('a')).toBeNull()
    expect(screen.getAllByRole('link')).toHaveLength(2)
  })

  it('renders no link or icon for a portrait without a valid identifier', async () => {
    const { container } = await renderWithProviders(
      <CrewList crew={[{ name: 'David Fincher', role: 'director', profile }]} />
    )
    expect(container.querySelector('a')).toBeNull()
    expect(screen.queryByRole('link')).toBeNull()
    expect(screen.getByText('David Fincher')).toBeInTheDocument()
  })

  it.each([0, -1, 1.5, Number.NaN])(
    'renders no link or icon for the invalid identifier %s',
    async (personId) => {
      const { container } = await renderWithProviders(
        <CrewList crew={[{ name: 'David Fincher', role: 'director', profile, personId }]} />
      )
      expect(container.querySelector('a')).toBeNull()
      expect(screen.queryByRole('link')).toBeNull()
    }
  )
})
