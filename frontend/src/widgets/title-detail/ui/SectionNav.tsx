import type { MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'

import { cn } from '@/shared/lib/cn'

import type { DetailSectionDescriptor, DetailSectionId } from '../model/detailSections'
import { DETAIL_NAVIGATION_MIN_SECTIONS } from '../model/detailSections'
import { activateDetailSection } from '../model/useSectionNavigation'

export interface SectionNavProps {
  readonly items: readonly DetailSectionDescriptor[]
  readonly activeId: DetailSectionId
  readonly onActivate: (id: DetailSectionId) => void
  readonly navRef?: ((element: HTMLElement | null) => void) | undefined
}

export const SectionNav = ({ items, activeId, onActivate, navRef }: SectionNavProps) => {
  const { t } = useTranslation()

  if (items.length < DETAIL_NAVIGATION_MIN_SECTIONS) {
    return null
  }

  const handleActivation = (event: MouseEvent<HTMLAnchorElement>, id: DetailSectionId): void => {
    event.preventDefault()
    onActivate(id)
    activateDetailSection(id)
  }

  return (
    <nav
      ref={navRef}
      aria-label={t('detail.navigation.label')}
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
                  'inline-flex min-h-11 items-center whitespace-nowrap rounded-control px-3 text-caption font-semibold transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:transition-none',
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
