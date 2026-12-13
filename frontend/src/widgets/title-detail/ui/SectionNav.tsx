import { SectionNav as SharedSectionNav } from '@/shared/ui'

import type { DetailSectionDescriptor, DetailSectionId } from '../model/detailSections'
import { DETAIL_NAVIGATION_MIN_SECTIONS } from '../model/detailSections'

export interface SectionNavProps {
  readonly items: readonly DetailSectionDescriptor[]
  readonly activeId: DetailSectionId
  readonly onActivate: (id: DetailSectionId) => void
  readonly navRef?: ((element: HTMLElement | null) => void) | undefined
}

export const SectionNav = ({ items, activeId, onActivate, navRef }: SectionNavProps) => (
  <SharedSectionNav
    items={items}
    activeId={activeId}
    onActivate={onActivate}
    labelKey="detail.navigation.label"
    minSections={DETAIL_NAVIGATION_MIN_SECTIONS}
    navRef={navRef}
  />
)
