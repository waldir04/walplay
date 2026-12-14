import type { CSSProperties, ReactNode } from 'react'

import { useScrollReveal } from '@/shared/lib/motion/useScrollReveal'
import { cn } from '@/shared/lib/cn'

export interface RevealProps {
  /** Stable once-per-page-load key; never query text or item identity. */
  readonly revealKey: string
  readonly children: ReactNode
  readonly as?: 'div' | 'section'
  readonly className?: string
  readonly disabled?: boolean
  readonly stagger?: boolean
  readonly delayMs?: number
}

/**
 * Presentation wrapper for one-time section reveal. Content is visible by
 * default; hidden state is only applied after the layout effect arms it.
 */
export const Reveal = ({
  revealKey,
  children,
  as = 'div',
  className,
  disabled = false,
  stagger = false,
  delayMs = 0,
}: RevealProps) => {
  const { state, setNode } = useScrollReveal<HTMLElement>({ revealKey, disabled })
  const attributes = {
    'data-reveal': state,
    ...(stagger ? { 'data-reveal-stagger': '' } : {}),
    ...(delayMs > 0 ? { style: { '--reveal-delay': `${delayMs}ms` } as CSSProperties } : {}),
  }

  if (as === 'section') {
    return (
      <section
        ref={setNode}
        className={cn(className, 'motion-reduce:transform-none motion-reduce:transition-none')}
        {...attributes}
      >
        {children}
      </section>
    )
  }

  return (
    <div
      ref={setNode}
      className={cn(className, 'motion-reduce:transform-none motion-reduce:transition-none')}
      {...attributes}
    >
      {children}
    </div>
  )
}
