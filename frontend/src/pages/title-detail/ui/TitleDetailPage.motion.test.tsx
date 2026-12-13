import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { Carousel } from '@/shared/ui'
import { installMatchMediaMock } from '@/test/matchMedia'
import { MOVIE_ID, creditsEnvelope, detailEnvelope, similarEnvelope } from '@/test/fixtures/detail'
import { renderWithProviders } from '@/test/renderWithProviders'

import { TitleDetailPage } from './TitleDetailPage'

vi.mock('@/entities/catalog/api/detailClient', () => ({
  createDetailClient: vi.fn(),
  getDetailClient: vi.fn(),
  fetchDetail: vi.fn(),
  fetchCredits: vi.fn(),
  fetchSimilar: vi.fn(),
  fetchCollection: vi.fn(),
  fetchSeason: vi.fn(),
}))

const { fetchCollection, fetchCredits, fetchDetail, fetchSimilar } =
  await import('@/entities/catalog/api/detailClient')

beforeEach(() => {
  installMatchMediaMock(true)
  vi.mocked(fetchDetail).mockReset().mockResolvedValue(detailEnvelope())
  vi.mocked(fetchCredits).mockReset().mockResolvedValue(creditsEnvelope())
  vi.mocked(fetchSimilar).mockReset().mockResolvedValue(similarEnvelope())
  vi.mocked(fetchCollection).mockReset().mockResolvedValue(similarEnvelope())
})

describe('detail page reduced motion', () => {
  it('activates navigation immediately without smooth scrolling', async () => {
    const scrollIntoView = vi.fn()
    HTMLElement.prototype.scrollIntoView = scrollIntoView
    await renderWithProviders(
      <TitleDetailPage
        capabilities={{ trailer: false, availability: false, personalLists: false }}
      />,
      { initialEntries: [`/browse/movies/title/${MOVIE_ID}`] }
    )
    await screen.findByRole('heading', { level: 1, name: 'Fight Club' })

    await userEvent.click(await screen.findByRole('link', { name: 'Cast' }))

    expect(document.activeElement).toBe(document.getElementById('cast'))
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start', behavior: 'auto' })
    expect(screen.getByRole('link', { name: 'Cast' })).toHaveAttribute('aria-current', 'location')
  })

  it('moves a carousel immediately under reduced motion', async () => {
    const { container } = await renderWithProviders(
      <Carousel label="Cast">
        {Array.from({ length: 8 }, (_, index) => (
          <li key={index}>Card {index + 1}</li>
        ))}
      </Carousel>
    )
    const scroll = container.querySelector('.overflow-x-auto') as HTMLElement
    Object.defineProperty(scroll, 'scrollWidth', { configurable: true, value: 900 })
    Object.defineProperty(scroll, 'clientWidth', { configurable: true, value: 300 })
    const scrollBy = vi.fn()
    scroll.scrollBy = scrollBy
    fireEvent.scroll(scroll)

    await userEvent.click(screen.getByRole('button', { name: 'Scroll Cast forward' }))
    expect(scrollBy).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'auto' }))
  })
})
