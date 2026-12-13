---

description: "Task list for Saved Actions and Back-to-Top"
---

# Tasks: Saved Actions and Back-to-Top

**Input**: Design documents from `/specs/014-saved-actions-backtop/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Required. The specification's **Testing Expectations** section and plan.md **Testing Plan** explicitly enumerate tests to add and update, so test tasks are included. Write or update them before the matching implementation and confirm they fail first where practical.

**Organization**: Tasks are grouped by user story so each story is independently implementable and testable.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no incomplete-task dependency)
- **[Story]**: User story label (US1, US2, US3, US4)
- Every task names the exact file path it changes or verifies

## Path Conventions

Single frontend at `frontend/src/`. Layer paths follow Feature-Sliced Design (`shared`, `features`, `widgets`, `pages`, `entities`).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirm the branch, prerequisites, and pre-change baseline. No new dependency is introduced.

- [X] T001 Confirm branch `feat/014-saved-actions-backtop`, Node.js >= 22.12, installed `frontend/` dependencies, and that no new runtime or icon dependency is needed in `frontend/package.json`.
- [X] T002 Record the pre-change baseline by running `npm run lint`, `npm run typecheck`, `npm run test`, and `npm run build` from `frontend/`, saving the results for comparison.

---

## Phase 2: Foundational (Shared Primitives)

**Purpose**: Shared-layer seams and localization that US1 and US2 build on.

**⚠️ CRITICAL**: Complete before starting the user story phases.

- [X] T003 [P] Extend the `CircleIconControl` button variant with optional `buttonRef?: Ref<HTMLButtonElement>` and merge it with the existing tooltip `setAnchorRef` inside the `<button ref>` callback; leave the link variant byte-identical in `frontend/src/shared/ui/CircleIconControl.tsx`.
- [X] T004 [P] Add `useBackToTopVisibility` in `frontend/src/shared/lib/useBackToTopVisibility.ts` computing `visible = typeof window !== 'undefined' && window.scrollY >= window.innerHeight`, recomputed on `scroll` and `resize`, rAF-coalesced, writing React state only when the boolean changes, and removing listeners/cancelling the frame on cleanup.
- [X] T005 [P] Add `search.actions.backToTop` ("Back to top") and `saved.actions.backToTop` ("Back to top") under the existing `actions` objects in `frontend/src/shared/i18n/resources/en.json`.
- [X] T006 [P] Add `search.actions.backToTop` ("Volver arriba") and `saved.actions.backToTop` ("Volver arriba") under the existing `actions` objects in `frontend/src/shared/i18n/resources/es.json`.

**Checkpoint**: Shared ref seam, threshold hook, and both locale keys exist; stories can proceed.

---

## Phase 3: User Story 1 - Manage membership from a saved entry with icon controls (Priority: P1) 🎯 MVP

**Goal**: Replace the two text membership buttons on each readable/degraded Saved entry with the circular bookmark/heart controls, preserving one announcement and focus after removal.

**Independent Test**: With seeded Watchlist and Favorites entries, activate both controls per entry in both collections and verify membership, filled/pressed state, collection-aware tooltip and accessible name, busy/disabled state, exactly one announcement, focus after removal, unreadable = removal only.

### Tests for User Story 1

> Write or update these first and confirm they fail against the current text-button implementation.

- [X] T007 [P] [US1] Update `frontend/src/features/toggle-saved-title/ui/SaveToListIconControl.test.tsx`: `onAnnounce` suppresses the local `LiveRegion`; `controlRef` reaches the `<button>`; `onBeforeToggle` fires before the toggle; Watchlist→bookmark and Favorites→heart with `aria-pressed` and `aria-busy`.
- [X] T008 [P] [US1] Rewrite `frontend/src/features/toggle-saved-title/ui/SavedEntryActions.test.tsx` from text-button queries to icon controls: two controls for readable/degraded, current-only for unreadable, both add/remove directions, collection-aware names and tooltips, pressed/busy, exactly one announcement with `onAnnounce`, and no generic `saved.actions.remove` / `saved.actions.a11y.remove` naming.
- [X] T009 [P] [US1] Update `frontend/src/pages/saved/ui/SavedPage.keyboard.test.tsx` removal queries to the collection-aware accessible names and assert focus moves to the next entry's current-collection control, or `page-heading` when empty, with one announcement.

### Implementation for User Story 1

- [X] T010 [US1] Extend `SaveToListIconControl` in `frontend/src/features/toggle-saved-title/ui/SaveToListIconControl.tsx` with optional `onAnnounce?: (message: string) => void`, `controlRef?: Ref<HTMLButtonElement>`, and `onBeforeToggle?: () => void`; forward `controlRef` as `buttonRef`, wrap `onClick` to call `onBeforeToggle` then toggle, pass `onAnnounce` to `useSavedTitleControls`, and render the local `LiveRegion` only when `onAnnounce` is undefined.
- [X] T011 [US1] Rewrite `frontend/src/features/toggle-saved-title/ui/SavedEntryActions.tsx` to render the current-collection and (when `showOther`) other-collection `SaveToListIconControl` with `flex items-center gap-2`; pass `onBeforeToggle={onRemoveStart}` and `controlRef={removeButtonRef}` to the current control; supply one shared `announce` callback to both and render exactly one fallback `LiveRegion` only when `onAnnounce` is undefined; delete the two text `Button`s and the generic removal key usage.
- [X] T012 [P] [US1] Remove the now-unused `saved.actions.remove` and `saved.actions.a11y.remove` entries from `frontend/src/shared/i18n/resources/en.json` after confirming no remaining reference.
- [X] T013 [P] [US1] Remove the now-unused `saved.actions.remove` and `saved.actions.a11y.remove` entries from `frontend/src/shared/i18n/resources/es.json` after T012 confirms no other reference.

**Checkpoint**: Saved entries show icon-only membership controls with one announcement and preserved focus-after-removal. US1 is shippable as the MVP.

---

## Phase 4: User Story 2 - Return to the top of a long list (Priority: P2)

**Goal**: Mount exactly one floating back-to-top control on catalog category pages, valid search results, and Saved, gated by the one-viewport threshold.

**Independent Test**: On each of the three surfaces, scroll just below and at/above one viewport, verify show/hide, pointer and keyboard activation, top position, heading focus, unchanged address/history, reduced motion, and that Search guidance never renders the control.

### Tests for User Story 2

- [X] T014 [P] [US2] Add `frontend/src/shared/lib/useBackToTopVisibility.test.tsx`: hidden at top, visible at exactly one viewport (`scrollY >= innerHeight`), hidden again above, resize re-evaluation, listener/frame cleanup, and no state write when the boolean is unchanged.
- [X] T015 [P] [US2] Extend `frontend/src/pages/catalog-category/ui/CatalogCategoryPage.test.tsx`: control absent below one viewport and exactly one instance at/above it; activation scrolls to top and focuses `page-heading` with `preventScroll`; address/history unchanged; reduced motion uses `behavior: 'auto'`.
- [X] T016 [P] [US2] Extend `frontend/src/pages/search/ui/SearchPage.states.integration.test.tsx` and `frontend/src/pages/search/ui/SearchPage.i18n.test.tsx`: not rendered during guidance (`activeQuery.validity !== 'valid'`), exactly one instance for a valid query at threshold, activation/focus behavior, and localized `search.actions.backToTop`.
- [X] T017 [P] [US2] Extend `frontend/src/pages/saved/ui/SavedPage.test.tsx` and `frontend/src/pages/saved/ui/SavedPage.locale.test.tsx`: threshold show/hide, exactly one instance, activation and heading focus, unchanged address/history, and localized `saved.actions.backToTop` in EN/ES.

### Implementation for User Story 2

- [X] T018 [US2] In `frontend/src/pages/catalog-category/ui/CatalogCategoryPage.tsx`, call `useBackToTopVisibility()` before the `parsed.kind !== 'category'` early return (rules of hooks) and render one `BackToTopButton` with `visible`, `labelKey="catalog.actions.backToTop"`, and `focusTargetId={PAGE_HEADING_ID}` after `<ProviderAttribution />`.
- [X] T019 [US2] In `frontend/src/pages/search/ui/SearchPage.tsx`, call `useBackToTopVisibility()` at the top level and render one `BackToTopButton` with `labelKey="search.actions.backToTop"` and `focusTargetId={PAGE_HEADING_ID}` only inside the `activeQuery.validity === 'valid'` branch, so guidance never renders it.
- [X] T020 [US2] In `frontend/src/pages/saved/ui/SavedPage.tsx`, call `useBackToTopVisibility()` and mount one `BackToTopButton` with `labelKey="saved.actions.backToTop"` and `focusTargetId={PAGE_HEADING_ID}` after `SavedCollectionSection` (wrap the return in a fragment).

**Checkpoint**: Back-to-top works on all three incremental surfaces; Browse/Detail pinned rule untouched.

---

## Phase 5: User Story 3 - Destructive bulk actions are easy to target on mobile (Priority: P2)

**Goal**: Make the two bulk destructive buttons equal width, full width, and stacked below `sm`, for the initial and both confirmation states, while preserving copy and the two-step flow.

**Independent Test**: Below and at/above `sm`, in both collections, open initial, collection-confirm, and all-confirm states and verify equal spanning widths below `sm`, row layout at/above `sm`, and unchanged copy/order/confirmation/deletion.

### Tests for User Story 3

- [X] T021 [P] [US3] Extend `frontend/src/widgets/saved-collection/ui/SavedCollectionManage.test.tsx` to assert the container class string `flex flex-col gap-2 sm:flex-row` and every action button class `w-full sm:w-auto` in the initial, collection-confirm, and all-confirm states for both collections, plus unchanged copy, order, confirmation, and deletion.

### Implementation for User Story 3

- [X] T022 [US3] In `frontend/src/widgets/saved-collection/ui/SavedCollectionManage.tsx`, change the action container to `flex flex-col gap-2 sm:flex-row` and add `w-full sm:w-auto` to each `Button` in all three branches (initial pair, collection-confirm pair, all-confirm pair); leave handlers, copy, and `<LiveRegion>` unchanged.

**Checkpoint**: Bulk destructive pair shares equal full-width stacked layout below `sm` in every state and collection.

---

## Phase 6: User Story 4 - Use both changes with keyboard, screen reader, zoom, and either language (Priority: P3)

**Goal**: Prove accessibility, localization, and responsive obligations for the membership controls, bulk actions, and back-to-top control across both languages and required widths.

**Independent Test**: Exercise both surfaces by keyboard only, with a screen reader, at 360/768/1024/1440 CSS px and 200% zoom, in English and Spanish, with reduced motion, and run axe suites.

### Tests for User Story 4

- [X] T023 [P] [US4] Update `frontend/src/pages/saved/ui/SavedPage.a11y.test.tsx` to cover axe with the icon controls, 44×44 target classes on each membership control and back-to-top, logical tab order with visible focus, and no focus theft on appear or state change.
- [X] T024 [P] [US4] Update `frontend/src/pages/saved/ui/SavedPage.locale.test.tsx` and `frontend/src/pages/saved/ui/SavedPage.scope.test.tsx` for EN/ES collection-aware names and tooltips, `saved.actions.backToTop`, zero raw keys, preserved copy/navigation/"Show more"/storage notice, and no save controls on catalog/search/discovery cards.
- [X] T025 [P] [US4] Update `frontend/src/pages/catalog-category/ui/CatalogCategoryPage.a11y.test.tsx` and `frontend/src/pages/search/ui/SearchPage.i18n.test.tsx` for a single 44×44 back-to-top with localized names, axe-clean state, and no page-level horizontal overflow classes.
- [X] T026 [US4] Extend `frontend/src/pages/saved/ui/SavedPage.keyboard.test.tsx` and `frontend/src/pages/saved/ui/SavedPage.responsive.test.tsx` for keyboard reachability of every membership and back-to-top control, unchanged one-page-level `h1`/landmarks, and responsiveness at the required widths/zoom; adjust the affected components in `frontend/src/features/toggle-saved-title/ui/` or `frontend/src/shared/ui/` only if an assertion exposes a gap.

**Checkpoint**: Accessibility, localization, and responsive obligations are covered by automated checks (manual checks remain in Polish).

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Repository-wide validation and evidence.

- [X] T027 [P] Run the full gate from `frontend/`: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`; require zero failures and no unexpected `console.warn` / `console.error` from `frontend/src/`.
- [X] T028 [P] Perform the manual real-browser checks in `specs/014-saved-actions-backtop/quickstart.md` at 360, 768, 1024, and 1440 CSS px and 200% zoom, in English and Spanish, with reduced motion.
- [X] T029 [P] Capture screenshots/recordings for both Saved collections with icon controls, the manage area at mobile/desktop in initial and confirmation states, and back-to-top on category, valid search, and Saved.
- [X] T030 Final regression sweep: confirm no references remain to `saved.actions.remove` / `saved.actions.a11y.remove`, Browse landing and title detail keep their pinned-navigation back-to-top rule in `frontend/src/pages/browse/ui/BrowsePage.tsx` and `frontend/src/widgets/title-detail/ui/TitleDetailView.tsx`, and `BackToTopButton` behavior in `frontend/src/shared/ui/BackToTopButton.tsx` is unchanged.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies.
- **Foundational (Phase 2)**: Depends on Setup; shared primitives block US1 and US2 work.
- **User Stories (Phases 3–6)**: All depend on Foundational. US1, US2, and US3 are mutually independent and can run in parallel; US4 validates the combined result and depends on US1+US2+US3.
- **Polish (Phase 7)**: Depends on all desired stories.

### User Story Dependencies

- **US1 (P1)**: Needs T003 (button ref). No dependency on US2/US3.
- **US2 (P2)**: Needs T004, T005, T006. No dependency on US1/US3.
- **US3 (P2)**: Independent of Foundational primitives; needs only its own test/implementation pair.
- **US4 (P3)**: Depends on US1, US2, US3 being implemented.

### Within Each Story

- Tests are written/updated first and expected to fail before implementation.
- Shared seams before composed components (T010 before T011).
- Implementation before the page-level focus/keyboard assertions that consume it.
- Locale-key retirement (T012/T013) only after the generic key usage is removed in T011.

### Parallel Opportunities

- Setup: T001 and T002 can run together after branch confirmation.
- Foundational: T003, T004, T005, T006 are independent files.
- US1: tests T007, T008, T009 in parallel; then T010 → T011; T012 and T013 in parallel after T011.
- US2: tests T014–T017 in parallel; implementations T018, T019, T020 are independent files.
- US3: T021 then T022.
- US4: T023, T024, T025 in parallel; T026 aggregates.
- Polish: T027, T028, T029 in parallel; T030 last.

---

## Parallel Example: User Story 1

```bash
# Tests first (different files):
Task: "Update SaveToListIconControl.test.tsx"          # T007
Task: "Rewrite SavedEntryActions.test.tsx"             # T008
Task: "Update SavedPage.keyboard.test.tsx"             # T009

# Then implementation:
Task: "Extend SaveToListIconControl.tsx"               # T010
Task: "Rewrite SavedEntryActions.tsx"                  # T011
```

## Parallel Example: User Story 2

```bash
# All new/extended tests (different files):
Task: "Add useBackToTopVisibility.test.tsx"            # T014
Task: "Extend CatalogCategoryPage.test.tsx"            # T015
Task: "Extend SearchPage.states.integration.test.tsx"  # T016
Task: "Extend SavedPage.test.tsx / .locale.test.tsx"   # T017

# Independent page mounts:
Task: "Mount back-to-top in CatalogCategoryPage.tsx"   # T018
Task: "Mount back-to-top in SearchPage.tsx"            # T019
Task: "Mount back-to-top in SavedPage.tsx"             # T020
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Complete Phase 1: Setup.
2. Complete Phase 2: Foundational (T003–T006).
3. Complete Phase 3: US1 (T007–T013).
4. **STOP and VALIDATE**: run the US1 targeted tests and the Saved keyboard/a11y suites, then demo.

### Incremental Delivery

1. Setup + Foundational → shared ref seam, threshold hook, locale keys ready.
2. US1 → icon membership controls (MVP) → validate and demo.
3. US2 → back-to-top on the three incremental surfaces → validate.
4. US3 → equal-width bulk actions → validate.
5. US4 → accessibility/localization/responsive coverage → validate.
6. Polish → full gates, manual browser checks, evidence.

### Parallel Team Strategy

1. Team completes Setup + Foundational.
2. Then in parallel: Developer A = US1, Developer B = US2, Developer C = US3.
3. US4 runs after A/B/C merge; Polish runs last.

---

## Notes

- `[P]` tasks touch different files and have no incomplete-task dependency.
- `[Story]` labels provide traceability to spec.md user stories.
- Do not change membership, storage, recovery, capability gating, counts, batch size, query keys, ranking, provider behavior, title links, collection navigation, "Show more", storage notice, or empty/loading/error/recovery copy.
- Keep the one-viewport threshold distinct from `useSectionNavigation().isStuck`; do not touch Browse/Detail back-to-top gating.
- jsdom cannot prove fixed positioning, rendered equal widths, hit-area dimensions, tooltip placement, touch, or zoom — those require the manual checks in T028/T029.
- Commit only after explicit user authorization, per `AGENTS.md`.
