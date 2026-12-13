import { useLayoutEffect, useState } from 'react'
import { AnimatePresence, m } from 'motion/react'
import { createPortal } from 'react-dom'

import { cn } from '@/shared/lib/cn'
import { useReducedMotionPreference } from '@/shared/lib/motion/useReducedMotionPreference'
import {
  readMotionEasingCurve,
  readMotionNumber,
  readMotionTimeSeconds,
} from '@/shared/lib/motion/motionTokens'

export interface TooltipProps {
  readonly id: string
  readonly text: string
  readonly open: boolean
  readonly anchor: HTMLElement | null
  readonly className?: string
}

interface TooltipPosition {
  readonly left: number
  readonly top: number
  readonly placement: 'above' | 'below'
}

const EDGE_MARGIN_PX = 8
const GAP_PX = 8
const ESTIMATED_TOOLTIP_WIDTH_PX = 224
const ESTIMATED_TOOLTIP_HEIGHT_PX = 48

const positionFor = (anchor: HTMLElement): TooltipPosition => {
  const rect = anchor.getBoundingClientRect()
  const viewportWidth = typeof window === 'undefined' ? rect.right : window.innerWidth
  const halfWidth = ESTIMATED_TOOLTIP_WIDTH_PX / 2
  const center = rect.left + rect.width / 2
  const minLeft = halfWidth + EDGE_MARGIN_PX
  const maxLeft = Math.max(minLeft, viewportWidth - halfWidth - EDGE_MARGIN_PX)
  const left = Math.min(Math.max(center, minLeft), maxLeft)
  const placement: TooltipPosition['placement'] =
    rect.top >= ESTIMATED_TOOLTIP_HEIGHT_PX + EDGE_MARGIN_PX ? 'above' : 'below'
  const top = placement === 'above' ? rect.top - GAP_PX : rect.bottom + GAP_PX

  return { left, top, placement }
}

/**
 * Supplementary non-modal tooltip. It carries text only, never interactive
 * content, and is rendered in a body portal with fixed positioning so no
 * overflow, scroll container, or stacked surface can clip it.
 */
export const Tooltip = ({ id, text, open, anchor, className }: TooltipProps) => {
  const [position, setPosition] = useState<TooltipPosition | null>(null)
  const reducedMotion = useReducedMotionPreference()
  const offset = readMotionNumber('--motion-overlay-offset')
  const duration = reducedMotion ? 0 : readMotionTimeSeconds('--motion-fast')
  const easing = readMotionEasingCurve()

  useLayoutEffect(() => {
    if (!open || anchor === null) {
      return undefined
    }

    const update = (): void => {
      setPosition(positionFor(anchor))
    }
    update()
    window.addEventListener('scroll', update, true)
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update, true)
      window.removeEventListener('resize', update)
    }
  }, [anchor, open])

  const TooltipElement = reducedMotion ? 'span' : m.span
  const OffsetElement = reducedMotion ? 'span' : m.span

  return createPortal(
    <AnimatePresence>
      {open && position !== null ? (
        <TooltipElement
          role="tooltip"
          id={id}
          {...(reducedMotion
            ? {}
            : {
                initial: { opacity: 0 },
                animate: { opacity: 1 },
                exit: { opacity: 0 },
                transition: { duration, ease: easing },
              })}
          style={{
            position: 'fixed',
            left: `${position.left}px`,
            top: `${position.top}px`,
            transform: `translate(-50%, ${position.placement === 'above' ? '-100%' : '0'})`,
            zIndex: 60,
          }}
          className={cn(
            'pointer-events-none w-max max-w-56 rounded-control border border-border-strong bg-surface-raised px-2 py-1 text-caption font-normal text-text shadow-md motion-reduce:transition-none',
            className
          )}
        >
          <OffsetElement
            className="block"
            {...(reducedMotion
              ? {}
              : {
                  initial: { y: position.placement === 'above' ? offset : -offset },
                  animate: { y: 0 },
                  exit: { y: position.placement === 'above' ? offset : -offset },
                  transition: { duration, ease: easing },
                })}
          >
            {text}
          </OffsetElement>
        </TooltipElement>
      ) : null}
    </AnimatePresence>,
    document.body
  )
}
