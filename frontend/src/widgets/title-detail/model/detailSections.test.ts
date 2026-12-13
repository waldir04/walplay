import { describe, expect, it } from 'vitest'

import {
  DETAIL_NAVIGATION_MIN_SECTIONS,
  DETAIL_SECTION_DEFINITIONS,
  DETAIL_SECTION_IDS,
  buildDetailSections,
  isDetailSectionId,
  shouldRenderCredits,
  shouldRenderRelated,
} from './detailSections'
import type { DetailSectionPresence } from './detailSections'

const presence = (overrides: Partial<DetailSectionPresence> = {}): DetailSectionPresence => ({
  overview: true,
  videos: false,
  'where-to-watch': false,
  seasons: false,
  cast: false,
  similar: false,
  collection: false,
  ...overrides,
})

describe('detail section registry', () => {
  it('exposes the stable section id union in the contractual order', () => {
    expect(DETAIL_SECTION_IDS).toEqual([
      'overview',
      'videos',
      'where-to-watch',
      'seasons',
      'cast',
      'similar',
      'collection',
    ])
    expect(DETAIL_SECTION_DEFINITIONS.map((section) => section.order)).toEqual([
      1, 2, 3, 4, 5, 6, 7,
    ])
    expect(DETAIL_NAVIGATION_MIN_SECTIONS).toBe(2)
  })

  it('never treats provider details as a section or navigation item', () => {
    expect(isDetailSectionId('provider-details')).toBe(false)
    expect(DETAIL_SECTION_IDS).not.toContain('provider-details')
  })

  it('uses detail.sections label keys for every definition', () => {
    for (const section of DETAIL_SECTION_DEFINITIONS) {
      expect(section.labelKey).toBe(
        `detail.sections.${section.id === 'where-to-watch' ? 'availability' : section.id}`
      )
    }
  })

  it('builds only rendered descriptors in fixed order', () => {
    const sections = buildDetailSections(
      presence({ videos: true, seasons: true, cast: true, similar: true, collection: true })
    )
    expect(sections.filter((section) => section.render).map((section) => section.id)).toEqual([
      'overview',
      'videos',
      'seasons',
      'cast',
      'similar',
      'collection',
    ])
    expect(sections.map((section) => section.id)).toEqual([...DETAIL_SECTION_IDS])
  })

  it('keeps movie and TV presence rules separate', () => {
    const movie = buildDetailSections(
      presence({ cast: true, similar: true, collection: true })
    ).filter((section) => section.render)
    const tv = buildDetailSections(presence({ seasons: true, cast: true, similar: true })).filter(
      (section) => section.render
    )

    expect(movie.map((section) => section.id)).not.toContain('seasons')
    expect(tv.map((section) => section.id)).not.toContain('collection')
  })

  it('keeps credits reachable while loading or failed but omits a loaded empty surface', () => {
    expect(shouldRenderCredits({ status: 'loading', castCount: 0, crewCount: 0 })).toBe(true)
    expect(shouldRenderCredits({ status: 'error', castCount: 0, crewCount: 0 })).toBe(true)
    expect(shouldRenderCredits({ status: 'loaded', castCount: 0, crewCount: 0 })).toBe(false)
    expect(shouldRenderCredits({ status: 'stale', castCount: 2, crewCount: 0 })).toBe(true)
  })

  it('keeps related surfaces reachable while loading or failed and omits loaded empties', () => {
    expect(shouldRenderRelated({ status: 'loading', itemCount: undefined })).toBe(true)
    expect(shouldRenderRelated({ status: 'error', itemCount: undefined })).toBe(true)
    expect(shouldRenderRelated({ status: 'loaded', itemCount: 0 })).toBe(false)
    expect(shouldRenderRelated({ status: 'stale', itemCount: 3 })).toBe(true)
  })
})
