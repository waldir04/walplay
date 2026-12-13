import type { MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'

import { cn } from '@/shared/lib/cn'
import { activateSection } from '@/shared/lib/useSectionNavigation'

export interface SectionNavigationItem<T extends string = string> {
  readonly id: T
  readonly labelKey: string
}

export interface SectionNavProps<T extends string = string> {
  readonly items: readonly SectionNavigationItem<T>[]
  readonly activeId: T
  readonly onActivate: (id: T) => void
  /** Localized accessible name for the in-page navigation landmark. */
  readonly labelKey: string
  readonly minSections?: number
  readonly navRef?: ((element: HTMLElement | null) => void) | undefined
}

const DEFAULT_MIN_SECTIONS = 2

export const SectionNav = <T extends string>({
  items,
  activeId,
  onActivate,
  labelKey,
  minSections = DEFAULT_MIN_SECTIONS,
  navRef,
}: SectionNavProps<T>) => {
  const { t } = useTranslation()

  if (items.length < minSections) {
    return null
  }

  const handleActivation = (event: MouseEvent<HTMLAnchorElement>, id: T): void => {
    event.preventDefault()
    onActivate(id)
    activateSection(id)
  }

  return (
    <nav
      ref={navRef}
      aria-label={t(labelKey)}
      className="sticky top-0 z-20 -mx-1 border-b border-border bg-canvas/95 px-1 py-1 backdrop-blur"
    >
      <ul className="flex snap-x snap-mandatory gap-1 overflow-x-auto overscroll-x-contain">
        {items.map((item) => {
          const isActive = item.id === activeId
          return (
            <li key={item.id} className="shrink-0">
              <a
                href={`#${item.id}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={(event) => handleActivation(event, item.id)}
                className={cn(
                  'inline-flex min-h-11 items-center whitespace-nowrap rounded-control px-3 text-caption font-semibold transition-[color,background-color,transform] duration-[var(--motion-fast)] ease-[var(--motion-ease-standard)] active:[transform:scale(var(--motion-press-scale))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:transform-none motion-reduce:transition-none',
                  isActive
                    ? 'bg-surface-raised text-primary underline underline-offset-4'
                    : 'text-text-muted hover:bg-surface-raised hover:text-text'
                )}
              >
                {t(item.labelKey)}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
