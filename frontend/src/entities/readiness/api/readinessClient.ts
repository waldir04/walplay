import { z } from 'zod'

import { createHttpClient, CatalogApiError } from '@/shared/api/httpClient'
import { getApiBaseUrl } from '@/shared/config/env'

import { READINESS_HEALTH_PATH, READINESS_PROBE_TIMEOUT_MS } from '../model/readinessState'

export const healthResponseSchema = z.object({ status: z.literal('ok') })

export type ReadinessFailureReason = 'network' | 'timeout' | 'temporary' | 'unexpected'

export interface ReadinessProbeResult {
  readonly ready: boolean
  readonly reason?: ReadinessFailureReason
  readonly httpStatus?: number
}

export class ReadinessProbeError extends Error {
  readonly reason: ReadinessFailureReason | undefined
  readonly httpStatus: number | undefined

  constructor(result: ReadinessProbeResult) {
    super('Readiness probe did not confirm the backend is ready.')
    this.name = 'ReadinessProbeError'
    this.reason = result.reason
    this.httpStatus = result.httpStatus
  }
}

export interface ReadinessClient {
  readonly check: () => Promise<ReadinessProbeResult>
}

export interface ReadinessClientOptions {
  readonly baseUrl?: string
  readonly fetchImpl?: typeof fetch
}

const isTemporaryStatus = (status: number | undefined): boolean =>
  status === 502 || status === 503 || status === 504 || (status !== undefined && status >= 500)

const classifyProbeError = (error: unknown): ReadinessProbeResult => {
  if (error instanceof CatalogApiError) {
    if (error.code === 'CATALOG_TIMEOUT') {
      return {
        ready: false,
        reason: 'timeout',
        ...(error.status ? { httpStatus: error.status } : {}),
      }
    }
    if (error.code === 'CATALOG_UNAVAILABLE') {
      return isTemporaryStatus(error.status)
        ? {
            ready: false,
            reason: 'temporary',
            ...(error.status ? { httpStatus: error.status } : {}),
          }
        : { ready: false, reason: 'network' }
    }
    return {
      ready: false,
      reason: isTemporaryStatus(error.status) ? 'temporary' : 'unexpected',
      ...(error.status ? { httpStatus: error.status } : {}),
    }
  }

  return { ready: false, reason: 'network' }
}

export const createReadinessClient = ({
  baseUrl,
  fetchImpl,
}: ReadinessClientOptions = {}): ReadinessClient => {
  const http = createHttpClient({
    baseUrl: baseUrl ?? getApiBaseUrl(),
    timeoutMs: READINESS_PROBE_TIMEOUT_MS,
    ...(fetchImpl ? { fetchImpl } : {}),
  })

  const check = async (): Promise<ReadinessProbeResult> => {
    try {
      const { body } = await http.get(READINESS_HEALTH_PATH, healthResponseSchema)
      return { ready: body.status === 'ok' }
    } catch (error) {
      return classifyProbeError(error)
    }
  }

  return Object.freeze({ check })
}

let defaultClient: ReadinessClient | null = null

const resolveDefaultClient = (): ReadinessClient => {
  defaultClient ??= createReadinessClient()
  return defaultClient
}

export const readinessClient: ReadinessClient = Object.freeze({
  check: () => resolveDefaultClient().check(),
})
