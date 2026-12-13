import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { renderWithProviders } from '@/test/renderWithProviders'

import { ImageWithFallback } from './ImageWithFallback'

const Fallback = ({ named = false }: { readonly named?: boolean }) => (
  <span
    {...(named ? { role: 'img', 'aria-label': 'Title poster fallback' } : { 'aria-hidden': true })}
  >
    Fallback content
  </span>
)

describe('ImageWithFallback', () => {
  it('renders the image with passthrough responsive and loading attributes', async () => {
    await renderWithProviders(
      <ImageWithFallback
        src="https://image.example.test/poster.jpg"
        srcSet="https://image.example.test/poster.jpg 342w, https://image.example.test/large.jpg 780w"
        sizes="(min-width: 1024px) 20vw, 50vw"
        loading="lazy"
        decoding="async"
        alt=""
        aria-hidden="true"
        fallback={<Fallback />}
      />
    )

    const image = document.querySelector('img') as HTMLImageElement
    expect(image).toHaveAttribute('src', 'https://image.example.test/poster.jpg')
    expect(image).toHaveAttribute('srcset', expect.stringContaining('780w'))
    expect(image).toHaveAttribute('sizes', '(min-width: 1024px) 20vw, 50vw')
    expect(image).toHaveAttribute('loading', 'lazy')
    expect(image).toHaveAttribute('decoding', 'async')
    expect(image).toHaveAttribute('data-image-state', 'loading')

    fireEvent.load(image)
    expect(image).toHaveAttribute('data-image-state', 'loaded')
  })

  it('swaps to the fallback on failure without leaving a broken image', async () => {
    const onError = vi.fn()
    const { container } = await renderWithProviders(
      <div className="aspect-[2/3] w-40">
        <ImageWithFallback
          src="https://image.example.test/poster.jpg"
          alt=""
          fallback={<Fallback />}
          onError={onError}
        />
      </div>
    )

    const image = container.querySelector('img') as HTMLImageElement
    fireEvent.error(image)

    expect(container.querySelector('img')).toBeNull()
    expect(screen.getByTestId('image-fallback')).toHaveAttribute('data-image-state', 'failed')
    expect(screen.getByText('Fallback content')).toBeVisible()
    expect(onError).toHaveBeenCalledTimes(1)
    expect(container.firstElementChild?.className).toContain('aspect-[2/3]')
  })

  it('resets failure state when the source changes so a new source can retry', async () => {
    const { container, rerender } = await renderWithProviders(
      <ImageWithFallback
        src="https://image.example.test/first.jpg"
        alt=""
        fallback={<Fallback />}
      />
    )

    fireEvent.error(container.querySelector('img') as HTMLImageElement)
    expect(container.querySelector('img')).toBeNull()

    rerender(
      <ImageWithFallback
        src="https://image.example.test/second.jpg"
        alt=""
        fallback={<Fallback />}
      />
    )

    const image = container.querySelector('img') as HTMLImageElement
    expect(image).toHaveAttribute('src', 'https://image.example.test/second.jpg')
    expect(image).toHaveAttribute('data-image-state', 'loading')
  })

  it('arms a below-the-fold fade only after layout and completes on load', async () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      top: 2000,
      bottom: 2200,
      left: 0,
      right: 100,
      width: 100,
      height: 200,
      x: 0,
      y: 2000,
      toJSON: () => ({}),
    })
    await renderWithProviders(
      <ImageWithFallback
        src="https://image.example.test/poster.jpg"
        alt=""
        fallback={<Fallback />}
      />
    )

    const image = document.querySelector('img') as HTMLImageElement
    expect(image).toHaveAttribute('data-image-armed', 'true')
    expect(image.className).toContain('opacity-0')

    fireEvent.load(image)
    expect(image).toHaveAttribute('data-image-state', 'loaded')
    expect(image.className).toContain('opacity-100')
    ;(
      HTMLElement.prototype.getBoundingClientRect as unknown as { mockRestore?: () => void }
    ).mockRestore?.()
  })

  it('never fades or lazy-loads a priority image', async () => {
    await renderWithProviders(
      <ImageWithFallback
        priority
        src="https://image.example.test/poster.jpg"
        alt=""
        fallback={<Fallback />}
      />
    )

    const image = document.querySelector('img') as HTMLImageElement
    expect(image).toHaveAttribute('loading', 'eager')
    expect(image).toHaveAttribute('fetchpriority', 'high')
    expect(image).not.toHaveAttribute('data-image-armed')
  })

  it('renders the fallback immediately when no source is supplied', async () => {
    await renderWithProviders(
      <ImageWithFallback src={undefined} alt="" fallback={<Fallback named />} />
    )
    expect(document.querySelector('img')).toBeNull()
    expect(screen.getByRole('img', { name: 'Title poster fallback' })).toBeVisible()
  })

  it('keeps a decorative fallback hidden from assistive technology', async () => {
    await renderWithProviders(<ImageWithFallback src={undefined} alt="" fallback={<Fallback />} />)
    const fallback = screen.getByText('Fallback content')
    expect(fallback).toHaveAttribute('aria-hidden', 'true')
  })
})
