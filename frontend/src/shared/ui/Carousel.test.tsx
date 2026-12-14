import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { Carousel } from './Carousel'
import { renderWithProviders } from '@/test/renderWithProviders'

const items = (count: number) => (
  <Carousel label="Cast">
    {Array.from({ length: count }, (_, index) => (
      <li key={index}>Card {index + 1}</li>
    ))}
  </Carousel>
)

const setScrollMetrics = (
  element: HTMLElement,
  { scrollWidth, clientWidth }: { scrollWidth: number; clientWidth: number }
): void => {
  Object.defineProperty(element, 'scrollWidth', { configurable: true, value: scrollWidth })
  Object.defineProperty(element, 'clientWidth', { configurable: true, value: clientWidth })
}

const scrollContainer = (container: HTMLElement): HTMLElement => {
  const element = container.querySelector<HTMLElement>('.overflow-x-auto')
  if (element === null) {
    throw new Error('carousel scroll container missing')
  }
  return element
}

describe('Carousel', () => {
  it('renders one labelled region, one semantic list, and one overflow container', async () => {
    const { container } = await renderWithProviders(items(3))

    expect(screen.getByRole('region', { name: 'Cast' })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Cast' })).toBeInTheDocument()
    expect(container.querySelectorAll('.overflow-x-auto')).toHaveLength(1)
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
  })

  it('keeps overflow on the scroll container with native horizontal scrolling', async () => {
    const { container } = await renderWithProviders(items(3))
    const scroll = scrollContainer(container)
    expect(scroll.className).toContain('overflow-x-auto')
    expect(scroll.className).toContain('overscroll-x-contain')
    expect(screen.getByRole('list').className).toContain('flex-nowrap')
    const control = screen.getByRole('button', { name: 'Scroll Cast backward' })
    expect(control.className).toContain('--motion-press-scale')
    expect(control.className).toContain('motion-reduce:transform-none')
    expect(control.className).toContain('motion-reduce:transition-none')
  })

  it('enables and disables arrows at the bounds', async () => {
    const { container } = await renderWithProviders(items(8))
    const scroll = scrollContainer(container)
    setScrollMetrics(scroll, { scrollWidth: 900, clientWidth: 300 })

    fireEvent.scroll(scroll)
    const previous = screen.getByRole('button', { name: 'Scroll Cast backward' })
    const next = screen.getByRole('button', { name: 'Scroll Cast forward' })
    expect(previous).toBeDisabled()
    expect(next).toBeEnabled()

    scroll.scrollLeft = 600
    fireEvent.scroll(scroll)
    expect(screen.getByRole('button', { name: 'Scroll Cast backward' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Scroll Cast forward' })).toBeDisabled()
  })

  it('hides controls when the content does not scroll', async () => {
    const { container } = await renderWithProviders(items(2))
    setScrollMetrics(scrollContainer(container), { scrollWidth: 300, clientWidth: 300 })
    fireEvent.scroll(scrollContainer(container))

    const controls = screen.getByRole('button', {
      name: 'Scroll Cast backward',
    }).parentElement
    expect(controls?.className).toContain('md:hidden')
  })

  it('scrolls an off-screen card into view when it receives focus', async () => {
    const scrollIntoView = vi.fn()
    HTMLElement.prototype.scrollIntoView = scrollIntoView
    await renderWithProviders(items(3))

    screen.getByText('Card 2').closest('li')?.setAttribute('tabindex', '0')
    ;(screen.getByText('Card 2').closest('li') as HTMLElement).focus()

    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest' })
  })

  it('scrolls about one viewport per arrow activation', async () => {
    const user = userEvent.setup()
    const { container } = await renderWithProviders(items(8))
    const scroll = scrollContainer(container)
    setScrollMetrics(scroll, { scrollWidth: 900, clientWidth: 300 })
    const scrollBy = vi.fn()
    scroll.scrollBy = scrollBy
    fireEvent.scroll(scroll)
    fireEvent.resize(window)

    await user.click(screen.getByRole('button', { name: 'Scroll Cast forward' }))
    expect(scrollBy).toHaveBeenCalledWith(
      expect.objectContaining({ left: expect.any(Number), behavior: 'smooth' })
    )
  })
})
