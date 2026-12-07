import {
  activateSection,
  prefersReducedMotion,
  useSectionNavigation as useSharedSectionNavigation,
} from '@/shared/lib/useSectionNavigation'
import type { SectionNavigation as SharedSectionNavigation } from '@/shared/lib/useSectionNavigation'

import { DETAIL_SECTION_IDS } from './detailSections'
import type { DetailSectionId } from './detailSections'

export { SECTION_NAVIGATION_SETTLE_MS } from '@/shared/lib/useSectionNavigation'

export type SectionNavigation = SharedSectionNavigation<DetailSectionId>

export interface SectionNavigationOptions {
  readonly ids: readonly DetailSectionId[]
}

export const useSectionNavigation = ({ ids }: SectionNavigationOptions): SectionNavigation =>
  useSharedSectionNavigation<DetailSectionId>({
    ids,
    fallbackId: 'overview',
    order: DETAIL_SECTION_IDS,
  })

/**
 * Scrolls to a rendered detail section and moves focus to it without touching history.
 * Exposed separately so navigation controls stay presentational and testable.
 */
export const activateDetailSection = (id: DetailSectionId): void => {
  activateSection(id)
}

export const detailSectionMotionPreference = prefersReducedMotion
