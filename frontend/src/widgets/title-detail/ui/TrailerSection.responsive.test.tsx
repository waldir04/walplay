import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { TrailerSection } from './TrailerSection'
import { stubMeasuredWidth } from '@/test/measuredWidth'
import { availableTrailerEnvelope, trailerVideo } from '@/test/fixtures/trailer'
import { renderWithProviders } from '@/test/renderWithProviders'

const renderWithVideos = async (videos = [trailerVideo()]) => {
  const envelope = availableTrailerEnvelope(videos)
  return renderWithProviders(
    <TrailerSection
      state={{
        status: 'ready',
        data: envelope.data,
        meta: envelope.meta,
        onRetry: vi.fn(),
      }}
    />
  )
}

describe('TrailerSection responsive layout', () => {
  it.each([360, 768, 1024, 1440])('uses fluid containers at %i px', async (width) => {
    stubMeasuredWidth(width)
    const { container } = await renderWithVideos()

    const section = screen.getByRole('region', { name: 'Videos' })
    expect(section.className).toContain('min-w-0')
    expect(container.querySelector('.aspect-video')).not.toBeNull()
    expect(document.body.textContent).not.toMatch(/overflow-x/)
    expect(container.querySelectorAll('[class*="w-["]')).toHaveLength(0)
  })

  it('keeps the complete video inventory inside the contained carousel at every width', async () => {
    const manyVideos = Array.from({ length: 24 }, (_, index) =>
      trailerVideo({
        id: `youtube:video${String(index).padStart(7, '0')}`,
        videoId: `video${String(index).padStart(7, '0')}`,
        title: `Video ${index + 1}`,
        type: 'clip',
      })
    )

    for (const width of [360, 768, 1024, 1440]) {
      stubMeasuredWidth(width)
      const { unmount, container } = await renderWithVideos(manyVideos)

      const list = screen.getByRole('list', { name: 'Available videos' })
      expect(list.querySelectorAll(':scope > li')).toHaveLength(24)
      expect(list.className).toContain('w-max')
      expect(list.className).toContain('min-w-full')
      expect(list.parentElement?.className).toContain('overflow-x-auto')
      const cards = container.querySelectorAll('li.w-64')
      expect(cards).toHaveLength(24)
      for (const card of cards) {
        expect(card.className).toContain('shrink-0')
      }
      expect(
        screen.queryByRole('button', { name: /Show more videos|Show fewer videos/ })
      ).toBeNull()
      unmount()
    }
  })

  it('falls back to the external destination at 360 px', async () => {
    stubMeasuredWidth(300)
    await renderWithVideos()

    expect(screen.getByText('The player cannot be shown at this width')).toBeInTheDocument()
    expect(document.querySelector('iframe')).toBeNull()
    expect(screen.getAllByRole('link', { name: /Watch on YouTube/ })[0]!).toBeInTheDocument()
  })

  it('reserves a 16:9 area before activation and while playing', async () => {
    stubMeasuredWidth(1024)
    const user = userEvent.setup()
    const { container } = await renderWithVideos()

    await user.click(screen.getAllByRole('button', { name: 'Play Official Trailer' })[0]!)
    const player = container.querySelector('.aspect-video')
    expect(player).not.toBeNull()
    expect(player?.className).toContain('w-full')
    expect(player?.querySelector('iframe')).not.toBeNull()
  })

  it('wraps long titles and long platform text without clipping', async () => {
    stubMeasuredWidth(768)
    const longTitle = 'Trailer '.repeat(40).trim()
    await renderWithVideos([trailerVideo({ title: longTitle })])

    expect(screen.getAllByText(longTitle)[0]).toHaveClass('break-words')
    const actionRow = screen
      .getAllByRole('button', { name: `Play ${longTitle}` })[0]!
      .closest('div')
    expect(actionRow?.className).toContain('flex-wrap')
  })

  it('keeps controls usable at a narrow width with wrapping', async () => {
    stubMeasuredWidth(320)
    await renderWithVideos()

    const external = screen.getAllByRole('link', { name: /Watch on YouTube/ })[0]!
    expect(external.className).toContain('h-11')
    expect(external.className).toContain('w-11')
    expect(external.className).toContain('rounded-full')
  })
})
