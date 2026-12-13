# Phase 1 Data Model: Movie and TV Show Detail Pages UX/UI Redesign

**Feature**: `010-detail-page-redesign` | **Date**: 2026-12-06

This feature introduces no persisted or server-side data. Every entity below is a transient UI model
derived from existing feature 004, 006, 007, and 008 data. Provider payloads, API DTOs, query keys,
and the Prisma schema are unchanged.

---

## DetailSectionId

```ts
type DetailSectionId =
  | 'overview'
  | 'videos'
  | 'where-to-watch'
  | 'seasons'
  | 'cast'
  | 'similar'
  | 'collection'
```

**Rules**

- These are the only stable section target identifiers allowed by FR-102.
- Each rendered section, its navigation item, and its scroll target use the same identifier.
- A section that is not rendered must not have a DOM target with its identifier.
- `provider-details` is not a section id and is never a navigation item.
- Heading ids, when needed, follow `<section-id>-heading` except the page `h1`, which keeps
  `PAGE_HEADING_ID`.

**Validation**

- The literal union prevents typo drift. The section registry is the only producer of navigation
  items.

---

## DetailSectionDescriptor

```ts
interface DetailSectionDescriptor {
  readonly id: DetailSectionId
  readonly labelKey: string
  readonly order: number
  readonly render: boolean
}
```

**Fields**

| Field | Type | Rules |
|---|---|---|
| `id` | `DetailSectionId` | Stable target and navigation identity |
| `labelKey` | translation key | Resolves through i18next in the active locale |
| `order` | number | Determines both composition and navigation order |
| `render` | boolean | Derived once per render from the existing surface state |

**Ordering invariant**

1. `overview`
2. `videos`
3. `where-to-watch`
4. `seasons` (TV only)
5. `cast`
6. `similar`
7. `collection` (movie only)
8. Provider details (not in the navigation, always last)

**Presence matrix**

| Section | Movie | TV show | Condition |
|---|---|---|---|
| `overview` | Yes | Yes | Core detail resolved |
| `videos` | When capability enabled | When capability enabled | Section is passed for loading, ready, stale, no-video, and error states |
| `where-to-watch` | When capability enabled | When capability enabled | Section is passed; its own loading, error, ready, unsupported-region, and no-offer truthful states remain |
| `seasons` | No | When at least one season exists | Selected season may be loading, ready, stale, or error |
| `cast` | When content exists or surface is loading/error | Same | Loaded state with neither cast nor crew is omitted |
| `similar` | When items exist or surface is loading/error | Same | Loaded empty state is omitted |
| `collection` | When items exist or surface is loading/error | No | Movie only |
| Provider details | Yes | Yes | Always rendered last; never navigable |

The capability-gated Videos and Where to watch sections are the only exceptions to feature 004's
empty-section omission. For availability, an unsupported region or a region with no offers is a
truthful, usable state, not an empty section, so the section and its navigation item remain rendered
while the capability is enabled.

**Sources of presence**

- `videos`: `TitleDetailPage` passes `trailer` only when `trailersEnabled` is true. The section is
  passed for every query state once the title is resolved.
- `where-to-watch`: `TitleDetailPage` passes `availability` only when the availability capability is
  enabled and the title is resolved. The section remains rendered for its truthful no-offer or
  unsupported-region state; that state is not treated as an empty section.
- `seasons`: `TitleDetailSeasonProps` is present only for TV with a non-empty season list.
- `cast`: `CreditsSectionState` is always present after the title resolves. Render while `loading` or
  `error`; render when `loaded` or `stale` with `cast.length > 0 || crew.length > 0`.
- `similar`: `RelatedSectionState` is always present. Render while `loading` or `error`; render when
  items are defined and non-empty. A loaded empty list is omitted.
- `collection`: same as `similar`, movie only.

---

## SectionNavigationState

```ts
interface SectionNavigationState {
  readonly items: readonly DetailSectionDescriptor[]
  readonly activeId: DetailSectionId
  readonly navHeight: number
  readonly visible: boolean
}
```

**Fields**

| Field | Rules |
|---|---|
| `items` | Exactly the descriptors with `render === true`, in order |
| `activeId` | Exactly one id, always present in `items` |
| `navHeight` | Measured rendered height in CSS pixels; `0` when unavailable |
| `visible` | `items.length >= 2` |

**Transitions**

| Event | Result |
|---|---|
| Initial load with fewer than two rendered sections | `visible = false`, `activeId = 'overview'` |
| Initial load with two or more rendered sections | `visible = true`, `activeId` set from the first section |
| Scroll | Recompute the last section whose top crossed the navigation bottom; update `activeId` only on change |
| Page reaches the end | `activeId` becomes the last rendered non-collection or collection section as appropriate |
| Resize, zoom, or label wrap | Recompute `navHeight`; recompute active section |
| Section resolves empty | Remove its descriptor and item; if it was active, choose the nearest remaining section |
| Language change | Labels update; ids, order, visibility, and active id remain valid |
| Season change | The `seasons` section stays active if it was active; no navigation scroll is issued |

**Invariants**

- No duplicate ids.
- No item without a rendered section.
- No rendered section with a stable id omitted from the item list, except provider details.
- No history entry, address change, or live-region announcement on scroll.

---

## CarouselState

```ts
interface CarouselState {
  readonly atStart: boolean
  readonly atEnd: boolean
  readonly canScroll: boolean
}
```

**Fields**

| Field | Rules |
|---|---|
| `atStart` | True when the scroll position is at the leading edge within a small tolerance |
| `atEnd` | True when the scroll position is at the trailing edge within a small tolerance |
| `canScroll` | `scrollWidth > clientWidth` |

**Behavior**

- Wide viewports show previous and next controls when `canScroll` is true.
- Controls are disabled or inert at their respective bounds.
- Narrow viewports hide arrow controls and use native touch scrolling.
- Every carousel contains one semantic list and one scroll container.
- Focus entering an off-screen card scrolls that card into the carousel view.
- Reduced motion replaces smooth scrolling with an immediate change.

**Instances**

| Carousel | Items | Item presentation |
|---|---|---|
| Videos | Up to 6 initially, then the bounded inventory maximum after in-place expansion | Video cards using title artwork |
| Cast | Up to `CAST_PREVIEW_LIMIT` (10) | Portrait cards with name and character |
| Similar | Up to `SIMILAR_PREVIEW_LIMIT` (12) | `CatalogCard` with ratings omitted |
| Collection | Up to `COLLECTION_PREVIEW_LIMIT` (12) | `CatalogCard` with ratings omitted |

No other section may become a carousel.

---

## VideoCard

```ts
interface VideoCard {
  readonly videoId: string
  readonly typeLabel: string
  readonly providerTitle: string
  readonly platformName: string
  readonly official?: boolean
  readonly languageLabel?: string
  readonly publishedLabel?: string
  readonly playbackModeLabel: string
  readonly artwork: TitleArtwork | null
  readonly selected: boolean
  readonly playing: boolean
}
```

**Rules**

- `providerTitle` and `platformName` are rendered exactly as supplied; they are never translated.
- `official`, language, publication date, external link, and playback mode are omitted when absent.
- `artwork` is the title's existing poster or backdrop. No per-video thumbnail is constructed or
  fetched.
- The activation control's accessible name states that it plays the video and includes
  `providerTitle`.
- `selected` and `playing` are present in text or accessible state, not conveyed by color alone.
- No iframe, platform image, cookie, or storage write exists before explicit activation.

---

## FeaturedVideoArea

```ts
type FeaturedVideoState =
  | { readonly kind: 'cover'; readonly video: VideoCard }
  | { readonly kind: 'loading'; readonly video: VideoCard }
  | { readonly kind: 'ready'; readonly video: VideoCard }
  | { readonly kind: 'unavailable'; readonly video: VideoCard }
  | { readonly kind: 'external-only'; readonly video: VideoCard }
```

**Rules**

- Default selected video is the highest-ranked eligible video, selected but not playing.
- `cover` renders a reserved 16:9 static treatment with title artwork, the video's supplied metadata,
  the third-party disclosure, a play control, and the authorized external option.
- `loading`, `ready`, `unavailable`, and `external-only` reuse the existing player and width rules.
- At most one iframe exists.
- Changing selection unloads the previous player before creating another.
- Language changes localize Walplay-owned labels only and do not discard the inventory or interrupt
  playback.
- No modal, overlay on the player, autoplay, or pre-activation third-party contact.

---

## PrimaryOverview

```ts
interface PrimaryOverview {
  readonly detail: TitleDetail
  readonly coreFacts: readonly CoreFact[]
  readonly extendedFacts: readonly ExtendedFact[]
  readonly actions: ActionAvailability
  readonly synopsis: SynopsisState
}
```

**Core facts** (inside the primary area)

| Fact | Source | Omission |
|---|---|---|
| Date or year | `releaseDate` / `releaseYear` | Omitted when unavailable |
| Runtime or episode length | `runtime` / `episodeRuntime` | Omitted when unavailable |
| Rating with vote count | `rating` | Omitted when unavailable; attribution remains visible |
| Genres | `genres` | Omitted when empty |

**Extended facts** (subordinate block inside the Overview)

| Fact | Source | Omission |
|---|---|---|
| Status | `status` | Omitted when unavailable |
| TV seasons reported | `tvSummary.seasonsCount` | Omitted when unavailable |
| TV episodes reported | `tvSummary.episodesCount` | Omitted when unavailable |
| Latest air date | `tvSummary.latestAirDate` | Omitted when unavailable |
| Networks | `tvSummary.networks` | Omitted when empty |

**Action availability**

- Watchlist and favorites controls appear only when the personal-lists capability is enabled.
- The trailer entry appears only when the video capability is enabled and at least one eligible video
  is known.
- Availability has no action in the Overview.
- No share, search, download, or other new action exists.

**Synopsis state**

- No synopsis: the Overview still exists and the synopsis block is absent; no empty heading or target.
- Synopsis at or below the preview threshold: full text, no control.
- Synopsis above the threshold: preview text plus a keyboard-operable disclosure; the full text is
  present only when expanded.

---

## ExpandableTextDisclosure

```ts
interface ExpandableTextDisclosure {
  readonly text: string
  readonly previewText: string
  readonly expanded: boolean
  readonly controlsTextId: string
}
```

**Rules**

- `previewText` is derived from the provider text by code point count using the existing named
  threshold, plus an ellipsis when truncated.
- Collapsed: the rendered paragraph contains `previewText` only.
- Expanded: the rendered paragraph contains the full `text`.
- The control exposes `aria-expanded` and `aria-controls`, has a localized visible label, is keyboard
  operable, and has a visible focus indicator.
- No visually hidden remainder is present in the accessibility tree while collapsed.
- Visual and assistive presentation match in both states.
- The same contract applies to the synopsis and every episode overview.

---

## ResponsiveComposition

| Width class | Overview | Navigation | Carousels | Season control | Controls |
|---|---|---|---|---|---|
| Narrow (< 768 CSS px) | Identity before artwork; compact | Sticky, horizontally scrollable, no dropdown | Native touch scrolling; arrows hidden | Horizontal strip | Reachable without hover; 44×44 primary/row targets |
| Wide (>= 768 CSS px) | Two-column primary area with artwork beside identity/actions | Sticky below the header at rest | Multiple cards in one row; previous/next arrows with disabled ends | Horizontal strip | 44×44 hit areas; visible focus |
| 200 % zoom | Same content; no clipping or overlap | Re-measures height and offsets | One row; contained overflow | Reachable | No target below the minimum |

**Global invariants**

- No page-level horizontal scrolling; only carousels and the season strip scroll horizontally.
- No essential text or control is clipped or overlapped.
- Images and players reserve dimensions.
- Long and non-Latin titles wrap or reveal without truncating access.
- Reduced motion suppresses smooth scrolling and decorative transitions.
- The shared `max-w-5xl` column, header, breakpoints, tokens, and focus treatment are unchanged.
