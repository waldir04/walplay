# Tasks: Explore Section Navigation

**Input**: Design documents from `/specs/013-explore-section-navigation/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/section-navigation-contract.md

**Tests**: Required by the spec and by Principle VIII. Write or extend tests with each story and run the quality gates.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: US1..US5, or FOUND for foundational work

## Phase 1: Setup

- [x] T001 Confirm the current branch is `feat/013-explore-section-navigation` and the working tree contains no unrelated changes.
- [x] T002 [P] Add `catalog.navigation.label` to `frontend/src/shared/i18n/resources/en.json` ("Catalog sections on this page") and `frontend/src/shared/i18n/resources/es.json` ("Secciones del catálogo en esta página").

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Extract the reusable navigation without changing detail behavior.

- [x] T003 Create `frontend/src/shared/lib/useSectionNavigation.ts` as the generic hook `<T extends string>({ ids, fallbackId, order = ids, resetKey? })`, preserving the settle window, listeners, document-end clamp, ResizeObserver measurement, `scroll-margin-top` threshold, reduced motion, focus, and missing-target tolerance. Export `activateSection(id, options?)` and `prefersReducedMotion`.
- [x] T004 Add `order`-based nearest-section clamping and `resetKey`-based reset-to-first to the shared hook; do not change detail behavior when `order` is the canonical detail order and `resetKey` is omitted.
- [x] T005 [P] Create `frontend/src/shared/ui/SectionNav.tsx` with `SectionNavigationItem = { id: string; labelKey: string }`, props `items`, `activeId`, `onActivate`, `labelKey`, `minSections = 2`, `navRef`; reuse the existing sticky landmark, semantic list, horizontal strip, `aria-current="location"`, 44 px items, and reduced-motion classes. Export it from `frontend/src/shared/ui/index.ts`.
- [x] T006 Convert `frontend/src/widgets/title-detail/model/useSectionNavigation.ts` to a thin adapter calling the shared hook with `fallbackId: 'overview'` and `order: DETAIL_SECTION_IDS`; keep `activateDetailSection` and `detailSectionMotionPreference` as aliases and keep the public `SectionNavigation` type.
- [x] T007 Convert `frontend/src/widgets/title-detail/ui/SectionNav.tsx` to a thin adapter over the shared component, mapping `DetailSectionDescriptor` items and passing `labelKey="detail.navigation.label"`; keep the existing props and public exports.
- [x] T008 Add a stable target to `frontend/src/widgets/catalog-section-preview/ui/CatalogSectionPreview.tsx`: section `id={`catalog-section-${capability.id}`}`, `tabIndex={-1}`, `className="section-nav-target flex flex-col gap-3"`, heading id `${sectionId}-heading`, and `aria-labelledby` pointing at the heading. Keep visible headings, states, `See all`, retry, and attribution unchanged.
- [x] T009 Add `.section-nav-target { scroll-margin-top: calc(var(--section-nav-offset, 0px) + var(--spacing-section)); }` to `frontend/src/app/styles/index.css` without changing `.detail-section-target` or `--detail-nav-offset`.
- [x] T010 [P] Create `docs/adr/0010-contained-horizontal-scrolling-explore-section-navigation.md` extending ADR 0008 narrowly to the Explore navigation strip.
- [x] T011 Run the detail guardrails unchanged: `frontend/src/widgets/title-detail/model/useSectionNavigation.test.tsx`, `frontend/src/widgets/title-detail/ui/SectionNav.test.tsx`, and `frontend/src/pages/title-detail/ui/TitleDetailPage.navigation.test.tsx`.

**Checkpoint**: The shared navigation exists, detail behavior is unchanged, and section targets are stable.

---

## Phase 3: User Story 1 — Jump to a section (Priority: P1) 🎯 MVP

**Goal**: A labeled sticky navigation on the Browse landing jumps to each rendered section without changing the address or history.

**Independent Test**: Open `/browse/movies` with at least two sections; activate every item; verify target, heading clearance, focus, and unchanged address/history.

- [x] T012 [US1] In `frontend/src/pages/browse/ui/BrowsePage.tsx`, call the shared hook with the rendered section ids, first id as fallback, ids as order, and `resetKey: mediaType`; set `--section-nav-offset` from `navHeight` on the landing wrapper.
- [x] T013 [US1] Render `SectionNav` after the page header and before the section list, with items from `supportedSections` using `SECTION_LABEL_KEYS` and `labelKey="catalog.navigation.label"`, only when the navigation is visible.
- [x] T014 [US1] Add `frontend/src/pages/browse/ui/BrowsePage.sections.test.tsx` covering: one labelled landmark, one item per rendered section in provider order, exactly one current item, activation reaches the matching section id, focus moves, `scrollIntoView({ block: 'start' })` is called, the address/hash is unchanged, and history length is unchanged.
- [x] T015 [US1] In the same test file, verify a narrow-width item list uses the contained horizontal classes and no menu/dialog role.

**Checkpoint**: Jump navigation works on the landing.

---

## Phase 4: User Story 2 — Know the current section (Priority: P1)

**Goal**: Exactly one current item follows the section in view, with no jitter, no stale end state, and no per-frame announcements.

**Independent Test**: Scroll from top to bottom; verify one current item at each settled position and the last item current at the document end.

- [x] T016 [US2] Add shared-hook tests in `frontend/src/shared/lib/useSectionNavigation.test.tsx` for `order`-based nearest clamping and `resetKey` reset-to-first, mirroring the existing detail harness.
- [x] T017 [US2] In `BrowsePage.sections.test.tsx`, verify the first section is current initially, scrolling updates the current item, the last section becomes current at the simulated document end, and a resize/re-measure keeps the active item coherent.

**Checkpoint**: Current-section tracking is trustworthy.

---

## Phase 5: User Story 3 — Navigation reflects the page (Priority: P2)

**Goal**: Items exist only for rendered sections; unsupported sections are omitted; the navigation hides below two sections, while capabilities load/fail, and on the all-failed page error; loading/empty/inline-error sections keep their items.

**Independent Test**: Render supported, unsupported, loading, empty, inline-error, fewer-than-two, capabilities-error, and all-failed cases.

- [x] T018 [US3] In `BrowsePage.sections.test.tsx`, verify unsupported sections are omitted and only the active media type's sections appear.
- [x] T019 [US3] Verify the navigation is absent with fewer than two rendered sections and while capabilities are pending or failed.
- [x] T020 [US3] Verify the navigation is absent when all sections fail and the page-level error is shown, and that no item points to a missing target.
- [x] T021 [US3] Verify loading, empty, and inline-error sections each keep one item whose activation reaches the section container (the empty state and inline retry remain), and that activating a failed section does not retry unrelated sections.

**Checkpoint**: Item derivation matches the rendered page.

---

## Phase 6: User Story 4 — Media switch resets (Priority: P2)

**Goal**: Switching media type updates items and resets the current section to the first rendered section without stale state.

**Independent Test**: Switch Movies ↔ TV shows repeatedly, including with different supported sets, and verify items and current reset.

- [x] T022 [US4] In `BrowsePage.sections.test.tsx`, switch media type using the existing switch links and verify the items reflect the new type and the first rendered section is current.
- [x] T023 [US4] Verify a switch to a media type with fewer than two supported sections hides the navigation.
- [x] T024 [US4] Verify rapid switching settles on the final type's items and current section with no stale current item.

**Checkpoint**: Media switching cannot leave stale navigation state.

---

## Phase 7: User Story 5 — Accessibility, responsiveness, localization (Priority: P2)

**Goal**: Keyboard, screen-reader, zoom, narrow-width, reduced-motion, and EN/ES use all work.

**Independent Test**: Keyboard journey, axe, EN/ES render, and manual real-browser checks at 360/768/1024/1440 and 200% zoom.

- [x] T025 [US5] Extend `frontend/src/pages/browse/ui/BrowsePage.a11y.test.tsx` so axe runs with the navigation present, the page still has one h1, and the in-page landmark name is distinct from the primary navigation.
- [x] T026 [US5] Add assertions for semantic list items, 44 px item classes, visible focus classes, no menu/dialog role, and no focus theft on load.
- [x] T027 [US5] Verify English and Spanish labels and landmark name render with no raw keys, and long Spanish labels do not break the layout contract.
- [ ] T028 [P] [US5] Execute the manual real-browser checks in `quickstart.md` sections 7–8; record page `scrollWidth` vs `innerWidth` at each width and at 200% zoom, including the floating return-to-top control. (Not run in this session; requires a real browser.)

**Checkpoint**: Accessibility, localization, and responsive obligations are met.

---

## Phase 7b: User Story 6 — Return to top (Priority: P3)

**Goal**: Show a floating return-to-top control once the sticky navigation is pinned, and hide it at the top or when the navigation is absent.

**Independent Test**: Scroll until the navigation pins, activate the control by pointer and keyboard, verify the page returns to the top, focus moves to the page heading, the address/history are unchanged, and the control hides.

- [x] T035 [US6] Expose `isStuck` from `frontend/src/shared/lib/useSectionNavigation.ts`, derived from `window.scrollY > 0` and the measured navigation top during the existing scroll pass, updating state only on change.
- [x] T036 [P] [US6] Add `frontend/src/shared/ui/icons/ArrowUpIcon.tsx` and `frontend/src/shared/ui/BackToTopButton.tsx`; export both from `frontend/src/shared/ui/index.ts`.
- [x] T037 [US6] Add `catalog.actions.backToTop` in EN/ES and render `BackToTopButton` after the page content in `frontend/src/pages/browse/ui/BrowsePage.tsx`, gated by navigation visibility, focusing `PAGE_HEADING_ID`.
- [x] T038 [P] [US6] Add `frontend/src/shared/ui/BackToTopButton.test.tsx` for hidden, smooth scroll plus heading focus, reduced motion, and localized name.
- [x] T039 [US6] Add Browse integration coverage for visibility while pinned, activation, focus, hiding at the top, and hiding when the navigation is absent.
- [x] T042 [US6] Add `detail.actions.backToTop` in EN/ES and render the same `BackToTopButton` in `frontend/src/widgets/title-detail/ui/TitleDetailView.tsx` after the last section, gated by `DETAIL_NAVIGATION_MIN_SECTIONS`, focusing `PAGE_HEADING_ID`.
- [x] T043 [US6] Extend `frontend/src/pages/title-detail/ui/TitleDetailPage.navigation.test.tsx` with detail back-to-top visibility, activation, focus, and hiding coverage.
- [ ] T040 [US6] Manually verify the floating control at 360/768/1024/1440 CSS px and 200% zoom on both Browse and detail, including position, overlap, and reduced motion. (Not run in this session; requires a real browser.)

## Phase 7c: Copy refinement — visible See all label

- [x] T041 Add `catalog.actions.seeAllVisible` in EN/ES, use it for the visible `See all` link text in `CatalogSectionPreview`, keep `catalog.actions.seeAll` as the section-specific accessible name, update the Feature 002 i18n contract, and update the affected label assertions.

## Phase 8: Polish and Quality Gates

- [x] T029 [P] Review the diff for scope creep: no routes, data, provider calls, backend, storage, recommendation, or personalization changes; detail behavior unchanged.
- [x] T030 Run `cd frontend && npm run lint`.
- [x] T031 Run `cd frontend && npm run typecheck`.
- [x] T032 Run `cd frontend && npm run test` and confirm zero failures and zero unexpected warnings.
- [x] T033 Run `cd frontend && npm run build`.
- [x] T034 Confirm the spec, plan, tasks, contract, quickstart, and ADR match the implemented behavior.

---

## Dependencies & Execution Order

- Phase 1 → Phase 2 → Phases 3–7, 7b, and 7c → Phase 8.
- T003 and T004 are sequential; T005 can run in parallel with T003/T004 once the item shape is agreed.
- T006/T007 depend on T003–T005; T011 depends on T006/T007.
- T008/T009 are independent of T006/T007 and can run in parallel.
- Browse integration (T012–T013) depends on T003–T009.
- T042 depends on T035/T036; T043 depends on T042.
- Test tasks within a story run after the implementation they cover.
- Phase 8 depends on all desired stories.

## Parallel Opportunities

- T002, T005, T010 can run in parallel with the hook extraction.
- T009 can run alongside T008.
- Manual checks (T028 and T040) can run after T013 and T037 while automated tests are being finalized.

## Implementation Strategy

MVP: Phases 1–3 deliver a working jump navigation. Phases 4–7 harden tracking, states, media switching, and accessibility. Phase 8 proves the constitutional gates. Do not commit without explicit authorization.
