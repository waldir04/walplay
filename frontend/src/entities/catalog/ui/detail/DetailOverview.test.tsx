import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { DetailOverview } from './DetailOverview'
import { movieDetail } from '@/test/fixtures/detail'
import { renderWithProviders } from '@/test/renderWithProviders'

describe('DetailOverview', () => {
  it('renders the synopsis block without an Overview heading or target', async () => {
    await renderWithProviders(<DetailOverview detail={movieDetail()} />)
    expect(screen.queryByRole('heading', { name: 'Overview' })).toBeNull()
    expect(document.getElementById('overview')).toBeNull()
    expect(screen.getByText(/ticking-time-bomb insomniac/)).toBeVisible()
    expect(screen.getByText('Mischief. Mayhem. Soap.')).toBeVisible()
  })

  it('omits the whole section when no usable overview exists', async () => {
    const { container } = await renderWithProviders(
      <DetailOverview detail={movieDetail({ overview: undefined, tagline: undefined })} />
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('expands a long overview with the shared disclosure', async () => {
    const longOverview = 'Long provider overview. '.repeat(60)
    const { getByRole, container } = await renderWithProviders(
      <DetailOverview detail={movieDetail({ overview: longOverview })} />
    )
    const paragraph = container.querySelector('p.whitespace-pre-line')
    expect(paragraph?.textContent).not.toBe(longOverview)
    await userEvent.click(getByRole('button', { name: 'Show more' }))
    expect(container.querySelector('p.whitespace-pre-line')?.textContent).toBe(longOverview)
    expect(getByRole('button', { name: 'Show less' })).toBeVisible()
  })
})
