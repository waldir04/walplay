import { act, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { READINESS_PRE_WAKE_DELAY_MS } from '@/entities/readiness'
import type { ReadinessProbeResult } from '@/entities/readiness'
import { CAPABILITIES, movieItem, pageEnvelope } from '@/test/fixtures/catalog'
import { installMatchMediaMock } from '@/test/matchMedia'
import { renderApp } from '@/test/renderApp'

vi.mock('@/entities/readiness/api/readinessClient', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/entities/readiness/api/readinessClient')>()
  return {
    ...actual,
    readinessClient: { check: vi.fn() },
  }
})

vi.mock('@/entities/catalog/api/catalogClient', () => ({
  createCatalogClient: vi.fn(),
  getCatalogClient: vi.fn(),
  fetchCapabilities: vi.fn(),
  fetchSectionPage: vi.fn(),
  fetchItem: vi.fn(),
  fetchSearchPage: vi.fn(),
}))

const { readinessClient } = await import('@/entities/readiness/api/readinessClient')
const { fetchCapabilities, fetchSectionPage, fetchItem, fetchSearchPage } =
  await import('@/entities/catalog/api/catalogClient')

await import('@/pages/browse')
await import('@/pages/settings')

const health = vi.mocked(readinessClient.check)

const advance = async (milliseconds = 0) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds)
  })
}

const flush = async () => {
  for (let index = 0; index < 5; index += 1) {
    await advance()
  }
}

const deferredHealth = () => {
  let resolve: (result: ReadinessProbeResult) => void = () => undefined
  health.mockImplementation(
    () =>
      new Promise<ReadinessProbeResult>((resolvePromise) => {
        resolve = resolvePromise
      })
  )
  return (result: ReadinessProbeResult) => resolve(result)
}

beforeEach(() => {
  vi.useFakeTimers()
  installMatchMediaMock(true)
  health.mockReset()
  vi.mocked(fetchCapabilities)
    .mockReset()
    .mockResolvedValue({ data: { sections: CAPABILITIES } })
  vi.mocked(fetchSectionPage)
    .mockReset()
    .mockResolvedValue(pageEnvelope({ items: [movieItem()] }))
  vi.mocked(fetchItem).mockReset()
  vi.mocked(fetchSearchPage).mockReset()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('readiness gate on a cold start', () => {
  it('sends no backend request before ready, shows the skeleton, then wakes and auto-loads', async () => {
    const resolveHealth = deferredHealth()

    renderApp(['/browse/movies'], { withReadiness: true })
    await flush()

    expect(screen.getByRole('status', { name: 'Page content is loading' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Starting Walplay' })).not.toBeInTheDocument()
    expect(fetchCapabilities).not.toHaveBeenCalled()
    expect(fetchSectionPage).not.toHaveBeenCalled()
    expect(fetchItem).not.toHaveBeenCalled()
    expect(fetchSearchPage).not.toHaveBeenCalled()

    await advance(READINESS_PRE_WAKE_DELAY_MS)
    await flush()

    expect(screen.getByRole('heading', { level: 2, name: 'Starting Walplay' })).toBeInTheDocument()
    expect(fetchCapabilities).not.toHaveBeenCalled()
    expect(fetchSectionPage).not.toHaveBeenCalled()

    resolveHealth({ ready: true })
    await flush()

    expect(screen.getByRole('heading', { name: 'Browse Movies' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Starting Walplay' })).not.toBeInTheDocument()
    expect(fetchCapabilities).toHaveBeenCalled()
    expect(fetchSectionPage).toHaveBeenCalled()
  })

  it('never flashes the waking screen on a warm start', async () => {
    health.mockResolvedValue({ ready: true })

    renderApp(['/browse/movies'], { withReadiness: true })
    await flush()

    expect(screen.getByRole('heading', { name: 'Browse Movies' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Starting Walplay' })).not.toBeInTheDocument()

    await advance(READINESS_PRE_WAKE_DELAY_MS * 2)
    await flush()

    expect(screen.queryByRole('heading', { name: 'Starting Walplay' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Browse Movies' })).toBeInTheDocument()
  })

  it('keeps settings usable while readiness is still pending', async () => {
    deferredHealth()

    renderApp(['/settings'], { withReadiness: true })
    await flush()

    expect(screen.getByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Starting Walplay' })).not.toBeInTheDocument()
  })
})
