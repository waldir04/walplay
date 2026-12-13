import { act, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { READINESS_MAX_WAIT_MS, READINESS_RETRY_MAX_MS } from '@/entities/readiness'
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
const { fetchCapabilities, fetchSectionPage } = await import('@/entities/catalog/api/catalogClient')

await import('@/pages/browse')

const health = vi.mocked(readinessClient.check)

const FAILURE_COPY = "We couldn't start the app. Try again."
const OFFLINE_TITLE = 'This page could not be loaded'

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

const setOnline = (online: boolean) => {
  Object.defineProperty(window.navigator, 'onLine', {
    configurable: true,
    get: () => online,
  })
}

beforeEach(() => {
  vi.useFakeTimers()
  installMatchMediaMock(true)
  setOnline(true)
  health.mockReset()
  vi.mocked(fetchCapabilities)
    .mockReset()
    .mockResolvedValue({ data: { sections: CAPABILITIES } })
  vi.mocked(fetchSectionPage)
    .mockReset()
    .mockResolvedValue(pageEnvelope({ items: [movieItem()] }))
})

afterEach(() => {
  setOnline(true)
  vi.useRealTimers()
})

describe('readiness failure handling', () => {
  it('keeps retrying temporary not-ready responses without failing early', async () => {
    health
      .mockResolvedValueOnce({ ready: false, reason: 'temporary', httpStatus: 503 })
      .mockResolvedValue({ ready: true })

    renderApp(['/browse/movies'], { withReadiness: true })
    await flush()

    expect(screen.queryByText(FAILURE_COPY)).not.toBeInTheDocument()
    expect(fetchCapabilities).not.toHaveBeenCalled()

    await advance(READINESS_RETRY_MAX_MS)
    await flush()

    expect(screen.getByRole('heading', { name: 'Browse Movies' })).toBeInTheDocument()
    expect(screen.queryByText(FAILURE_COPY)).not.toBeInTheDocument()
    expect(health).toHaveBeenCalledTimes(2)
    expect(fetchCapabilities).toHaveBeenCalled()
  })

  it('bounds the wait and shows the exact failure copy with a retry action', async () => {
    health.mockResolvedValue({ ready: false, reason: 'temporary', httpStatus: 503 })

    renderApp(['/browse/movies'], { withReadiness: true })
    await flush()

    await advance(READINESS_MAX_WAIT_MS)
    await flush()

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByText(FAILURE_COPY)).toBeVisible()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
    expect(fetchCapabilities).not.toHaveBeenCalled()
  })

  it('starts only one probe when retry is activated repeatedly', async () => {
    health.mockResolvedValue({ ready: false, reason: 'temporary', httpStatus: 503 })

    renderApp(['/browse/movies'], { withReadiness: true })
    await flush()
    await advance(READINESS_MAX_WAIT_MS)
    await flush()

    const retryButton = screen.getByRole('button', { name: 'Try again' })
    const callsBeforeRetry = health.mock.calls.length
    health.mockImplementation(() => new Promise(() => undefined))

    act(() => {
      retryButton.click()
      retryButton.click()
    })
    await flush()

    expect(health.mock.calls.length).toBe(callsBeforeRetry + 1)
    expect(fetchCapabilities).not.toHaveBeenCalled()
    expect(screen.getByRole('status', { name: 'Page content is loading' })).toBeInTheDocument()
  })

  it('loads the requested page after a successful retry', async () => {
    health.mockResolvedValue({ ready: false, reason: 'temporary', httpStatus: 503 })

    renderApp(['/browse/movies'], { withReadiness: true })
    await flush()
    await advance(READINESS_MAX_WAIT_MS)
    await flush()

    health.mockResolvedValue({ ready: true })
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    await flush()

    expect(screen.getByRole('heading', { name: 'Browse Movies' })).toBeInTheDocument()
    expect(screen.queryByText(FAILURE_COPY)).not.toBeInTheDocument()
    expect(fetchCapabilities).toHaveBeenCalled()
  })

  it('shows a connection-appropriate state offline and recovers after connectivity returns', async () => {
    setOnline(false)
    health.mockResolvedValue({ ready: true })

    renderApp(['/browse/movies'], { withReadiness: true })
    await flush()

    expect(screen.getByRole('heading', { name: OFFLINE_TITLE })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Starting Walplay' })).not.toBeInTheDocument()
    expect(screen.queryByText(FAILURE_COPY)).not.toBeInTheDocument()
    expect(health).not.toHaveBeenCalled()

    setOnline(true)
    window.dispatchEvent(new Event('online'))
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    await flush()

    expect(screen.getByRole('heading', { name: 'Browse Movies' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: OFFLINE_TITLE })).not.toBeInTheDocument()
    expect(health).toHaveBeenCalled()
  })
})
