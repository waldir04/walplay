import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Carousel } from './Carousel'
import { runAxe } from '@/test/axe'
import { renderWithProviders } from '@/test/renderWithProviders'

const carousel = (
  <Carousel label="Similar titles">
    {Array.from({ length: 4 }, (_, index) => (
      <li key={index}>
        <button type="button">Card {index + 1}</button>
      </li>
    ))}
  </Carousel>
)

const scrollContainer = (container: HTMLElement): HTMLElement =>
  container.querySelector('.overflow-x-auto') as HTMLElement

describe('Carousel accessibility', () => {
  it('has no axe violations', async () => {
    const { container } = await renderWithProviders(carousel)
    expect(await runAxe(container)).toHaveNoViolations()
  })

  it('names both controls with the carousel label and direction', async () => {
    await renderWithProviders(carousel)
    expect(
      screen.getByRole('button', { name: 'Scroll Similar titles backward' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Scroll Similar titles forward' })
    ).toBeInTheDocument()
  })

  it('gives both controls a 44x44 hit area and visible focus treatment', async () => {
    await renderWithProviders(carousel)
    const buttons = [
      screen.getByRole('button', { name: 'Scroll Similar titles backward' }),
      screen.getByRole('button', { name: 'Scroll Similar titles forward' }),
    ]
    for (const button of buttons) {
      expect(button.className).toContain('min-h-11')
      expect(button.className).toContain('min-w-11')
      expect(button.className).toContain('focus-visible:outline-2')
    }
  })

  it('hides the decorative chevrons from assistive technology', async () => {
    const { container } = await renderWithProviders(carousel)
    const svgs = container.querySelectorAll('svg')
    expect(svgs).toHaveLength(2)
    for (const svg of svgs) {
      expect(svg).toHaveAttribute('aria-hidden', 'true')
    }
  })

  it('disables the leading control at the start and never traps focus', async () => {
    const { container } = await renderWithProviders(carousel)
    const scroll = scrollContainer(container)
    Object.defineProperty(scroll, 'scrollWidth', { configurable: true, value: 800 })
    Object.defineProperty(scroll, 'clientWidth', { configurable: true, value: 300 })
    fireEvent.scroll(scroll)

    expect(screen.getByRole('button', { name: 'Scroll Similar titles backward' })).toBeDisabled()
    expect(document.querySelector('[role="tooltip"]')).toBeNull()
  })

  it('does not rely on hover-only naming', async () => {
    await renderWithProviders(carousel)
    const button = screen.getByRole('button', { name: 'Scroll Similar titles forward' })
    expect(button).not.toHaveAttribute('title')
    expect(button).not.toHaveAttribute('aria-describedby')
  })
})
