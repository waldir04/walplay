# Phase 1 Data Model: Movie and TV Detail Pages UI Polish

**Feature**: `011-detail-page-polish` | **Date**: 2026-12-06

This feature adds no persisted data and no new server state. It introduces transient UI models derived
from existing Feature 004/006/008 data and one optional field in the existing credits contract:
`personId`. Provider requests, query keys, cache behavior, route state, and Prisma remain unchanged.

---

## 1. Contract Addition: Person Credit Identifier

### Backend internal model

```ts
export interface Person {
  readonly name: string
  readonly profile?: CatalogPoster
  readonly personId?: number
}

export interface CastCredit extends Person {
  readonly character?: string
}

export interface CrewCredit extends Person {
  readonly role: CrewRole
}
```

| Field | Type | Rules |
|---|---|---|
| `name` | string | Existing normalized provider name; unchanged |
| `profile` | `CatalogPoster` optional | Existing artwork resolver; unchanged |
| `personId` | positive safe integer, optional | Mapped from the provider credit `id` only; omitted when the value is missing, zero, negative, non-integer, or not safely representable |
| `character` / `role` | existing optional/union fields | Unchanged |

**Invariants**

- `personId` is the only new credits field.
- No provider request, endpoint, service, cache key, or response envelope changes.
- The provider DTO continues to be validated by Zod before mapping.
- Raw provider payloads are never returned.
- Existing cast/crew omission, de-duplication, ordering, and preview limits are unchanged.
- The crew preview uses the shared `Carousel` with horizontal scrolling; its preview limit and card
  content are unchanged.

### Frontend schema

```ts
const personIdSchema = z.number().int().positive().safe().optional().catch(undefined)

const castCreditSchema = z.object({
  name: z.string().trim().min(1),
  character: z.string().trim().min(1).optional(),
  profile: catalogPosterSchema.optional(),
  personId: personIdSchema,
})

const crewCreditSchema = z.object({
  name: z.string().trim().min(1),
  role: crewRoleSchema,
  profile: catalogPosterSchema.optional(),
  personId: personIdSchema,
})
```

A present but invalid identifier is normalized to `undefined` for that entry so the credit stays
informational; it MUST NOT fail the whole credits payload (NFR-010 and NFR-008 capability isolation).
The backend mapper already omits invalid identifiers, so this is a frontend defense-in-depth rule.

**Validation matrix**

| Provider `id` | Result | Link/icon |
|---|---|---|
| Positive integer within safe range | `personId` present | Profile link and external-link icon render |
| `0` | `personId` omitted | No link, no icon |
| Negative integer | `personId` omitted | No link, no icon |
| Non-integer number | `personId` omitted | No link, no icon |
| Missing / malformed | Frontend normalizes to `undefined`; provider validation rejects or mapper omits; no credit is invented | No link, no icon |
| `NaN` / infinity | Omitted or normalized to `undefined` | No link, no icon |

### Derived destination

```ts
// TMDB_WEB_BASE_URL and TMDB_PERSON_PATH ('/person') are declared once in
// frontend/src/shared/config/tmdb.ts (Constitution XII).
import { TMDB_PERSON_PATH, TMDB_WEB_BASE_URL } from '@/shared/config/tmdb'

export const buildPersonProfileUrl = (personId: number | undefined): string | undefined => {
  if (personId === undefined || !Number.isSafeInteger(personId) || personId <= 0) {
    return undefined
  }
  return `${TMDB_WEB_BASE_URL}${TMDB_PERSON_PATH}/${personId}`
}
```

**Rules**

- The URL is derived only from the validated identifier, never from names, characters, roles, or
  portrait URLs.
- The destination is opened with `target="_blank"` and `rel="noopener noreferrer"`.
- No other profile source is introduced.
- A valid identifier without a portrait links the name and icon; the portrait fallback is not
  clickable.
- A portrait without a valid identifier remains informational.

---

## 2. Section Navigation State

```ts
interface SectionNavigationState {
  readonly activeId: DetailSectionId
  readonly pendingTargetId: DetailSectionId | null
  readonly navHeight: number
}
```

| Field | Meaning |
|---|---|
| `activeId` | The one section whose navigation item is current |
| `pendingTargetId` | The clicked destination while an activation scroll is in progress |
| `navHeight` | Measured rendered navigation height used for the scroll threshold |

**Invariants**

- Exactly one rendered section is current.
- The current item is conveyed by `aria-current="location"` and visible text/underline treatment,
  not color alone.
- `pendingTargetId` is internal and never rendered.
- A missing section target is tolerated; it never throws and never creates a route navigation.
- No URL fragment, history entry, or route parameter is created.

**Transitions**

| Event | `activeId` | `pendingTargetId` |
|---|---|---|
| Initial render | First rendered section | `null` |
| Navigation activation | Clicked section immediately | Clicked section |
| Scroll observation while pending | Unchanged | Unchanged |
| Activation scroll settles | Observed last-crossed section (normally the target) | `null` |
| Manual `wheel` / `touchstart` / scroll-key input | Observed section | `null` |
| Document end | Last rendered section | `null` |
| Pending section removed | Nearest remaining rendered section | `null` |
| Section list changes and current id remains | Unchanged | Unchanged |
| Reduced-motion activation | Target immediately; observed calculation confirms | Cleared on settle |

**Settle rule**

- Use `scrollend` when the browser supports it.
- Otherwise, clear pending after a bounded period with no scroll movement, backed by
  requestAnimationFrame observations.
- A manual-interruption event clears pending immediately, before the settle path.

---

## 3. Circular Icon Control

```ts
type CircleIconControlProps =
  | {
      readonly as: 'button'
      readonly label: string
      readonly tooltip: string
      readonly icon: ReactNode
      readonly onClick: () => void
      readonly pressed?: boolean
      readonly busy?: boolean
      readonly disabled?: boolean
    }
  | {
      readonly as: 'link'
      readonly label: string
      readonly tooltip: string
      readonly icon: ReactNode
      readonly href: string
      readonly external?: boolean
    }
```

| Aspect | Rules |
|---|---|
| Shape | Circular elevated surface, 44×44 CSS px minimum hit area, `border-strong` boundary, restrained shadow |
| Icon | Inline SVG, `aria-hidden="true"`, `focusable="false"`, `currentColor` |
| Name | `aria-label` is always present and localized |
| Tooltip | Supplementary, localized, available on hover and focus, associated through `aria-describedby`, dismissible with Escape; rendered in a body portal with fixed positioning above page stacking contexts so overflow cannot clip it |
| Selected state | `aria-pressed` on buttons; visible selected treatment; distinct from focus; saved watchlist/favorites controls switch to a filled icon |
| Pending state | `aria-busy` and disabled behavior for mutations |
| External link | `target="_blank"`, `rel="noopener noreferrer"`, warning in the accessible name |
| Disabled | No action; visible disabled treatment |
| Focus | Shared `focus-visible` outline, 2 px focus token with offset |

**Instances**: watchlist, favorites, trailer entry, per-video play, per-video YouTube, per-video
external-action information, Videos disclosure, JustWatch disclosure, TMDB availability
information, and person external-link icon.

---

## 4. Disclosure Dialog State

```ts
interface DisclosureDialogState {
  readonly open: boolean
  readonly title: string
  readonly description: string
  readonly content: ReactNode
}
```

| State | Behavior |
|---|---|
| Closed | Dialog content is absent from the DOM; the trigger remains available |
| Opening | Focus moves to the close control or first focusable element |
| Open | `role="dialog"`, `aria-modal="true"`, name/description present; background pointer and keyboard interaction blocked |
| Scrolling | Body content scrolls inside the dialog on desktop and mobile |
| Escape | Closes the dialog |
| Close control | Closes the dialog |
| Closing | Focus returns to the trigger; scroll lock and background inertness are removed |
| Language change while open | Dialog content re-renders in the active language without stale text |

**Content models**

| Dialog | Content | Links |
|---|---|---|
| YouTube disclosure | Complete existing disclosure text: loading behavior, hosting note, privacy note | Existing Terms of Service and Privacy Policy URLs from `trailerPlatform.ts`, unchanged |
| JustWatch disclaimer | Complete existing English/Spanish disclaimer | None |

**Invariants**

- One reusable dialog component serves both disclosures.
- Section-level disclosure triggers are visually distinct from the per-video external YouTube
  control.
- Tooltips never carry the complete disclosure.
- No permanent disclosure or disclaimer paragraph remains on the page surface.
- Dialog content is not shortened, reworded, or removed.

---

## 5. Streaming Provider Badge

```ts
interface ProviderBadgeModel {
  readonly name: string
  readonly logoUrl?: string
  readonly logoUrlLarge?: string
  readonly state: 'image' | 'fallback'
}
```

| Field | Rules |
|---|---|
| `name` | Source-supplied provider name; never translated or invented |
| `logoUrl` / `logoUrlLarge` | Present only when the existing backend logo-authorization gate allowed it |
| `state` | `image` when a usable source is rendered; `fallback` when the logo is missing or fails |

**Behavior**

- 48–52 px circular container, centered `object-contain` image.
- No adjacent provider-name text.
- Accessible name and tooltip expose the supplied name.
- `role="img"`; no link/button role, no click action, and not keyboard-focusable; the tooltip is a pointer-hover aid while the accessible name always carries the provider name.
- Fallback shows short initials in the same container and keeps the full name accessible.
- Grouping, order, category labels, and freshness remain unchanged.
- Provider logos are never used as TMDB or JustWatch attribution marks.

---

## 6. TMDB Availability Service Mark

```ts
interface TmdbAvailabilityMarkModel {
  readonly destinationUrl: string
  readonly hostAuthorized: boolean
  readonly logoState: 'image' | 'fallback'
}
```

| Field | Rules |
|---|---|
| `destinationUrl` | Exactly `destination.url` from the availability result; never constructed or templated |
| `hostAuthorized` | HTTPS, no credentials, hostname in the approved TMDB web-host allowlist |
| `logoState` | `image` for the existing TMDB asset; `fallback` with accessible "TMDB" text if it fails |

**Render rules**

- Render only when the availability result supplies a destination and `hostAuthorized` is true.
- Omit the mark and construct no substitute when the destination is absent, malformed, unauthorized,
  or not a TMDB host.
- Use `target="_blank"` and `rel="noopener noreferrer"`.
- Accessible name identifies the action, TMDB, and the new tab.
- The mark's accessible name and tooltip explain leaving Walplay and opening TMDB in a new tab; no separate adjacent information control is rendered.
- The page-level `ProviderAttribution` remains a non-linked logo plus statement.
- `AvailabilityAttribution` remains localized JustWatch text; no logo, link, or destination.

---

## 7. Video Inventory and Video Card

```ts
interface VideoInventoryModel {
  readonly videos: readonly TrailerVideo[]
  readonly selectedId: string | undefined
  readonly playingVideoId: string | null
}

interface VideoCardModel {
  readonly video: TrailerVideo
  readonly selected: boolean
  readonly playing: boolean
  readonly hasEmbed: boolean
  readonly hasExternalDestination: boolean
}
```

| Aspect | Rules |
|---|---|
| Inventory | Every video delivered by the section's existing inventory is rendered in ranking order |
| Display limit | None added by the UI; no page/expansion/pagination step |
| Backend cap | Existing `TRAILER_MAX_INVENTORY` remains the data boundary; unchanged |
| Selection | One selected video; `aria-current` on its card and `aria-pressed` on its play control, kept consistent without duplicate announcements; playback rules unchanged |
| Actions | Play icon control and external YouTube icon control when `externalUrl` exists; pinned to the bottom of the card; no separate external information control |
| Privacy | No iframe, media load, prefetch, or third-party request before explicit activation |
| Empty | Existing empty state; no carousel controls |
| Boundaries | Previous disabled at start, next disabled at end, or controls hidden when not scrollable |
| Keyboard | Every card and rendered control reachable; focused cards scroll into view |
| Touch | Native horizontal scrolling on mobile; no page-level horizontal scroll |
| Selected treatment | Accent border and subtle accent background; no visible "Selected" text |
| Focus vs selection | Focus outline remains visually distinct from the selected treatment |

**State transitions**

| Event | Result |
|---|---|
| Section loads with videos | All delivered cards render; no player created |
| Visitor selects a video | Existing selection/playback behavior; selected treatment and semantic state update |
| Visitor activates external link | Authorized destination opens in a new tab; detail page state/scroll stays |
| Inventory empty | Existing empty state; no carousel controls |
| Image fails | Card stays present and navigable; fallback appears |

---

## 8. Selected Season State

```ts
interface SeasonSelectionModel {
  readonly seasonNumber: number
  readonly selected: boolean
}
```

**Rules**

- `aria-pressed` remains on the season control.
- Visible "Selected" text is removed.
- Selected treatment matches the selected video-card language.
- Selection still drives the existing season address and episode loading.
- Focus remains visually distinct from selection.

---

## 9. Image Asset State

```ts
interface ImageAssetState {
  readonly src: string | undefined
  readonly srcSet?: string
  readonly sizes?: string
  readonly state: 'pending' | 'loaded' | 'failed'
  readonly fallback: ReactNode
}
```

| Aspect | Rules |
|---|---|
| Pending | Existing skeleton or reserved container remains; no layout shift |
| Loaded | Existing `object-fit`, dimensions, `srcSet`, `sizes`, lazy loading, and decoding preserved |
| Failed | Fallback node renders inside the same reserved container; no broken-image indicator |
| `src` change | Failure state resets so a new region/asset can retry |
| Decorative | Hidden from assistive technology when adjacent text names the content |
| Meaningful | Accessible name preserved where the image itself carried meaning |
| Announcements | No duplicate or misleading fallback announcements |

**Categories covered**

- Poster and related/collection poster.
- Backdrop and hero imagery.
- Video card and featured cover artwork (title backdrop/poster).
- Episode still.
- Cast and crew portrait.
- Provider logo (through the provider badge).
- TMDB availability mark (through the service mark).

Season controls render no artwork and the season model has no artwork field; no season artwork is
invented.

---

## 10. Selected Surface Treatment

```ts
interface SelectedSurfaceTreatment {
  readonly borderClass: string
  readonly backgroundClass: string
  readonly focusClass: string
}
```

**Rules**

- Selected video cards, the featured cover, and selected season controls use the same
  `primary` border and subtle `primary`-derived background.
- The treatment is built from semantic tokens, not raw hex values or framework palette classes.
- The focus-visible outline uses the shared `focus` token and remains distinguishable from selection.
- Selection never relies on color alone; the semantic state is exposed without duplicate or conflicting
  announcements (`aria-current` on the selected card, `aria-pressed` on its play control, and
  `aria-pressed` on the selected season).
- Contrast meets WCAG 2.2 AA for text and interface components.

---

## 11. Presence and Capability Rules

The existing Feature 010 presence rules remain authoritative:

| Surface | Presence |
|---|---|
| Overview | Always when the detail resolves |
| Videos | When the trailer capability is enabled and the section is passed, including loading, ready, stale, no-video, and error states |
| Where to watch | When the availability capability is enabled and the section is passed |
| Seasons | TV only, at least one season |
| Cast and crew | While loading or failed; loaded only when cast or crew exists |
| Similar | While loading or failed; loaded only when items exist |
| Collection | Movie only; loaded only when items exist |

**New control gates**

| Control | Gate |
|---|---|
| Watchlist / favorites | Existing personal-list capability |
| Trailer entry | Trailer capability and at least one known eligible video |
| Per-video play | Existing video activation rules |
| Per-video external link/info | `externalUrl` is authorized and present |
| Videos disclosure | Videos section renders |
| JustWatch disclosure | Availability section renders with availability data |
| TMDB availability mark | Source destination present and host-authorized |
| Person links | Valid `personId` and derived profile URL |
| Image fallback | A source was attempted and failed, or the source is absent |

No control renders when its underlying capability or data is unavailable.
