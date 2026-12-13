import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { OverviewSection } from './OverviewSection'
import { movieDetail, tvDetail } from '@/test/fixtures/detail'
import { renderWithProviders } from '@/test/renderWithProviders'

const returnAction = <a href="/browse/movies">Return to the catalog</a>
const capabilities = { trailer: false, availability: false, personalLists: true }

describe('OverviewSection', () => {
  it('composes the hero, core facts, actions, synopsis, and extended facts in one section', async () => {
    await renderWithProviders(
      <OverviewSection
        detail={movieDetail()}
        returnAction={returnAction}
        capabilities={capabilities}
      />
    )

    const overview = document.getElementById('overview')
    expect(overview).not.toBeNull()
    expect(overview).toHaveAccessibleName('Overview')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1, name: 'Fight Club' })).toBeInTheDocument()
    expect(screen.getByText('Release date')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add Fight Club to watchlist' })).toBeInTheDocument()
    expect(screen.getByText(/ticking-time-bomb insomniac/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'More details' })).toBeInTheDocument()
    expect(screen.getByText('Released')).toBeInTheDocument()
  })

  it('has no Overview heading, no Synopsis heading, and no separate synopsis target', async () => {
    await renderWithProviders(
      <OverviewSection
        detail={movieDetail()}
        returnAction={returnAction}
        capabilities={capabilities}
      />
    )

    expect(screen.queryByRole('heading', { name: 'Overview' })).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Synopsis' })).toBeNull()
    expect(document.getElementById('synopsis')).toBeNull()
  })

  it('keeps identity before artwork in reading order', async () => {
    const { container } = await renderWithProviders(
      <OverviewSection
        detail={movieDetail()}
        returnAction={returnAction}
        capabilities={capabilities}
      />
    )
    const heading = screen.getByRole('heading', { level: 1, name: 'Fight Club' })
    const poster = container.querySelector('img[src*="fight-club"]')
    expect(poster).not.toBeNull()
    expect(
      heading.compareDocumentPosition(poster as Element) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
  })

  it('renders TV extended facts and omits missing values without placeholders', async () => {
    const detail = tvDetail({ tvSummary: { seasonsCount: 3, networks: [] } })
    await renderWithProviders(
      <OverviewSection detail={detail} returnAction={returnAction} capabilities={capabilities} />
    )

    expect(screen.getByText('Seasons reported by TMDB')).toBeInTheDocument()
    expect(screen.queryByText('Episodes reported by TMDB')).toBeNull()
    expect(screen.queryByText('Networks')).toBeNull()
    expect(screen.queryByText('—')).toBeNull()
  })

  it('omits the entire extended block when no extended fact exists', async () => {
    await renderWithProviders(
      <OverviewSection
        detail={movieDetail({ status: undefined })}
        returnAction={returnAction}
        capabilities={capabilities}
      />
    )
    expect(screen.queryByRole('heading', { name: 'More details' })).toBeNull()
  })
})
