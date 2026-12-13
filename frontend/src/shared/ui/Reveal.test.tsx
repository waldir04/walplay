import { screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { installMatchMediaMock } from '@/test/matchMedia'
import { renderWithProviders } from '@/test/renderWithProviders'

import { resetRevealRegistry } from '@/shared/lib/motion/revealRegistry'

import { Reveal } from './Reveal'

describe('Reveal', () => {
  beforeEach(() => {
    resetRevealRegistry()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders content visible by default and keeps anchor and focus targets intact', async () => {
    const { container } = await renderWithProviders(
      <Reveal as="section" revealKey="detail:overview" className="flex flex-col">
        <h2 id="overview-heading" tabIndex={-1}>
          Overview
        </h2>
        <a href="#overview-heading">Jump</a>
      </Reveal>
    )

    const section = container.querySelector('section')
    expect(section).toHaveAttribute('data-reveal', 'skipped')
    expect(section?.className).toContain('flex')
    expect(section).toContainElement(screen.getByRole('heading', { name: 'Overview' }))
    expect(screen.getByRole('link', { name: 'Jump' })).toHaveAttribute('href', '#overview-heading')
    expect(document.getElementById('overview-heading')).not.toBeNull()
  })

  it('applies the bounded stagger contract without hiding idle content in CSS', async () => {
    const { container } = await renderWithProviders(
      <Reveal revealKey="catalog-grid" stagger>
        <span>One</span>
        <span>Two</span>
      </Reveal>
    )

    const wrapper = container.firstElementChild
    expect(wrapper).toHaveAttribute('data-reveal-stagger')
    expect(wrapper?.className ?? '').not.toContain('hidden')
  })

  it('renders the final state immediately under reduced motion', async () => {
    installMatchMediaMock(true)
    const { container } = await renderWithProviders(
      <Reveal revealKey="reduced-reveal">Content</Reveal>
    )

    expect(container.firstElementChild).toHaveAttribute('data-reveal', 'skipped')
    expect(screen.getByText('Content')).toBeVisible()
  })
})
