import { describe, expect, it } from 'vitest'

import {
  READINESS_MAX_WAIT_MS,
  READINESS_PRE_WAKE_DELAY_MS,
  READINESS_PROBE_TIMEOUT_MS,
  READINESS_RETRY_BASE_MS,
  createReadinessAttempt,
  isCurrentAttempt,
  isDeadlineReached,
  isPendingPhase,
  isRecoverablePhase,
  phaseAfterDeadline,
  phaseAfterProbeResult,
  phaseAfterWakeDelay,
  phaseForConnectivity,
  readinessRetryDelay,
  supersedesAttempt,
} from './readinessState'

describe('readiness timing constants', () => {
  it('keeps the approved spec ranges', () => {
    expect(READINESS_PRE_WAKE_DELAY_MS).toBeGreaterThanOrEqual(1500)
    expect(READINESS_PRE_WAKE_DELAY_MS).toBeLessThanOrEqual(2000)
    expect(READINESS_MAX_WAIT_MS).toBeGreaterThanOrEqual(70000)
    expect(READINESS_MAX_WAIT_MS).toBeLessThanOrEqual(75000)
    expect(READINESS_PROBE_TIMEOUT_MS).toBeLessThan(READINESS_MAX_WAIT_MS)
    expect(READINESS_RETRY_BASE_MS).toBeGreaterThan(0)
  })
})

describe('readiness attempt', () => {
  it('derives the deadline from the attempt start', () => {
    const attempt = createReadinessAttempt(1, 1000)

    expect(attempt.deadlineAt).toBe(1000 + READINESS_MAX_WAIT_MS)
    expect(attempt.outcome).toBeNull()
    expect(attempt.probeActive).toBe(false)
  })

  it('treats only the matching attempt id as current', () => {
    const attempt = createReadinessAttempt(2, 0)

    expect(isCurrentAttempt(attempt, 2)).toBe(true)
    expect(isCurrentAttempt(attempt, 1)).toBe(false)
  })

  it('lets a newer attempt supersede an older one', () => {
    const current = createReadinessAttempt(2, 0)
    const retry = createReadinessAttempt(3, 100)

    expect(supersedesAttempt(retry, current)).toBe(true)
    expect(supersedesAttempt(current, retry)).toBe(false)
  })

  it('reaches the deadline exactly at the bound', () => {
    const attempt = createReadinessAttempt(1, 0)

    expect(isDeadlineReached(attempt, attempt.deadlineAt - 1)).toBe(false)
    expect(isDeadlineReached(attempt, attempt.deadlineAt)).toBe(true)
  })
})

describe('readiness phase transitions', () => {
  it('classifies pending and recoverable phases', () => {
    expect(isPendingPhase('checking')).toBe(true)
    expect(isPendingPhase('waking')).toBe(true)
    expect(isPendingPhase('ready')).toBe(false)
    expect(isRecoverablePhase('failed')).toBe(true)
    expect(isRecoverablePhase('offline')).toBe(true)
    expect(isRecoverablePhase('checking')).toBe(false)
  })

  it('promotes pending phases to ready only on a ready probe', () => {
    expect(phaseAfterProbeResult('checking', true)).toBe('ready')
    expect(phaseAfterProbeResult('waking', true)).toBe('ready')
    expect(phaseAfterProbeResult('checking', false)).toBe('checking')
    expect(phaseAfterProbeResult('failed', true)).toBe('failed')
  })

  it('promotes checking to waking after the delay only once', () => {
    expect(phaseAfterWakeDelay('checking')).toBe('waking')
    expect(phaseAfterWakeDelay('waking')).toBe('waking')
    expect(phaseAfterWakeDelay('ready')).toBe('ready')
  })

  it('ends pending phases at the deadline', () => {
    expect(phaseAfterDeadline('checking')).toBe('failed')
    expect(phaseAfterDeadline('waking')).toBe('failed')
    expect(phaseAfterDeadline('offline')).toBe('offline')
    expect(phaseAfterDeadline('ready')).toBe('ready')
  })

  it('switches pending phases to offline only when connectivity is lost', () => {
    expect(phaseForConnectivity('checking', false)).toBe('offline')
    expect(phaseForConnectivity('waking', false)).toBe('offline')
    expect(phaseForConnectivity('ready', false)).toBe('ready')
    expect(phaseForConnectivity('offline', true)).toBe('offline')
  })
})

describe('readiness retry delay', () => {
  it('backs off exponentially and caps the delay', () => {
    const noJitter = () => 1

    expect(readinessRetryDelay(0, noJitter)).toBe(READINESS_RETRY_BASE_MS)
    expect(readinessRetryDelay(1, noJitter)).toBe(READINESS_RETRY_BASE_MS * 2)
    expect(readinessRetryDelay(10, noJitter)).toBe(12000)
  })

  it('applies bounded jitter to the retry delay', () => {
    const noRandom = () => 0
    const fullRandom = () => 1

    expect(readinessRetryDelay(0, noRandom)).toBe(READINESS_RETRY_BASE_MS / 2)
    expect(readinessRetryDelay(0, fullRandom)).toBe(READINESS_RETRY_BASE_MS)
  })
})
