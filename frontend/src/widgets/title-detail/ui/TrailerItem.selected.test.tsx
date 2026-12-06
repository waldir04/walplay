import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { TrailerItem } from './TrailerItem'
import { renderWithProviders } from '@/test/renderWithProviders'
import { trailerVideo } from '@/test/fixtures/trailer'

describe('TrailerItem selected treatment', () => {
  it('uses the shared selected surface without a visible Selected label', async () => {
    await renderWithProviders(
      <TrailerItem video={trailerVideo()} selected playing={false} onSelect={vi.fn()} />
    )

    const item = screen.getByRole('listitem')
    expect(item).toHaveAttribute('aria-current', 'true')
    expect(item.className).toContain('border-primary')
    expect(item.className).toContain('bg-primary/10')
    expect(screen.queryByText('Selected')).toBeNull()
    expect(screen.getByRole('button', { name: 'Play Official Trailer' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
  })

  it('keeps focus visually distinct from selection', async () => {
    await renderWithProviders(
      <TrailerItem video={trailerVideo()} selected={false} playing={false} onSelect={vi.fn()} />
    )

    const item = screen.getByRole('listitem')
    const play = screen.getByRole('button', { name: 'Play Official Trailer' })
    expect(item).not.toHaveAttribute('aria-current')
    expect(item.className).toContain('border-border')
    expect(play.className).toContain('focus-visible:outline-focus')
    expect(play).toHaveAttribute('aria-pressed', 'false')
  })
})
