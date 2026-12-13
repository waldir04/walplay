export type ReadinessPhase = 'checking' | 'waking' | 'ready' | 'failed' | 'offline'

export type ReadinessOutcome = 'ready' | 'exhausted' | 'offline'

export interface ReadinessAttempt {
  readonly attemptId: number
  readonly startedAt: number
  readonly deadlineAt: number
  readonly outcome: ReadinessOutcome | null
  readonly probeActive: boolean
}

export const READINESS_PRE_WAKE_DELAY_MS = 1600
export const READINESS_MAX_WAIT_MS = 72000
export const READINESS_PROBE_TIMEOUT_MS = 8000
export const READINESS_RETRY_BASE_MS = 1500
export const READINESS_RETRY_MAX_MS = 12000
export const READINESS_HEALTH_PATH = '/api/health'

export const createReadinessAttempt = (attemptId: number, startedAt: number): ReadinessAttempt => ({
  attemptId,
  startedAt,
  deadlineAt: startedAt + READINESS_MAX_WAIT_MS,
  outcome: null,
  probeActive: false,
})

export const isPendingPhase = (phase: ReadinessPhase): boolean =>
  phase === 'checking' || phase === 'waking'

export const isRecoverablePhase = (phase: ReadinessPhase): boolean =>
  phase === 'failed' || phase === 'offline'

export const isCurrentAttempt = (attempt: ReadinessAttempt, attemptId: number): boolean =>
  attempt.attemptId === attemptId

export const supersedesAttempt = (
  candidate: ReadinessAttempt,
  current: ReadinessAttempt
): boolean => candidate.attemptId > current.attemptId

export const isDeadlineReached = (attempt: ReadinessAttempt, now: number): boolean =>
  now >= attempt.deadlineAt

export const phaseAfterProbeResult = (phase: ReadinessPhase, ready: boolean): ReadinessPhase =>
  ready && isPendingPhase(phase) ? 'ready' : phase

export const phaseAfterWakeDelay = (phase: ReadinessPhase): ReadinessPhase =>
  phase === 'checking' ? 'waking' : phase

export const phaseAfterDeadline = (phase: ReadinessPhase): ReadinessPhase =>
  isPendingPhase(phase) ? 'failed' : phase

export const phaseForConnectivity = (phase: ReadinessPhase, online: boolean): ReadinessPhase =>
  online ? phase : isPendingPhase(phase) ? 'offline' : phase

export const readinessRetryDelay = (
  failureCount: number,
  random: () => number = Math.random
): number => {
  const exponential = READINESS_RETRY_BASE_MS * 2 ** Math.max(0, failureCount)
  const capped = Math.min(exponential, READINESS_RETRY_MAX_MS)
  const jitter = 0.5 + random() * 0.5
  return Math.round(capped * jitter)
}
