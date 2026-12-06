# Phase 1 Data Model: Home Discovery Hierarchy

**Feature**: `012-home-discovery-hierarchy` | **Date**: 2026-12-06

This feature adds no persisted data, no server state, and no provider data. It introduces a transient
presentation model derived from the existing recommendation view and the validated configuration
flag. The recommendation query, query key, cache behavior, state derivation, card selection, and
saved-title exclusion remain owned by Feature 009 and are unchanged.

---

## 1. Home Composition

The Home page is a two-branch composition driven by the validated `recommendationsEnabled` flag.

```ts
type HomeDiscoveryComposition =
  | { readonly kind: 'recommendations-enabled' }
  | { readonly kind: 'recommendations-disabled' }
```

| Composition | Rendered content | Constraints |
|---|---|---|
| `recommendations-enabled` | Compact page header, then exactly one recommendation region | No standalone "Start browsing" card between the header and the region; no "Discover" heading or description; exactly one content `h2` |
| `recommendations-disabled` | Compact page header, then the existing full "Start browsing" section | The recommendation region renders nothing and issues no request; exactly one `h1` and the existing tagline |

**Invariants**

- The page header always renders exactly one `h1` (`home.title`) and the existing tagline
  (`app.tagline`). The feature adds no introductory copy.
- The flag is read once at the page layer; the branch is exhaustive and has no third state.
- When disabled, no recommendation control, explanation control, media-scope control, attribution,
  or popular request is rendered.

---

## 2. Recommendation Region View

The region reuses the existing `RecommendationAreaView` and `RecommendationSectionState` from
`widgets/recommendation-area/model/constants.ts`. The presentation model adds only what the header
and catalog entries need.

```ts
interface RecommendationRegionView {
  readonly mediaScope: RecommendationMediaScope
  readonly section: RecommendationSectionState
  readonly headingVisibleText: 'recommendations.section.popular.heading' // "Popular now"
  readonly headingAccessibleNameKey: 'recommendations.section.accessibleName'
}
```

| Field | Source | Rule |
|---|---|---|
| `mediaScope` | Existing component state (`'movie' \| 'tv'`) | Defaults to `movie`; changing it refetches as today; not persisted |
| `section` | `deriveRecommendationAreaView().section` | Exactly one of `loading`, `ready`, `empty`, `error` |
| `headingVisibleText` | Translation key | Visible text is exactly "Popular now" (localized) |
| `headingAccessibleNameKey` | Translation key with `{{mediaType}}` | Accessible name includes the active media type in every state |

**Invariants**

- The region is one labelled `<section>` named by its `h2`.
- The region contains no `h3` and no second content `h2` while the dialog is closed.
- The media-scope control is a labelled group inside the region header and remains component state.
- The information control is present and operable in every `section.kind`.

---

## 3. Catalog Entry Visibility

Visibility is a pure function of `section.kind` (and `stale` for `ready`).

```ts
interface RecommendationCatalogEntries {
  readonly headerPopularLink: boolean
  readonly lowerCatalogLink: boolean
  readonly stateActions: 'none' | 'browse-search' | 'retry-browse'
}
```

| Section state | Header "See all" | Lower "Browse the catalog" | Existing state actions | Provider attribution |
|---|---|---|---|---|
| `loading` | No | Yes (below the loading region) | None | No |
| `ready` (fresh) | Yes | Yes (below the grid) | None | Yes |
| `ready` (stale) | Yes | Yes (below the grid) | None | Yes |
| `empty` | No | No (would duplicate) | Browse + Search | No |
| `error` | No | No (would duplicate) | Retry + Browse | No |

**Rules**

- The header link targets `categoryPath(mediaScope, 'popular')`; it is type-specific and uses no new
  route or filter.
- The lower link targets the existing `/browse`.
- The lower link is exactly one element in ready, stale, and loading; it is absent in empty and
  error.
- No state uses a personalized label, match score, quality claim, availability claim, "Watch now",
  "Play", or outbound provider destination.

---

## 4. Explanation Dialog State

The explanation is transient UI state, not data.

```ts
interface ExplanationDialogState {
  readonly open: boolean
}
```

| Transition | Trigger | Observable result |
|---|---|---|
| closed → open | Activate the circular information control | The dialog renders with title, description, and the complete existing explanation; focus moves into the dialog |
| open → closed | Escape | The dialog unmounts; focus returns to the information control |
| open → closed | Activate the explicit close control | The dialog unmounts; focus returns to the information control |
| open (unchanged) | Tab / Shift+Tab | Focus stays contained; the background does not scroll; the media-scope control is inert |
| open (unchanged) | The section resolves to ready/empty/error | The dialog remains operable |

**Rules**

- The dialog content is the complete existing explanation: provider-popularity basis, saved titles
  not used, no AI or machine learning and no separate visitor profile, guest scope, local-storage
  retention and loss, and the available controls.
- The complete explanation is not permanently visible on Home when the dialog is closed.
- The dialog reuses the shared `Dialog` primitive (ADR-0009) and introduces no second disclosure
  mechanism.

---

## 5. Localization Keys

New keys (both locales, no raw keys, no English fallback in Spanish):

| Key | English | Purpose |
|---|---|---|
| `recommendations.section.popular.seeAll` | See all | Header link |
| `recommendations.explanation.triggerLabel` | How recommendations work | Information control accessible name |
| `recommendations.explanation.dialogDescription` | Short accessible description of the explanation dialog (visually hidden) | `aria-describedby` target |
| `recommendations.explanation.close` | Close the explanation | Dialog close label |

Retained keys:

- `recommendations.section.popular.heading` (visible heading), `recommendations.section.accessibleName`
  (accessible heading name), `recommendations.section.popular.basis` (provider-popularity basis),
  `recommendations.section.mediaScope.*`, `recommendations.section.listLabel`,
  `recommendations.states.*`, `recommendations.actions.*`, and every explanation body key.

Removed keys:

- `recommendations.area.heading` and `recommendations.area.description`, which rendered the removed
  "Discover" wrapper.

---

## 6. Explicit Non-Entities

The following are intentionally absent and MUST NOT be introduced:

- No recommendation seed, reason, match score, profile, or personalization entity.
- No new catalog item, provider, request, endpoint, query key, cache entry, or storage record.
- No new route, filter, or navigation entry.
- No saved-state mutation; saved-title exclusion remains read-only and local.
- No persisted explanation state or media-scope preference.
