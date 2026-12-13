import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { episodes } from '@/test/fixtures/detail'
import { renderWithProviders } from '@/test/renderWithProviders'

import { EpisodeList } from './EpisodeList'

describe('EpisodeList image fallback', () => {
  it('keeps the episode card and its metadata when a still fails', async () => {
    const { container } = await renderWithProviders(<EpisodeList episodes={episodes()} />)
    const item = screen.getAllByRole('listitem')[0]!
    expect(item).toBeInTheDocument()

    fireEvent.error(container.querySelector('img') as HTMLImageElement)

    expect(container.querySelector('img')).toBeNull()
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByRole('heading', { level: 3, name: 'Secrets' })).toBeInTheDocument()
    expect(container.querySelector('[data-image-state="failed"]')).not.toBeNull()
  })
})
