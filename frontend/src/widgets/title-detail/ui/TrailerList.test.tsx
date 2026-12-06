import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { TrailerList } from './TrailerList'
import { renderWithProviders } from '@/test/renderWithProviders'
import { trailerVideo } from '@/test/fixtures/trailer'

const videos = (count: number) =>
  Array.from({ length: count }, (_, index) => {
    const videoId = `video${String(index).padStart(7, '0')}`
    return trailerVideo({
      id: `youtube:${videoId}`,
      videoId,
      title: `Video ${index + 1}`,
      type: index === 0 ? 'trailer' : 'clip',
    })
  })

const renderList = (count: number) =>
  renderWithProviders(
    <TrailerList
      videos={videos(count)}
      selectedId={videos(count)[0]!.id}
      playingVideoId={null}
      onSelect={vi.fn()}
    />
  )

const setScrollGeometry = (
  element: HTMLElement,
  {
    scrollWidth,
    clientWidth,
    scrollLeft,
  }: Record<'scrollWidth' | 'clientWidth' | 'scrollLeft', number>
): void => {
  Object.defineProperty(element, 'scrollWidth', { configurable: true, value: scrollWidth })
  Object.defineProperty(element, 'clientWidth', { configurable: true, value: clientWidth })
  Object.defineProperty(element, 'scrollLeft', { configurable: true, value: scrollLeft })
}

describe('TrailerList', () => {
  it.each([1, 6, 7, 24])(
    'renders every delivered video for a %i-video inventory',
    async (count) => {
      await renderList(count)
      const list = screen.getByRole('list', { name: 'Available videos' })
      expect(within(list).getAllByRole('listitem')).toHaveLength(count)
      expect(
        screen.queryByRole('button', { name: /Show more videos|Show fewer videos/ })
      ).toBeNull()
      expect(screen.queryByText(/Showing all \d+ videos/)).toBeNull()
    }
  )

  it('renders the last video of a large inventory without expansion', async () => {
    await renderList(24)
    expect(screen.getByText('Video 24')).toBeInTheDocument()
  })

  it('renders nothing and no carousel controls for an empty inventory', async () => {
    const { container } = await renderWithProviders(
      <TrailerList videos={[]} selectedId={undefined} playingVideoId={null} onSelect={vi.fn()} />
    )
    expect(container).toBeEmptyDOMElement()
    expect(screen.queryByRole('button', { name: /Scroll Available videos/ })).toBeNull()
  })

  it('recalculates boundary controls after scrolling and resizing', async () => {
    await renderList(24)
    const scrollArea = document.querySelector('.overflow-x-auto') as HTMLElement
    const previous = screen.getByRole('button', { name: 'Scroll Available videos backward' })
    const next = screen.getByRole('button', { name: 'Scroll Available videos forward' })

    setScrollGeometry(scrollArea, { scrollWidth: 1000, clientWidth: 400, scrollLeft: 0 })
    act(() => scrollArea.dispatchEvent(new Event('scroll', { bubbles: true })))
    expect(previous).toBeDisabled()
    expect(next).toBeEnabled()

    setScrollGeometry(scrollArea, { scrollWidth: 1000, clientWidth: 400, scrollLeft: 600 })
    act(() => scrollArea.dispatchEvent(new Event('scroll', { bubbles: true })))
    expect(previous).toBeEnabled()
    expect(next).toBeDisabled()

    setScrollGeometry(scrollArea, { scrollWidth: 1400, clientWidth: 400, scrollLeft: 600 })
    act(() => window.dispatchEvent(new Event('resize')))
    expect(next).toBeEnabled()
  })

  it('keeps every card with a play control and creates no player before activation', async () => {
    const user = userEvent.setup()
    await renderList(8)
    expect(screen.getAllByRole('button', { name: /^Play Video/ })).toHaveLength(8)
    expect(document.querySelector('iframe')).toBeNull()
    expect(document.querySelector('video')).toBeNull()

    await user.click(screen.getByRole('button', { name: /Play Video 7/ }))
    expect(document.querySelector('iframe')).toBeNull()
  })
})
