import { fireEvent, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { relatedItems } from '@/test/fixtures/detail'
import { renderWithProviders } from '@/test/renderWithProviders'

import { RelatedTitles } from './RelatedTitles'

describe('RelatedTitles image fallback', () => {
  it('keeps every related card present when an artwork fails', async () => {
    const { container } = await renderWithProviders(
      <RelatedTitles items={relatedItems()} label="Similar titles" />
    )
    const list = screen.getByRole('list', { name: 'Similar titles' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(2)

    fireEvent.error(container.querySelector('img') as HTMLImageElement)

    expect(container.querySelectorAll('img').length).toBe(1)
    expect(within(list).getAllByRole('listitem')).toHaveLength(2)
    expect(within(list).getAllByText('Arrival').length).toBeGreaterThanOrEqual(1)
    expect(container.querySelector('[data-image-state="failed"]')).not.toBeNull()
  })
})
