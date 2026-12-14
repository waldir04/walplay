import { createContext, useContext } from 'react'
import type { ReactNode } from 'react'

import { useReadinessProbe } from '../api/useReadiness'
import type { ReadinessPhase } from '../model/readinessState'

export interface ReadinessContextValue {
  readonly phase: ReadinessPhase
  readonly retry: () => void
}

const ReadinessContext = createContext<ReadinessContextValue | null>(null)

const READY_BYPASS: ReadinessContextValue = {
  phase: 'ready',
  retry: () => undefined,
}

export interface ReadinessProviderProps {
  readonly children: ReactNode
}

export const ReadinessProvider = ({ children }: ReadinessProviderProps) => {
  const value = useReadinessProbe()

  return <ReadinessContext.Provider value={value}>{children}</ReadinessContext.Provider>
}

export const useReadiness = (): ReadinessContextValue =>
  useContext(ReadinessContext) ?? READY_BYPASS
