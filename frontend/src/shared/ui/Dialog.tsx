import { useCallback, useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { cn } from '@/shared/lib/cn'

import { DETAIL_DIALOG_OPEN_EVENT } from './useTooltip'

export interface DialogProps {
  readonly open: boolean
  readonly onClose: () => void
  readonly title: string
  readonly description: string
  readonly closeLabel: string
  readonly children: ReactNode
  readonly className?: string
  readonly visuallyHideDescription?: boolean
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

const APP_ROOT_ID = 'root'

export const Dialog = ({
  open,
  onClose,
  title,
  description,
  closeLabel,
  children,
  className,
  visuallyHideDescription = false,
}: DialogProps) => {
  const baseId = useId()
  const titleId = `${baseId}-title`
  const descriptionId = `${baseId}-description`
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const closeRef = useRef<HTMLButtonElement | null>(null)

  const handleKeyDown = useCallback(
    (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') {
        return
      }
      const dialog = dialogRef.current
      if (dialog === null) {
        return
      }
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
      if (focusable.length === 0) {
        event.preventDefault()
        dialog.focus()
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
    },
    [onClose]
  )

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
    if (appRoot !== null && appRoot !== undefined) {
      appRoot.setAttribute('inert', '')
      appRoot.setAttribute('aria-hidden', 'true')
    }

    document.dispatchEvent(new Event(DETAIL_DIALOG_OPEN_EVENT))
    closeRef.current?.focus()
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      if (appRoot !== null && appRoot !== undefined) {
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
  }, [handleKeyDown, open])

  if (!open) {
    return null
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/80 p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        className={cn(
          'flex max-h-[85vh] w-full max-w-lg flex-col gap-3 overflow-y-auto overscroll-contain rounded-card border border-border bg-surface p-4 shadow-lg transition-opacity duration-150 ease-out motion-reduce:transition-none',
          className
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id={titleId} className="text-title text-text">
            {title}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border-strong bg-surface-raised text-text transition-colors duration-150 ease-out hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:transition-none"
          >
            <span className="sr-only">{closeLabel}</span>
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <p
          id={descriptionId}
          className={cn('text-body text-text-muted', visuallyHideDescription && 'sr-only')}
        >
          {description}
        </p>
        <div className="text-body text-text">{children}</div>
      </div>
    </div>,
    document.body
  )
}
