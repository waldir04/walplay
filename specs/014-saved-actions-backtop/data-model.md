# Data Model: Saved Actions and Back-to-Top

**Feature**: `014-saved-actions-backtop`
**Date**: 2026-12-07

This feature adds no persisted data, server state, route state, or stored preference. The model below describes presentation-time structures and the derived state that already flows through `useSavedTitleControls`.

## SavedEntryMembershipControl

An icon-only control inside a Saved entry that targets one collection for that title.

| Field | Type | Rules |
|---|---|---|
| `collection` | `'watchlist' \| 'favorites'` | Target collection for this control. |
| `title` | string | The saved entry's title; interpolated into the accessible name. |
| `snapshot` | `SavedSnapshotInput` | Derived from the entry via `snapshotFromEntry`; unchanged storage input. |
| `isSaved` | derived boolean | `hasIdentity(library[collection], snapshot)` from `useSavedTitleControls`. Drives `aria-pressed` and the filled icon. |
| `pending` | derived boolean | From `useSavedTitleControls`; drives `aria-busy` and disabled state. |
| `icon` | `BookmarkIcon \| HeartIcon` | Watchlist → bookmark, favorites → heart. `fill="currentColor"` when `isSaved`. |
| `tooltipKey` | string | `SAVED_ACTION_KEYS[collection].remove` when saved, `.add` otherwise; collection-aware. |
| `accessibleNameKey` | string | `SAVED_ACTION_KEYS[collection].a11yRemove` / `.a11yAdd`; includes action, title, and collection. |
| `isCurrent` | boolean | True for the control matching the collection currently displayed. |
| `shown` | boolean | Current control always shown; other control shown only for readable/degraded entries. |
| `announcementOwner` | `external \| local` | External when `onAnnounce` is supplied; the control then renders no local live region. |
| `buttonRef` | `Ref<HTMLButtonElement> \| undefined` | Current-collection control only; consumed by `SavedEntryList` for focus after removal. |
| `onBeforeToggle` | `(() => void) \| undefined` | Current-collection control only; invoked before the mutation to record the focus target index. |

## SavedEntryActionGroup

The pair of membership controls for one Saved entry, composed by `SavedEntryActions`.

| Field | Type | Rules |
|---|---|---|
| `collection` | `'watchlist' \| 'favorites'` | Collection the entry is displayed in. |
| `otherCollection` | `'watchlist' \| 'favorites'` | The opposite collection. |
| `showOther` | boolean | `false` for unreadable entries; otherwise `true`. |
| `announce` | `(message: string) => void` | Consumer `onAnnounce` when present; otherwise a local setter. |
| `localLiveRegion` | boolean | True only when the consumer supplied no `onAnnounce`; renders exactly one fallback region. |

## BulkDestructiveActionPair

The text actions that clear the current collection or all saved titles and their confirmation/cancel pair.

| Field | Type | Rules |
|---|---|---|
| `state` | `'initial' \| 'collection-confirm' \| 'all-confirm'` | Existing two-step state machine; unchanged. |
| `collection` | `'watchlist' \| 'favorites'` | Applies symmetrically to both. |
| `labelKeys` | existing `SAVED_MANAGE_*` / `saved.manage.*` keys | Copy unchanged. |
| `minWidthLayout` | derived classes | Below `sm`: `flex flex-col`, each button `w-full` (equal, spanning, stacked). At/above `sm`: `sm:flex-row`, buttons `sm:w-auto`. |
| `behaviour` | unchanged | Confirmation stage, cancel, announcements, and deletion result do not change. |

## IncrementalListSurface

A page that appends results in batches and has no sticky section navigation.

| Field | Type | Rules |
|---|---|---|
| `kind` | `'catalog-category' \| 'search-results' \| 'saved'` | Determines the mount point and label key. |
| `headingId` | `'page-heading'` | `PAGE_HEADING_ID`; present on all three surfaces and used as the focus target. |
| `active` | boolean | Catalog category and Saved always active; Search active only when `activeQuery.validity === 'valid'`. |
| `backToTopLabelKey` | string | `catalog.actions.backToTop`, `search.actions.backToTop`, or `saved.actions.backToTop`. |

## BackToTopVisibility

The scalar threshold state for the three incremental surfaces.

| Field | Type | Rules |
|---|---|---|
| `scrollY` | number | Current vertical scroll offset. |
| `viewportHeight` | number | `window.innerHeight` at evaluation time. |
| `visible` | derived boolean | `scrollY >= viewportHeight`; false at the top and below one viewport; deterministic at the boundary. |
| `reducedMotion` | browser preference | Read by the button, not the hook; `'auto'` scroll when reduced motion is set, otherwise `'smooth'`. |

## State transitions

| From | Event | To |
|---|---|---|
| Saved entry rendered, not saved in current collection | load | current control `isSaved=false`, icon outline, label "Add ..." |
| Saved entry rendered, saved in current collection | load | current control `isSaved=true`, icon filled, pressed=true, label "Remove ... from <collection>" |
| control idle | activation | `pending=true`, disabled, `aria-busy`; duplicate activation ignored |
| control pending | mutation resolves | `pending=false`; `isSaved` reflects the result; exactly one announcement |
| control pending | mutation fails | `pending=false`; previous `isSaved`; exactly one failure announcement |
| entry removed from current collection | list updates | focus moves to next entry's current-collection control, or `page-heading` when empty; one announcement |
| below one viewport | scroll/resize crosses threshold upward | back-to-top visible (one instance) |
| at/above one viewport | scroll/resize crosses threshold downward | back-to-top hidden |
| back-to-top visible | activation | page returns to top; focus moves to `page-heading`; control hides; address/history unchanged |
| Search guidance shown | any scroll | back-to-top not rendered |

## Invariants

- Exactly one back-to-top control is mounted per incremental page.
- The back-to-top control is hidden below one viewport of scroll and at the top.
- Back-to-top is never rendered during Search guidance, on Home, on Settings, or on the Browse landing beyond Feature 013's rule.
- The one-viewport rule never applies to Browse or detail, which keep the pinned-navigation rule.
- Each Saved entry group owns one announcement source; an interaction produces exactly one announcement.
- The current-collection control is always present; the other-collection control is absent for unreadable entries.
- Membership data, storage format, recovery, capability gating, counts, batch size, query keys, ranking, and provider behavior are unchanged.
- No save control is added to catalog, discovery, or search result cards.
