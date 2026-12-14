import { useCallback, useEffect, useRef, useState } from 'react'
import type { MouseEvent, ReactNode, RefObject } from 'react'
import { AnimatePresence, m } from 'motion/react'
import { createPortal } from 'react-dom'

import { cn } from '@/shared/lib/cn'
import { useReducedMotionPreference } from '@/shared/lib/motion/useReducedMotionPreference'
import {
  readMotionEasingCurve,
  readMotionNumber,
  readMotionTimeSeconds,
} from '@/shared/lib/motion/motionTokens'

import { DETAIL_DIALOG_OPEN_EVENT } from './useTooltip'

export const MODAL_FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

const APP_ROOT_ID = 'root'

export type ModalInitialFocus = 'first-focusable' | 'first-navigation-item' | RefObject<HTMLElement>

export interface ModalSurfaceProps {
  readonly open: boolean
  readonly onClose: () => void
  readonly id?: string
  readonly titleId: string
  readonly descriptionId?: string | undefined
  readonly variant?: 'dialog' | 'drawer'
  readonly initialFocus?: ModalInitialFocus
  readonly className?: string
  readonly children: ReactNode
}

const focusTargetFor = (
  panel: HTMLElement,
  initialFocus: ModalInitialFocus
): HTMLElement | null => {
  if (typeof initialFocus === 'object' && initialFocus !== null) {
    return initialFocus.current ?? null
  }
  if (initialFocus === 'first-navigation-item') {
    const navigationItem = panel.querySelector<HTMLElement>('nav a[href]')
    if (navigationItem !== null) {
      return navigationItem
    }
  }
  return panel.querySelector<HTMLElement>(MODAL_FOCUSABLE_SELECTOR)
}

/**
 * Shared modal/drawer presence primitive. Opening traps focus, makes the app
 * root inert, and locks body scroll. Closing restores all of that immediately
 * while the panel finishes its visual exit hidden from assistive technology.
 */
export const ModalSurface = ({
  open,
  onClose,
  id,
  titleId,
  descriptionId,
  variant = 'dialog',
  initialFocus = 'first-focusable',
  className,
  children,
}: ModalSurfaceProps) => {
  const reducedMotion = useReducedMotionPreference()
  const [mounted, setMounted] = useState(open)
  const [exiting, setExiting] = useState(false)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const durationSeconds = reducedMotion ? 0 : readMotionTimeSeconds('--motion-enter')
  const offset = readMotionNumber('--motion-overlay-offset')
  const easing = readMotionEasingCurve()

  useEffect(() => {
    if (open) {
      setMounted(true)
      setExiting(false)
      return undefined
    }

    setExiting(true)
    const timer = window.setTimeout(() => {
      setMounted(false)
      setExiting(false)
    }, durationSeconds * 1000)
    return () => window.clearTimeout(timer)
  }, [durationSeconds, open])

  useEffect(() => {
    if (!open) {
      return undefined
    }

    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const appRoot = document.getElementById(APP_ROOT_ID)
    const hadInert = appRoot?.hasAttribute('inert') ?? false
    const previousAriaHidden = appRoot?.getAttribute('aria-hidden') ?? null
    if (appRoot !== null) {
      appRoot.setAttribute('inert', '')
      appRoot.setAttribute('aria-hidden', 'true')
    }

    document.dispatchEvent(new Event(DETAIL_DIALOG_OPEN_EVENT))

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') {
        return
      }
      const panel = panelRef.current
      if (panel === null) {
        return
      }
      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(MODAL_FOCUSABLE_SELECTOR))
      if (focusable.length === 0) {
        event.preventDefault()
        panel.focus()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (first === undefined || last === undefined) {
        return
      }
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      if (appRoot !== null) {
        if (!hadInert) {
          appRoot.removeAttribute('inert')
        }
        if (previousAriaHidden === null) {
          appRoot.removeAttribute('aria-hidden')
        } else {
          appRoot.setAttribute('aria-hidden', previousAriaHidden)
        }
      }
      if (trigger !== null && trigger.isConnected) {
        trigger.focus()
      }
    }
  }, [onClose, open])

  useEffect(() => {
    if (!open || !mounted) {
      return undefined
    }
    const panel = panelRef.current
    if (panel === null) {
      return undefined
    }
    const target = focusTargetFor(panel, initialFocus)
    ;(target ?? panel).focus()
    return undefined
  }, [initialFocus, mounted, open])

  const handleBackdrop = useCallback(
    (event: MouseEvent<HTMLDivElement>): void => {
      if (event.target === event.currentTarget) {
        onClose()
      }
    },
    [onClose]
  )

  if (!mounted) {
    return null
  }

  const isDrawer = variant === 'drawer'
  const Panel = reducedMotion ? 'div' : m.div

  return createPortal(
    <AnimatePresence>
      <div
        className={cn(
          'fixed inset-0 z-50 flex bg-canvas/80',
          isDrawer ? 'justify-end p-0' : 'items-center justify-center p-4',
          exiting && 'pointer-events-none'
        )}
        onMouseDown={handleBackdrop}
        aria-hidden={exiting ? 'true' : undefined}
        data-state={exiting ? 'exiting' : 'open'}
      >
        <Panel
          ref={panelRef}
          id={id}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          {...(descriptionId === undefined ? {} : { 'aria-describedby': descriptionId })}
          aria-hidden={exiting ? 'true' : undefined}
          inert={exiting ? true : undefined}
          tabIndex={-1}
          {...(reducedMotion
            ? {}
            : {
                initial: isDrawer ? { opacity: 0, x: offset } : { opacity: 0, y: offset },
                animate: exiting
                  ? { opacity: 0, ...(isDrawer ? { x: offset } : { y: offset }) }
                  : { opacity: 1, x: 0, y: 0 },
                transition: { duration: durationSeconds, ease: easing },
              })}
          className={cn(
            'flex flex-col gap-3 bg-surface p-4 text-text shadow-lg motion-reduce:transition-none',
            isDrawer
              ? 'h-dvh max-h-dvh w-full max-w-sm overflow-y-auto overscroll-contain border-0 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))]'
              : 'max-h-[85vh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-card border border-border',
            exiting && 'pointer-events-none',
            className
          )}
        >
          {children}
        </Panel>
      </div>
    </AnimatePresence>,
    document.body
  )
}
