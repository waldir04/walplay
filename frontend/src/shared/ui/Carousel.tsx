import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { FocusEvent, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { cn } from '@/shared/lib/cn'

import { ChevronIcon } from './icons/ChevronIcon'

const BOUNDS_TOLERANCE_PX = 2
const SCROLL_RATIO = 0.9

interface CarouselBounds {
  readonly atStart: boolean
  readonly atEnd: boolean
  readonly canScroll: boolean
}

const initialBounds: CarouselBounds = { atStart: true, atEnd: false, canScroll: false }

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export interface CarouselProps {
  readonly label: string
  readonly children: ReactNode
  readonly className?: string
  readonly controlsClassName?: string
  readonly listClassName?: string
  readonly previousLabel?: string
  readonly nextLabel?: string
  readonly listId?: string
  /** When nested inside an already-labelled section, avoid a duplicate landmark. */
  readonly landmark?: boolean
}

export const Carousel = ({
  label,
  children,
  className,
  controlsClassName,
  listClassName,
  previousLabel,
  nextLabel,
  listId,
  landmark = true,
}: CarouselProps) => {
  const { t } = useTranslation()
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const [bounds, setBounds] = useState<CarouselBounds>(initialBounds)

  const measure = useCallback(() => {
    const element = scrollRef.current
    if (element === null) {
      return
    }
    const { scrollLeft, scrollWidth, clientWidth } = element
    const canScroll = scrollWidth > clientWidth + BOUNDS_TOLERANCE_PX
    const atStart = scrollLeft <= BOUNDS_TOLERANCE_PX
    const atEnd = scrollLeft + clientWidth >= scrollWidth - BOUNDS_TOLERANCE_PX
    setBounds((current) =>
      current.atStart === atStart && current.atEnd === atEnd && current.canScroll === canScroll
        ? current
        : { atStart, atEnd, canScroll }
    )
  }, [])

  useLayoutEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure])

  useEffect(() => {
    const element = scrollRef.current
    if (element === null || typeof ResizeObserver === 'undefined') {
      return undefined
    }
    const observer = new ResizeObserver(() => measure())
    observer.observe(element)
    return () => observer.disconnect()
  }, [measure])

  const scrollByViewport = (direction: 'previous' | 'next'): void => {
    const element = scrollRef.current
    if (element === null) {
      return
    }
    const delta = element.clientWidth * SCROLL_RATIO
    const left = direction === 'previous' ? -delta : delta
    const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth'
    if (typeof element.scrollBy === 'function') {
      element.scrollBy({ left, behavior })
    } else {
      element.scrollLeft += left
    }
    measure()
  }

  const handleFocus = (event: FocusEvent<HTMLDivElement>): void => {
    const target = event.target
    if (!(target instanceof HTMLElement)) {
      return
    }
    const item = target.closest('li')
    item?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }

  const resolvedPreviousLabel = previousLabel ?? t('detail.carousel.previous', { label })
  const resolvedNextLabel = nextLabel ?? t('detail.carousel.next', { label })

  const Wrapper = landmark ? 'section' : 'div'

  return (
    <Wrapper
      {...(landmark ? { 'aria-label': label } : {})}
      className={cn('flex min-w-0 flex-col gap-2', className)}
    >
      <div
        className={cn(
          'hidden items-center justify-end gap-2 md:flex',
          !bounds.canScroll && 'md:hidden',
          controlsClassName
        )}
      >
        <button
          type="button"
          aria-label={resolvedPreviousLabel}
          disabled={!bounds.canScroll || bounds.atStart}
          onClick={() => scrollByViewport('previous')}
          className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-control border border-border-strong bg-surface text-text transition-[color,background-color,border-color,transform] duration-[var(--motion-fast)] ease-[var(--motion-ease-standard)] hover:bg-surface-raised active:[transform:scale(var(--motion-press-scale))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transform-none motion-reduce:transition-none"
        >
          <ChevronIcon direction="previous" />
        </button>
        <button
          type="button"
          aria-label={resolvedNextLabel}
          disabled={!bounds.canScroll || bounds.atEnd}
          onClick={() => scrollByViewport('next')}
          className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-control border border-border-strong bg-surface text-text transition-[color,background-color,border-color,transform] duration-[var(--motion-fast)] ease-[var(--motion-ease-standard)] hover:bg-surface-raised active:[transform:scale(var(--motion-press-scale))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transform-none motion-reduce:transition-none"
        >
          <ChevronIcon direction="next" />
        </button>
      </div>
      <div
        ref={scrollRef}
        onScroll={measure}
        onFocus={handleFocus}
        className="min-w-0 snap-x snap-mandatory overflow-x-auto overscroll-x-contain pb-1"
      >
        <ul
          {...(listId === undefined ? {} : { id: listId })}
          aria-label={label}
          className={cn('flex w-max min-w-full flex-nowrap gap-3', listClassName)}
        >
          {children}
        </ul>
      </div>
    </Wrapper>
  )
}
