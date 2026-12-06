import type { SVGProps } from 'react'

import { cn } from '@/shared/lib/cn'

export type ChevronDirection = 'previous' | 'next'

export interface ChevronIconProps extends Omit<SVGProps<SVGSVGElement>, 'direction'> {
  readonly direction: ChevronDirection
}

const PATH_BY_DIRECTION: Readonly<Record<ChevronDirection, string>> = Object.freeze({
  previous: 'M15 18 9 12l6-6',
  next: 'm9 6 6 6-6 6',
})

export const ChevronIcon = ({ direction, className, ...props }: ChevronIconProps) => (
  <svg
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    className={cn('shrink-0', className)}
    {...props}
  >
    <path d={PATH_BY_DIRECTION[direction]} />
  </svg>
)
