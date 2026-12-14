import { describe, expect, it, vi } from 'vitest'

import { createReadinessClient } from './readinessClient'

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  })

const build = (fetchImpl: typeof fetch) =>
  createReadinessClient({ baseUrl: 'http://localhost:4000', fetchImpl })

const failure = (error: unknown): typeof fetch => {
  const fetchImpl = vi.fn(async () => {
    throw error
  })
  return fetchImpl as unknown as typeof fetch
}

describe('readinessClient', () => {
  it('probes the health path and reports a valid ok payload as ready', async () => {
    const fetchImpl = vi.fn(async () => json({ status: 'ok' }))
    const client = build(fetchImpl as unknown as typeof fetch)

    await expect(client.check()).resolves.toEqual({ ready: true })
    expect(fetchImpl).toHaveBeenCalledWith(
      'http://localhost:4000/api/health',
      expect.objectContaining({ method: 'GET' })
    )
  })

  it('reports connection failures as retryable non-ready', async () => {
    const client = build(failure(new Error('failed to fetch')))

    await expect(client.check()).resolves.toMatchObject({ ready: false, reason: 'network' })
  })

  it('reports timeouts as retryable non-ready', async () => {
    const timeout = Object.assign(new Error('aborted'), { name: 'TimeoutError' })
    const client = build(failure(timeout))

    await expect(client.check()).resolves.toMatchObject({ ready: false, reason: 'timeout' })
  })

  it.each([502, 503, 504])('treats a %s response as retryable non-ready', async (status) => {
    const fetchImpl = vi.fn(async () => json({}, status))
    const client = build(fetchImpl as unknown as typeof fetch)

    await expect(client.check()).resolves.toMatchObject({
      ready: false,
      reason: 'temporary',
      httpStatus: status,
    })
  })

  it('treats other 5xx responses as retryable non-ready', async () => {
    const fetchImpl = vi.fn(async () => json({ error: { code: 'INTERNAL_ERROR' } }, 500))
    const client = build(fetchImpl as unknown as typeof fetch)

    await expect(client.check()).resolves.toMatchObject({
      ready: false,
      reason: 'temporary',
      httpStatus: 500,
    })
  })

  it('rejects a non-ok status payload', async () => {
    const fetchImpl = vi.fn(async () => json({ status: 'loading' }))
    const client = build(fetchImpl as unknown as typeof fetch)

    await expect(client.check()).resolves.toMatchObject({ ready: false, reason: 'unexpected' })
  })

  it('rejects an invalid JSON payload', async () => {
    const fetchImpl = vi.fn(async () => new Response('not-json', { status: 200 }))
    const client = build(fetchImpl as unknown as typeof fetch)

    await expect(client.check()).resolves.toMatchObject({ ready: false, reason: 'unexpected' })
  })
})
