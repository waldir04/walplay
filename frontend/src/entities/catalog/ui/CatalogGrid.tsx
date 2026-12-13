import type { ReactNode } from 'react'

import { useScrollReveal } from '@/shared/lib/motion/useScrollReveal'

export interface CatalogGridProps {
  readonly label: string
  readonly children: ReactNode
  /** Stable once-per-page-load reveal key; enables bounded initial stagger. */
  readonly revealKey?: string
  readonly stagger?: boolean
}

export const CatalogGrid = ({ label, children, revealKey, stagger }: CatalogGridProps) => {
  const reveal = useScrollReveal<HTMLUListElement>({
    revealKey: revealKey ?? 'catalog-grid:disabled',
    disabled: revealKey === undefined,
  })
  const shouldStagger = stagger ?? revealKey !== undefined

  return (
    <ul
      ref={revealKey === undefined ? undefined : reveal.setNode}
      aria-label={label}
      {...(revealKey === undefined ? {} : { 'data-reveal': reveal.state })}
      {...(revealKey !== undefined && shouldStagger ? { 'data-reveal-stagger': '' } : {})}
      className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
    >
      {children}
    </ul>
  )
}
