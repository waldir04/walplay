import { LazyMotion, MotionConfig, domAnimation } from 'motion/react'
import type { ReactNode } from 'react'

export interface MotionProviderProps {
  readonly children: ReactNode
}

/**
 * Single runtime boundary: the lightweight `domAnimation` feature bundle keeps
 * the payload small and the `strict` flag forces components to use `m`.
 */
export const MotionProvider = ({ children }: MotionProviderProps) => (
  <LazyMotion features={domAnimation} strict>
    <MotionConfig reducedMotion="user">{children}</MotionConfig>
  </LazyMotion>
)
