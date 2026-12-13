import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ChevronIcon } from './ChevronIcon'
import { renderWithProviders } from '@/test/renderWithProviders'

describe('ChevronIcon', () => {
  it('renders decorative previous and next chevrons with currentColor strokes', async () => {
    const { container } = await renderWithProviders(
      <div>
        <span data-testid="previous">
          <ChevronIcon direction="previous" />
        </span>
        <span data-testid="next">
          <ChevronIcon direction="next" />
        </span>
      </div>
    )

    const icons = container.querySelectorAll('svg')
    expect(icons).toHaveLength(2)
    for (const icon of icons) {
      expect(icon).toHaveAttribute('aria-hidden', 'true')
      expect(icon).toHaveAttribute('focusable', 'false')
      expect(icon).toHaveAttribute('stroke', 'currentColor')
      expect(icon).toHaveAttribute('stroke-width', '2')
    }
    expect(icons[0]?.querySelector('path')?.getAttribute('d')).not.toBe(
      icons[1]?.querySelector('path')?.getAttribute('d')
    )
    expect(screen.queryByRole('img')).toBeNull()
  })
})
