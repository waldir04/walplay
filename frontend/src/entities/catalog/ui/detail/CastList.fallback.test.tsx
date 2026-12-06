import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderWithProviders } from '@/test/renderWithProviders'

import { CastList } from './CastList'

const cast = [
  {
    name: 'Edward Norton',
    character: 'The Narrator',
    profile: { url: 'https://image.example.test/w185/norton.jpg' },
  },
]

describe('CastList image fallback', () => {
  it('reuses the portrait fallback inside the unchanged card layout', async () => {
    const { container } = await renderWithProviders(<CastList cast={cast} />)
    const item = screen.getByRole('listitem')
    expect(item.className).toContain('w-32')

    fireEvent.error(container.querySelector('img') as HTMLImageElement)

    expect(container.querySelector('img')).toBeNull()
    expect(screen.getAllByText('Edward Norton').length).toBeGreaterThanOrEqual(1)
    expect(screen.queryByRole('status')).toBeNull()
    expect(screen.getByRole('listitem').className).toContain('w-32')
    expect(container.querySelector('[data-image-state="failed"]')).not.toBeNull()
  })
})
