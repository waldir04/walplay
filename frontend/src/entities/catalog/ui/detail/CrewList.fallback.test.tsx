import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderWithProviders } from '@/test/renderWithProviders'

import { CrewList } from './CrewList'

const crew = [
  {
    name: 'David Fincher',
    role: 'director' as const,
    profile: { url: 'https://image.example.test/w185/fincher.jpg' },
  },
]

describe('CrewList image fallback', () => {
  it('keeps the crew row and its role when the portrait fails', async () => {
    const { container } = await renderWithProviders(<CrewList crew={crew} />)
    const item = screen.getByRole('listitem')
    expect(item.className).toContain('rounded-card')

    fireEvent.error(container.querySelector('img') as HTMLImageElement)

    expect(container.querySelector('img')).toBeNull()
    expect(screen.getByText('David Fincher')).toBeInTheDocument()
    expect(screen.getByText('Director')).toBeInTheDocument()
    expect(screen.queryByRole('status')).toBeNull()
    expect(container.querySelector('[data-image-state="failed"]')).not.toBeNull()
  })
})
