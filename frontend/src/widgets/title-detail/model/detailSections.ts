export type DetailSectionId =
  'overview' | 'videos' | 'where-to-watch' | 'seasons' | 'cast' | 'similar' | 'collection'

export interface DetailSectionDescriptor {
  readonly id: DetailSectionId
  readonly labelKey: string
  readonly order: number
  readonly render: boolean
}

export interface DetailSectionPresence {
  readonly overview: boolean
  readonly videos: boolean
  readonly 'where-to-watch': boolean
  readonly seasons: boolean
  readonly cast: boolean
  readonly similar: boolean
  readonly collection: boolean
}

export interface DetailSectionDefinition {
  readonly id: DetailSectionId
  readonly labelKey: string
  readonly order: number
}

/**
 * The single source of truth for section identity, ordering, and navigation labels.
 * Provider details are intentionally absent because they are never a section target
 * and never a navigation item.
 */
export const DETAIL_SECTION_DEFINITIONS: readonly DetailSectionDefinition[] = Object.freeze([
  { id: 'overview', labelKey: 'detail.sections.overview', order: 1 },
  { id: 'videos', labelKey: 'detail.sections.videos', order: 2 },
  { id: 'where-to-watch', labelKey: 'detail.sections.availability', order: 3 },
  { id: 'seasons', labelKey: 'detail.sections.seasons', order: 4 },
  { id: 'cast', labelKey: 'detail.sections.cast', order: 5 },
  { id: 'similar', labelKey: 'detail.sections.similar', order: 6 },
  { id: 'collection', labelKey: 'detail.sections.collection', order: 7 },
])

export const DETAIL_NAVIGATION_MIN_SECTIONS = 2

export const DETAIL_SECTION_IDS: readonly DetailSectionId[] = Object.freeze(
  DETAIL_SECTION_DEFINITIONS.map((definition) => definition.id)
)

export const isDetailSectionId = (value: string): value is DetailSectionId =>
  (DETAIL_SECTION_IDS as readonly string[]).includes(value)

export const buildDetailSections = (
  presence: DetailSectionPresence
): readonly DetailSectionDescriptor[] =>
  DETAIL_SECTION_DEFINITIONS.map((definition) => ({
    ...definition,
    render: presence[definition.id],
  }))

export interface CreditsPresence {
  readonly status: 'loading' | 'loaded' | 'error' | 'stale'
  readonly castCount: number
  readonly crewCount: number
}

/**
 * Credits are reachable while loading or failed, and appear after load only when
 * either cast or crew contains at least one credit. A loaded empty surface is omitted.
 */
export const shouldRenderCredits = ({ status, castCount, crewCount }: CreditsPresence): boolean =>
  status === 'loading' || status === 'error' || castCount + crewCount > 0

export interface RelatedPresence {
  readonly status: 'loading' | 'loaded' | 'error' | 'stale'
  readonly itemCount: number | undefined
}

/**
 * Related surfaces remain reachable while loading or failed. A loaded empty list
 * removes the section and its navigation item.
 */
export const shouldRenderRelated = ({ status, itemCount }: RelatedPresence): boolean =>
  status === 'loading' || status === 'error' || (itemCount ?? 0) > 0
