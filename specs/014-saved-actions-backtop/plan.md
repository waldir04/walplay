# Implementation Plan: Saved Actions and Back-to-Top

**Branch**: `feat/014-saved-actions-backtop` | **Date**: 2026-12-07 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/014-saved-actions-backtop/spec.md`

## Summary

Replace the two text membership buttons on each Saved entry with the circular, icon-only bookmark/heart controls already used on the title detail page, reusing the existing saved-title hook and storage behavior. Equalize the bulk destructive buttons at mobile widths. Add the existing floating back-to-top control to the three incremental list surfaces (catalog category pages, valid search results, Saved) behind a one-viewport scroll threshold, distinct from the Browse/detail pinned-navigation rule. No data, storage, route, provider, or backend change is introduced; the work is presentation, focus management, and layout.

## Technical Context

**Language/Version**: TypeScript ~5.9, React 19, Vite 7, Tailwind CSS v4

**Primary Dependencies**: React, React Router 7, react-i18next, TanStack Query (no new dependency)

**Storage**: N/A — presentation-only; the existing saved-title store, key, version, and recovery are unchanged

**Testing**: Vitest 3, React Testing Library, vitest-axe, jsdom; manual real-browser checks for fixed positioning, equal rendered widths, hit areas, tooltips, touch, and zoom

**Target Platform**: Modern evergreen browsers; responsive at 360, 768, 1024, and 1440 CSS px and 200% zoom

**Project Type**: Web application (single frontend, Feature-Sliced Design)

**Performance Goals**: No new network request or dependency; the threshold listener is rAF-coalesced and writes state only when the boolean changes; membership state continues to come from the existing `useSavedTitleControls` hook

**Constraints**: No page-level horizontal scrolling; WCAG 2.2 AA; reduced motion respected; one page-level `h1`; exactly one live region per Saved entry group; 44×44 CSS px interactive targets; no keyboard trap or focus theft

**Scale/Scope**: Saved Watchlist and Favorites entries; catalog category pages (movies/tv-shows × popular/top-rated), search results, and Saved

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Result |
|---|---|---|
| I. Clean Code, SOLID, and Simplicity | Reuses the existing icon control and saved-title hook; adds one small shared visibility hook and one prop extension instead of a second control or membership model. | PASS |
| II. Strict TypeScript and Type Safety | No `any`; new props are explicitly typed; the existing discriminated `CircleIconControl` union is extended without unsafe assertions. | PASS |
| III. Frontend Architecture: Feature-Sliced Design | `CircleIconControl` and the threshold hook stay in `shared`; the feature widget composes them; pages import downward only; no widget-to-widget import. | PASS |
| IV. Frontend Function Syntax: Arrow Functions | All new components, hooks, handlers, and helpers use arrow functions. | PASS |
| VI. React Component Design and Reusability | The detail-page icon control is reused, not forked; the announcement and ref seams are explicit optional props; presentation stays separate from the membership hook. | PASS |
| VII. Styling, Design Tokens, and Visual Consistency | Uses existing semantic tokens, the existing circular-control treatment, and Tailwind responsive classes at the existing `sm` breakpoint; no inline styles or new tokens. | PASS |
| VIII. Testing, Quality Assurance, and Zero-Warning Policy | Updates existing Saved tests and adds threshold, layout, announcement, and ref-focus coverage; `lint`, `typecheck`, `test`, `build` must pass with no unexpected warnings. | PASS |
| IX. Performance and Resource Efficiency | One lightweight listener set per incremental page; state written only on change; no new rendering of the control until the threshold is crossed. | PASS |
| X. Scalability, Resilience, and Fault Isolation | Missing heading targets are tolerated; visibility is independent per page; a membership failure keeps the existing hook behavior. | PASS |
| XII. Constants, Hardcoded Values, and Configuration Management | The one-viewport threshold is a named shared rule, not a scattered magic number; no new breakpoint. | PASS |
| XIV. Accessibility and Inclusive Design | Accessible names carry action, title, and collection; tooltips are localized; pressed/busy states are exposed; single announcement; focus after removal; 44×44 targets; visible focus; reduced motion. Spec's Principle XIV alignment note is satisfied; no icon-only semantic reliance. | PASS |
| XV. Internationalization and Localization | Reuses collection-aware action keys; adds localized `search.actions.backToTop` and `saved.actions.backToTop` in English and Spanish; retires the generic Saved removal name from these controls. | PASS |
| XVI. Documentation and Technical Communication | Plan, research, data model, contracts, and quickstart record the reuse boundary and the two distinct visibility rules. | PASS |
| XVIII. Frontend Server State and Async UX | No server-state change; membership and pending state remain owned by the existing hook; no fetching added to `shared`. | PASS |
| XIX. Data Integrity and Persistence with Prisma | Not applicable: no persistence, schema, migration, or Prisma change. | N/A |
| XX. External Integrations and Content Providers | Not applicable: no provider, credential, request, or attribution change. | N/A |
| XXI. Technology Stack Governance and Dependency Discipline | No new runtime or development dependency; approved stack unchanged. | PASS |

No violations; Complexity Tracking is empty. No new ADR is required: the icon-only membership control satisfies Principle XIV through a localized tooltip, an accessible name containing title and collection, a pressed state, and a single live announcement. If governance review disagrees, an exception/ADR must be approved before implementation.

## Project Structure

### Documentation (this feature)

```text
specs/014-saved-actions-backtop/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── saved-membership-actions-contract.md
│   ├── bulk-actions-layout-contract.md
│   └── back-to-top-contract.md
└── tasks.md              # created by /speckit.tasks
```

### Source Code (repository root)

```text
frontend/src/
├── shared/
│   ├── lib/
│   │   ├── useBackToTopVisibility.ts          # new: one-viewport scroll threshold
│   │   └── domIds.ts                          # existing PAGE_HEADING_ID (unchanged)
│   └── ui/
│       ├── CircleIconControl.tsx              # forward optional button ref
│       ├── BackToTopButton.tsx                # unchanged
│       └── index.ts                           # exports (unchanged unless hook re-exported)
├── features/toggle-saved-title/
│   ├── model/useSavedTitleControls.ts         # unchanged
│   └── ui/
│       ├── SaveToListIconControl.tsx          # optional onAnnounce, controlRef, onBeforeToggle
│       ├── SaveToListIconControl.test.tsx
│       ├── SavedEntryActions.tsx              # two icon controls; one announcement source
│       └── SavedEntryActions.test.tsx
├── widgets/saved-collection/ui/
│   ├── SavedCollectionManage.tsx              # equal-width mobile bulk buttons
│   ├── SavedCollectionManage.test.tsx
│   ├── SavedEntryList.tsx                     # unchanged focus-after-removal plumbing
│   └── SavedEntryCard.tsx                     # passes ref/showOther (unchanged API)
├── pages/catalog-category/ui/
│   ├── CatalogCategoryPage.tsx                # mount threshold + back-to-top
│   └── CatalogCategoryPage.test.tsx           # extend
├── pages/search/ui/
│   ├── SearchPage.tsx                         # mount threshold; render only valid-query branch
│   └── SearchPage.*.test.tsx                  # extend relevant
├── pages/saved/ui/
│   ├── SavedPage.tsx                          # mount threshold + back-to-top
│   └── SavedPage.*.test.tsx                   # extend keyboard/a11y/locale/scope
└── shared/i18n/resources/
    ├── en.json                                # add search/saved backToTop; retire generic remove
    └── es.json                                # same in Spanish
```

**Structure Decision**: Keep the single frontend and the FSD layers. The threshold hook belongs in `shared/lib` as a reusable DOM-effect hook, mirroring `useSectionNavigation.ts`. The membership control stays in the `toggle-saved-title` feature because it owns the saved-title interaction; it reuses the existing `shared/ui/CircleIconControl`. Pages compose the back-to-top control, matching how Browse and detail already pass `visible` to `BackToTopButton`.

## Design

### Saved membership controls

`SaveToListIconControl` already presents one collection's membership as a circular icon button over `useSavedTitleControls`, with a localized tooltip, a title-and-collection accessible name, a filled icon, `aria-pressed`, `aria-busy`, disabled-while-busy, and its own live region. Reuse it for both directions on Saved entries.

New optional props:

```text
onAnnounce?: (message: string) => void   // forwarded to the hook; suppress local LiveRegion when set
controlRef?: Ref<HTMLButtonElement>      // forwarded to the underlying <button>
onBeforeToggle?: () => void              // invoked before toggle (focus bookkeeping)
```

`CircleIconControl` (button variant) gains `buttonRef?: Ref<HTMLButtonElement>`. Because the tooltip already uses a callback ref (`setAnchorRef`), the button `ref` merges `setAnchorRef` and `buttonRef` through a small local merge helper; the link variant is unchanged.

`SavedEntryActions`:

- Render the current-collection `SaveToListIconControl` (selected icon when saved) and, when `showOther`, the other-collection control.
- Pass `onBeforeToggle={onRemoveStart}` to the current control and `controlRef={removeButtonRef}` so `SavedEntryList` keeps its focus-after-removal map unchanged.
- Supply `onAnnounce` to both controls: the consumer callback when present, otherwise a local setter. Render exactly one `LiveRegion` in this component only when the consumer did not supply `onAnnounce`. This keeps a single announcement source per entry group and preserves the current child fallback behavior without duplicate announcements.
- Remove the two text `Button`s and the generic `saved.actions.a11y.remove` / `saved.actions.remove` usage. Accessible names and tooltips come from `SAVED_ACTION_KEYS`, which are already collection-aware (`removeFromWatchlist` / `removeFromFavorites`).
- Layout: `flex items-center gap-2`; unreadable entries keep `showOther={false}` from `SavedEntryCard`, so only current-collection removal appears.

Mapping (enforced by `SaveToListIconControl`): Watchlist → `BookmarkIcon`, Favorites → `HeartIcon`; `fill="currentColor"` when saved.

### Bulk destructive layout

In `SavedCollectionManage`, replace the wrapping row with an equal-width, stacked-below-`sm` layout for every branch (initial pair, collection-confirm, all-confirm):

```text
container: flex flex-col gap-2 sm:flex-row
button:    w-full sm:w-auto
```

Full width below the existing `sm` breakpoint makes both buttons equal and spanning; at/above `sm` they return to a row. Copy, order, two-step confirmation, cancel behavior, deletion, and announcements are untouched.

### Back-to-top on incremental lists

Add `shared/lib/useBackToTopVisibility.ts`:

```text
visible = typeof window !== 'undefined' && window.scrollY >= window.innerHeight
```

- Recompute on `scroll` and `resize`; coalesce with `requestAnimationFrame`; write React state only when the boolean changes; remove listeners and cancel the frame on cleanup.
- This is a scalar one-viewport rule. It is distinct from `useSectionNavigation().isStuck`, which requires a pinned sticky navigation and remains the rule for Browse and detail.

Mount one `BackToTopButton` per page after the content, before page end, passing `focusTargetId={PAGE_HEADING_ID}` (the existing `page-heading` id is present on all three surfaces):

| Surface | Mount point | `labelKey` | Render gate |
|---|---|---|---|
| Catalog category (`/browse/{media}/popular\|top-rated`) | `CatalogCategoryPage` after attribution; hook called before the early return | `catalog.actions.backToTop` (existing) | Always mounted; `visible` from threshold |
| Search (`/search`) | `SearchPage`; hook called at top; button rendered inside the valid-query branch | `search.actions.backToTop` (new) | `activeQuery.validity === 'valid'` and threshold |
| Saved (`/saved/watchlist\|favorites`) | `SavedPage` after `SavedCollectionSection` | `saved.actions.backToTop` (new) | Always mounted; `visible` from threshold |

`BackToTopButton` already handles activation: `window.scrollTo({ top: 0, behavior })` with `'auto'` under reduced motion, focus to the target with `preventScroll`, and no address/history change. It is 44×44, fixed bottom-right, and unmounts when `visible` is false. Browse and detail keep their pinned-navigation gating exactly as today.

### Localization

Add in both locales:

- `search.actions.backToTop`: EN "Back to top", ES "Volver arriba"
- `saved.actions.backToTop`: EN "Back to top", ES "Volver arriba"

Reuse `catalog.actions.backToTop` for category pages. After the Saved entry refactor, remove the now-unused generic `saved.actions.remove` and `saved.actions.a11y.remove` entries from both locales (confirm no other reference remains).

### Preserved behavior

Membership mutation, persistence, capability gating, duplicate/already-present handling, failure and session-only announcements, recovery, counts, batch size, query keys, ranking, provider calls, title links, collection navigation, "Show more", storage notice, and all empty/loading/error/recovery copy stay unchanged. No save controls are added to catalog, discovery, or search result cards.

## Implementation Sequence

1. Add `buttonRef` merging to `CircleIconControl` (button variant only).
2. Extend `SaveToListIconControl` with `onAnnounce`, `controlRef`, and `onBeforeToggle`; suppress its local `LiveRegion` when `onAnnounce` is supplied.
3. Rewrite `SavedEntryActions` to render the two icon controls, own the single announcement fallback, pass the removal ref, and retire generic text/key usage.
4. Update `SavedCollectionManage` container and button classes for equal-width mobile stacking in all three states.
5. Add `shared/lib/useBackToTopVisibility.ts`.
6. Mount the threshold and `BackToTopButton` in `CatalogCategoryPage`, `SearchPage` (valid-query branch), and `SavedPage`.
7. Add the two locale keys in English and Spanish; remove the retired generic Saved removal keys.
8. Add and update tests (`SavedEntryActions`, `SavedCollectionManage`, `SavedPage.*`, `CatalogCategoryPage`, `SearchPage.*`, and a new hook test); run `lint`, `typecheck`, `test`, `build`.
9. Manual real-browser verification at 360, 768, 1024, and 1440 CSS px and 200% zoom.

## Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Two live regions announce the same mutation | `SaveToListIconControl` never renders its own region when `onAnnounce` is supplied; `SavedEntryActions` renders exactly one fallback region. Test both controls with a single `onAnnounce`. |
| Ref forwarding breaks the tooltip anchor | Merge `setAnchorRef` and `buttonRef` in one callback; keep the link variant untouched; cover with a focus-after-removal test. |
| After removal the current control's label flips to "Add", changing focus naming | Focus still targets the next entry's current-collection control (same icon position); the ref map is keyed by entry identity, so the target is stable. Test focus landing and the single announcement. |
| Bulk layout regresses desktop rows or confirmation flow | Change only container/button width classes; assert all three states and both collections; verify `sm` boundary manually. |
| Back-to-top flickers at the threshold | Compare `scrollY >= innerHeight`, coalesce with rAF, and update state only on change; cover exact-threshold and resize. |
| Search guidance shows the control | Render the button only inside the valid-query branch; hook may run unconditionally but never mounts the control in guidance. Test the guidance state. |
| Conflating the two visibility rules | Keep `isStuck` for Browse/detail; the new hook is a separate scalar; document both in the contract and test that Browse/detail are unchanged. |
| Floating control covers content at zoom/narrow widths | Existing fixed bottom-right placement and 44 px target; manual check at all required widths and 200% zoom. |
| Category page hook after an early return | Call the hook before the `parsed.kind !== 'category'` return. |

## Testing Plan

- `SaveToListIconControl.test.tsx`: optional `onAnnounce` suppresses the local region; `controlRef` reaches the button; `onBeforeToggle` fires before toggle; watchlist/favorites icon and pressed state.
- `SavedEntryActions.test.tsx`: two icon controls for readable/degraded entries; current-collection removal and other-collection add/remove; collection-aware accessible names and tooltips; pressed/busy; single announcement with `onAnnounce`; no other control for unreadable entries; no generic "Remove" name.
- `SavedEntryList`/`SavedPage.keyboard.test.tsx`: focus moves to the next entry's current-collection control or the page heading after removal; one announcement.
- `SavedCollectionManage.test.tsx`: equal-width full-width stacked classes in initial/collection-confirm/all-confirm for both collections; copy and confirmation unchanged.
- `shared/lib/useBackToTopVisibility.test.tsx` (new): hidden at top, visible at exactly one viewport, hidden again above, resize re-evaluation, listener cleanup, no state write when unchanged.
- `CatalogCategoryPage.test.tsx`, `SearchPage.*`, `SavedPage.*`: control absent below the threshold, one instance, activation scrolls to top and focuses the heading, address/history unchanged, reduced motion, Search guidance non-render, localized names (EN/ES), one `page-heading`.
- `SavedPage.a11y.test.tsx` and `.scope`/`.locale` variants: axe, 44 px classes, no card-level save controls on catalog/search, preserved data and copy.
- Manual: real browser at 360/768/1024/1440 and 200% zoom; fixed positioning, rendered equal widths, tooltip placement, touch, and reduced motion.

## Post-Design Constitution Re-Check

All gates remain PASS after design. The reuse boundary is downward-only; the saved-title hook and storage are untouched; the two visibility rules are documented and isolated; localization is externalized in English and Spanish; no dependency, data, provider, or backend change is introduced.

## Complexity Tracking

No violations. No complexity exceptions are required.
