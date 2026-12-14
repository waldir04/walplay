import { useQuery } from '@tanstack/react-query'
import { useCallback, useEffect, useRef, useState } from 'react'

import {
  READINESS_PRE_WAKE_DELAY_MS,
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
} from '../model/readinessState'
import type { ReadinessAttempt, ReadinessPhase } from '../model/readinessState'
import { ReadinessProbeError, readinessClient } from './readinessClient'

export const readinessKeys = {
  attempt: (attemptId: number) => ['readiness', attemptId] as const,
}

export interface ReadinessProbeState {
  readonly phase: ReadinessPhase
  readonly retry: () => void
}

const readOnline = (): boolean =>
  typeof navigator === 'undefined' ? true : navigator.onLine !== false

export const useReadinessProbe = (): ReadinessProbeState => {
  const [online, setOnline] = useState(readOnline)
  const [phase, setPhaseState] = useState<ReadinessPhase>(() =>
    readOnline() ? 'checking' : 'offline'
  )
  const phaseRef = useRef<ReadinessPhase>(phase)
  const [attempt, setAttempt] = useState<ReadinessAttempt>(() =>
    createReadinessAttempt(1, Date.now())
  )
  const attemptRef = useRef<ReadinessAttempt>(attempt)
  const attemptCounter = useRef(1)
  const probeActiveRef = useRef(false)

  const setPhase = useCallback((next: ReadinessPhase) => {
    phaseRef.current = next
    setPhaseState(next)
  }, [])

  const startAttempt = useCallback(() => {
    if (probeActiveRef.current) {
      return
    }

    if (!readOnline()) {
      setOnline(false)
      setPhase('offline')
      return
    }

    setOnline(true)
    attemptCounter.current += 1
    const next = createReadinessAttempt(attemptCounter.current, Date.now())
    attemptRef.current = next
    setAttempt(next)
    setPhase('checking')
  }, [setPhase])

  const retry = useCallback(() => {
    if (isRecoverablePhase(phaseRef.current)) {
      startAttempt()
    }
  }, [startAttempt])

  useEffect(() => {
    const handleOnline = () => setOnline(true)
    const handleOffline = () => {
      setOnline(false)
      const next = phaseForConnectivity(phaseRef.current, false)
      if (next !== phaseRef.current) {
        setPhase(next)
      }
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [setPhase])

  useEffect(() => {
    if (phase !== 'checking') {
      return
    }

    const remaining = Math.max(0, READINESS_PRE_WAKE_DELAY_MS - (Date.now() - attempt.startedAt))
    const timer = setTimeout(() => {
      if (!isCurrentAttempt(attemptRef.current, attempt.attemptId)) {
        return
      }
      if (phaseRef.current !== 'checking') {
        return
      }
      setPhase(phaseAfterWakeDelay(phaseRef.current))
    }, remaining)

    return () => clearTimeout(timer)
  }, [phase, attempt.attemptId, attempt.startedAt, setPhase])

  useEffect(() => {
    if (!isPendingPhase(phase)) {
      return
    }

    const timer = setTimeout(
      () => {
        if (!isCurrentAttempt(attemptRef.current, attempt.attemptId)) {
          return
        }
        const next = phaseAfterDeadline(phaseRef.current)
        if (isRecoverablePhase(next)) {
          setPhase(next)
        }
      },
      Math.max(0, attempt.deadlineAt - Date.now())
    )

    return () => clearTimeout(timer)
  }, [phase, attempt.attemptId, attempt.deadlineAt, setPhase])

  const probe = useQuery({
    queryKey: readinessKeys.attempt(attempt.attemptId),
    queryFn: async () => {
      probeActiveRef.current = true
      try {
        const result = await readinessClient.check()
        if (!result.ready) {
          throw new ReadinessProbeError(result)
        }
        return result
      } finally {
        probeActiveRef.current = false
      }
    },
    enabled: online && isPendingPhase(phase),
    retry: () => {
      if (!isCurrentAttempt(attemptRef.current, attempt.attemptId)) {
        return false
      }
      if (phaseRef.current === 'ready') {
        return false
      }
      return !isDeadlineReached(attemptRef.current, Date.now())
    },
    retryDelay: (failureCount) => readinessRetryDelay(failureCount),
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 0,
    refetchOnWindowFocus: false,
  })

  useEffect(() => {
    if (!probe.data?.ready) {
      return
    }

    const next = phaseAfterProbeResult(phaseRef.current, true)
    if (next !== phaseRef.current) {
      setPhase(next)
    }
  }, [probe.data, setPhase])

  return { phase, retry }
}
