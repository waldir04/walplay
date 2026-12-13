import { useId } from 'react'
import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/cn'

import { ModalSurface } from './ModalSurface'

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

  return (
    <ModalSurface
      open={open}
      onClose={onClose}
      titleId={titleId}
      descriptionId={descriptionId}
      variant="dialog"
      className={className}
    >
      <div className="flex items-start justify-between gap-3">
        <h2 id={titleId} className="text-title text-text">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border-strong bg-surface-raised text-text transition-colors duration-[var(--motion-fast)] ease-[var(--motion-ease-standard)] hover:bg-surface active:[transform:scale(var(--motion-press-scale))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:transform-none motion-reduce:transition-none"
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
    </ModalSurface>
  )
}
