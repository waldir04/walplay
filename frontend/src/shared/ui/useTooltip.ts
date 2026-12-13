import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'

/**
 * Fired by the shared dialog when it opens so any visible tooltip can dismiss
 * itself before the modal surface appears.
 */
export const DETAIL_DIALOG_OPEN_EVENT = 'walplay:detail-dialog-open'

export interface TooltipTriggerProps {
  readonly 'aria-describedby': string | undefined
  readonly onPointerEnter: (event: ReactPointerEvent<HTMLElement>) => void
  readonly onPointerLeave: (event: ReactPointerEvent<HTMLElement>) => void
  readonly onFocus: () => void
  readonly onBlur: () => void
  readonly onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => void
}

export interface UseTooltipResult {
  readonly open: boolean
  readonly id: string
  readonly text: string
  readonly triggerProps: TooltipTriggerProps
  readonly setAnchorRef: (element: HTMLElement | null) => void
  readonly anchorElement: HTMLElement | null
  readonly dismiss: () => void
}

export interface UseTooltipOptions {
  readonly text: string
  readonly enabled?: boolean
}

/**
 * Focus/hover tooltip state with `aria-describedby` association only while open,
 * Escape dismissal, and global dismissal when a dialog opens.
 */
export const useTooltip = ({ text, enabled = true }: UseTooltipOptions): UseTooltipResult => {
  const id = useId()
  const [open, setOpen] = useState(false)
  const openRef = useRef(false)
  const anchorRef = useRef<HTMLElement | null>(null)
  openRef.current = open

  const dismiss = useCallback(() => {
    setOpen(false)
  }, [])

  const setAnchorRef = useCallback((element: HTMLElement | null) => {
    anchorRef.current = element
  }, [])

  useEffect(() => {
    if (!open) {
      return undefined
    }
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        dismiss()
      }
    }
    const onDialogOpen = (): void => {
      dismiss()
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener(DETAIL_DIALOG_OPEN_EVENT, onDialogOpen)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener(DETAIL_DIALOG_OPEN_EVENT, onDialogOpen)
    }
  }, [dismiss, open])

  const triggerProps: TooltipTriggerProps = {
    'aria-describedby': open ? id : undefined,
    onPointerEnter: () => {
      if (enabled) {
        setOpen(true)
      }
    },
    onPointerLeave: () => {
      setOpen(false)
    },
    onFocus: () => {
      if (enabled) {
        setOpen(true)
      }
    },
    onBlur: () => {
      setOpen(false)
    },
    onKeyDown: (event) => {
      if (event.key === 'Escape' && openRef.current) {
        event.stopPropagation()
        dismiss()
      }
    },
  }

  return {
    open,
    id,
    text,
    triggerProps,
    setAnchorRef,
    anchorElement: anchorRef.current,
    dismiss,
  }
}
