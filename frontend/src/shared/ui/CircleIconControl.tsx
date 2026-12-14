import { useCallback } from 'react'
import type { ReactNode, Ref } from 'react'

import { cn } from '@/shared/lib/cn'

import { Tooltip } from './Tooltip'
import { useTooltip } from './useTooltip'

interface CircleIconControlBaseProps {
  readonly label: string
  readonly tooltip: string
  readonly icon: ReactNode
  readonly className?: string
  readonly selected?: boolean
}

export interface CircleIconButtonProps extends CircleIconControlBaseProps {
  readonly as: 'button'
  readonly onClick: () => void
  readonly pressed?: boolean
  readonly busy?: boolean
  readonly disabled?: boolean
  /** Optional consumer ref merged with the tooltip anchor ref. */
  readonly buttonRef?: Ref<HTMLButtonElement>
}

export interface CircleIconLinkProps extends CircleIconControlBaseProps {
  readonly as: 'link'
  readonly href: string
  readonly external?: boolean
}

export type CircleIconControlProps = CircleIconButtonProps | CircleIconLinkProps

const baseClasses =
  'relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border-strong bg-surface-raised text-text shadow-md transition-[color,background-color,border-color,transform] duration-[var(--motion-fast)] ease-[var(--motion-ease-standard)] hover:bg-surface active:[transform:scale(var(--motion-press-scale))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:transform-none motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-60'

const selectedClasses = 'border-primary bg-primary/10 text-primary'

const assignRef = <T,>(ref: Ref<T> | undefined, value: T | null): void => {
  if (typeof ref === 'function') {
    ref(value)
    return
  }
  if (ref !== undefined && ref !== null) {
    ref.current = value
  }
}

export const CircleIconControl = (props: CircleIconControlProps) => {
  const { open, id, text, triggerProps, setAnchorRef, anchorElement } = useTooltip({
    text: props.tooltip,
  })
  const classes = cn(baseClasses, props.selected === true && selectedClasses, props.className)
  const buttonRef = props.as === 'button' ? props.buttonRef : undefined
  const setMergedAnchorRef = useCallback(
    (element: HTMLButtonElement | null) => {
      setAnchorRef(element)
      assignRef(buttonRef, element)
    },
    [buttonRef, setAnchorRef]
  )

  const tooltip = <Tooltip id={id} text={text} open={open} anchor={anchorElement} />

  if (props.as === 'button') {
    const disabled = props.disabled === true || props.busy === true
    return (
      <span className="relative inline-flex">
        <button
          ref={setMergedAnchorRef}
          type="button"
          aria-label={props.label}
          aria-pressed={props.pressed}
          aria-busy={props.busy === true ? true : undefined}
          disabled={disabled}
          onClick={props.onClick}
          className={classes}
          {...triggerProps}
        >
          {props.icon}
        </button>
        {tooltip}
      </span>
    )
  }

  return (
    <span className="relative inline-flex">
      <a
        ref={setAnchorRef}
        href={props.href}
        aria-label={props.label}
        className={classes}
        {...(props.external === true ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...triggerProps}
      >
        {props.icon}
      </a>
      {tooltip}
    </span>
  )
}
