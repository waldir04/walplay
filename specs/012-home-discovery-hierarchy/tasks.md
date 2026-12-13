---

description: "Task list for Home Discovery Hierarchy"
---

# Tasks: Home Discovery Hierarchy

**Input**: Design documents from `/specs/012-home-discovery-hierarchy/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: The specification and plan explicitly require updating the existing Home and recommendation-area suites and adding focused coverage for modal focus management, state-dependent link visibility, disabled composition, and localization. Test tasks are therefore included and MUST be written/updated first so they fail before implementation.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

- Web application: frontend-only change under `frontend/src/`
- Feature documentation: `specs/012-home-discovery-hierarchy/`
- Paths below are repository-relative.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirm the feature needs no new project scaffolding, dependency, or configuration.

- [X] T001 [P] Confirm the existing frontend scripts remain unchanged and no new runtime or development dependency is required in `frontend/package.json` (`lint`, `typecheck`, `test`, `build` already cover this feature).
- [X] T002 [P] Confirm the reused flag and route helper need no edits: `recommendationsEnabled` in `frontend/src/shared/config/env.ts` and `categoryPath` in `frontend/src/entities/catalog/model/catalogSection.ts`.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core composition ownership and shared copy that MUST be in place before any user story can be implemented.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T003 [P] Recompose `frontend/src/pages/home/ui/HomePage.tsx` so it reads `getAppConfig().recommendationsEnabled` exactly once; keep one `h1` (`PAGE_HEADING_ID`) and the `app.tagline`; when enabled render `<RecommendationArea />` immediately after the page header with no `Start browsing` card between; when disabled render the existing full `Start browsing` section (`home.browse.*`) linking to `/browse`; retain the compact header spacing tokens.
- [X] T004 [P] Remove the internal `getAppConfig()` guard from `frontend/src/widgets/recommendation-area/ui/RecommendationArea.tsx` so the region always renders its content and the page owns gating; keep the query, state derivation, retry, announcements, and attribution unchanged.
- [X] T005 [P] In `frontend/src/shared/i18n/resources/en.json`, add `recommendations.section.popular.seeAll` ("See all"), `recommendations.explanation.triggerLabel` ("How recommendations work"), `recommendations.explanation.dialogDescription` ("How these titles are chosen and what data Walplay uses."), and `recommendations.explanation.close` ("Close the explanation"); remove `recommendations.area.heading` and `recommendations.area.description`.
- [X] T006 [P] Mirror the exact additions and removals in `frontend/src/shared/i18n/resources/es.json` using the Spanish values from `specs/012-home-discovery-hierarchy/contracts/i18n-resources.md` ("Ver todos", "Cómo funcionan las recomendaciones", "Cómo se eligen estos títulos y qué datos usa Walplay.", "Cerrar la explicación").
- [X] T007 Update `frontend/src/shared/i18n/recommendationResources.test.ts` to assert the four new keys exist in both locales, the two removed keys are absent, `recommendations.section.accessibleName` still keeps `{{mediaType}}`, and every retained explanation body key is present and truthful in English and Spanish (depends on T005, T006).

**Checkpoint**: The page owns the flag branch and all copy exists; user story implementation can now begin.

---

## Phase 3: User Story 1 - Popular now is the first thing I see (Priority: P1) 🎯 MVP

**Goal**: After a compact page header, Home shows one recommendation region whose only section heading is an `h2` with visible text "Popular now" and an accessible name that includes the active media type, with the Movies / TV shows control in the section header.

**Independent Test**: Enable recommendations, open Home, and verify the first content block after the `h1` and tagline is the single "Popular now" labelled region, with exactly one content `h2`, no `h3`, no "Discover" copy, and the media-scope group inside the section header.

### Tests for User Story 1 (write first; they MUST fail before implementation) ⚠️

- [X] T008 [P] [US1] Update `frontend/src/pages/home/ui/HomePage.recommendations.test.tsx` to assert the enabled composition: one `h1` plus tagline, then the recommendation region, no `Start browsing` heading/card between them, no "Discover" text, and exactly one content `h2` while the explanation dialog is closed.
- [X] T009 [P] [US1] Update `frontend/src/widgets/recommendation-area/ui/RecommendationArea.test.tsx` to assert one labelled `<section>` named by its `h2`, visible heading text exactly "Popular now", accessible name "Popular now, Movies" / "Popular now, TV shows", no `h3`, and a semantic card list.

### Implementation for User Story 1

- [X] T010 [US1] Rework the section header in `frontend/src/widgets/recommendation-area/ui/RecommendationArea.tsx`: render one `h2` with an `aria-hidden` visible span using `recommendations.section.popular.heading` plus an `sr-only` span using `recommendations.section.accessibleName` interpolated with the media-type label from `RECOMMENDATION_MEDIA_SCOPE_LABEL_KEYS`; place `RecommendationMediaScope` and `RecommendationExplanation` in the header; remove the `recommendations.area.heading`/description block; keep `aria-labelledby={headingId}`, `aria-busy` for loading/retrying, and the live region.
- [X] T011 [US1] Update `frontend/src/widgets/recommendation-area/ui/RecommendationSection.tsx` to remove its own `<section>` and `h3` heading (including its `useId`/`aria-labelledby`), returning the ready body (basis label, stale label/time, `CatalogGrid`) and the empty panel directly; keep the existing empty copy, Browse/Search actions, semantic list label, and text classes.
- [X] T012 [P] [US1] Update `frontend/src/widgets/recommendation-area/ui/RecommendationArea.a11y.test.tsx` for the single named region, one content `h2`, no `h3`, the scope group inside the header, and zero axe violations in ready, loading, empty, and error.
- [X] T013 [P] [US1] Update `frontend/src/widgets/recommendation-area/ui/RecommendationArea.scope.test.tsx` and `frontend/src/widgets/recommendation-area/ui/RecommendationArea.mediaScope.test.tsx` for the scope control in the section header, the heading accessible name changing with scope, focus staying on the activated control, and the existing refetch behavior.
- [X] T014 [P] [US1] Update `frontend/src/widgets/recommendation-area/ui/RecommendationArea.responsive.test.tsx` so the new section header wraps at 360, 768, 1024, and 1440 CSS px and at 200% zoom without horizontal page scrolling, with all header controls operable.
- [X] T015 [P] [US1] Update `frontend/src/widgets/recommendation-area/ui/RecommendationArea.announcements.test.tsx`, `frontend/src/widgets/recommendation-area/ui/RecommendationArea.exclusions.test.tsx`, `frontend/src/widgets/recommendation-area/ui/RecommendationArea.empty.test.tsx`, and `frontend/src/widgets/recommendation-area/ui/RecommendationArea.error.test.tsx` to drop assumptions about the removed area heading/description and to assert the preserved announcements, saved-title exclusion, distinct empty/error copy, retry, and attribution.

**Checkpoint**: User Story 1 is fully functional and testable on its own.

---

## Phase 4: User Story 2 - I can still learn exactly how recommendations work (Priority: P1)

**Goal**: Exactly one circular information control next to the `h2` opens the complete existing explanation in the shared modal, in every state, with full focus management and localization.

**Independent Test**: With recommendations enabled, verify one information control in loading, ready, stale, empty, and error; activation opens a named/described dialog containing all six existing explanation paragraphs; the explanation is absent from the page while closed; Escape and the close control restore focus to the trigger; Tab stays contained; English and Spanish contain no raw keys.

### Tests for User Story 2 (write first; they MUST fail before implementation) ⚠️

- [X] T016 [P] [US2] Add `frontend/src/widgets/recommendation-area/ui/RecommendationExplanation.test.tsx` covering: one trigger per state, full explanation absent while closed, dialog accessible name/description, focus entry, Tab/Shift+Tab containment, Escape and close restoring focus to the trigger, and English/Spanish labels with no raw keys.

### Implementation for User Story 2

- [X] T017 [P] [US2] Create `frontend/src/widgets/recommendation-area/ui/RecommendationExplanationDialog.tsx` as a thin widget-local wrapper around the shared `Dialog` from `@/shared/ui`; accept `open`, `onClose`, `title`, `description`, and localized body children, set `closeLabel` from `recommendations.explanation.close`, and import no other widget slice.
- [X] T018 [US2] Rewrite `frontend/src/widgets/recommendation-area/ui/RecommendationExplanation.tsx`: replace the native `<details>`/`<summary>` with local `useState` plus a `CircleIconControl` (`as="button"`, `InfoIcon`, `aria-label` = `recommendations.explanation.triggerLabel`, tooltip = `recommendations.explanation.summary`); open `RecommendationExplanationDialog` with title `recommendations.explanation.summary`, description `recommendations.explanation.dialogDescription`, and the six existing explanation paragraphs (`basis`, `savedTitles`, `noAi`, `scope`, `retention`, `controls`) unchanged.
- [X] T019 [P] [US2] Update `frontend/src/widgets/recommendation-area/ui/RecommendationArea.locale.test.tsx` for the new trigger and dialog labels in English and Spanish, the header link text, no raw translation keys, no English fallback in Spanish, and retained explanation truthfulness inside the open dialog.
- [X] T020 [P] [US2] Update `frontend/src/widgets/recommendation-area/ui/RecommendationArea.privacy.test.tsx` and `frontend/src/widgets/recommendation-area/ui/RecommendationArea.motion.test.tsx` so the truthfulness assertions read the dialog content and the 150 ms transition / `prefers-reduced-motion` behavior still holds.

**Checkpoint**: User Story 2 works independently and the complete explanation remains reachable and truthful.

---

## Phase 5: User Story 3 - I can still reach the catalog (Priority: P2)

**Goal**: Ready and stale states show a header popular-category link for the active scope and a lower catalog link; loading shows only the lower link; empty and error keep their existing actions without a duplicate lower link.

**Independent Test**: With ready and stale states, the header link targets the active scope's popular category and the lower link opens `/browse`; with loading, only the lower link appears; empty and error show neither lower link and keep Browse/Search or Retry/Browse.

### Tests for User Story 3 (write first; they MUST fail before implementation) ⚠️

- [X] T021 [P] [US3] Add `frontend/src/widgets/recommendation-area/ui/RecommendationArea.catalogLinks.test.tsx` asserting: ready/stale header link targets `categoryPath(scope, 'popular')` (`/browse/movies/popular` or `/browse/tv-shows/popular`); the lower `/browse` link appears in ready, stale, and loading; neither header nor lower link appears in empty and error; no duplicate lower link; all links are keyboard reachable with focus.

### Implementation for User Story 3

- [X] T022 [US3] Add the header "See all" link in `frontend/src/widgets/recommendation-area/ui/RecommendationArea.tsx` using `categoryPath(mediaScope, 'popular')`, rendered only when `section.kind === 'ready'` (covers fresh and stale), with `recommendations.section.popular.seeAll` text and `min-h-11 px-1` styling.
- [X] T023 [US3] Add the lower "Browse the catalog" link below the ready/stale grid in `frontend/src/widgets/recommendation-area/ui/RecommendationSection.tsx`, targeting the existing `/browse` with `recommendations.actions.browse` and `min-h-11 px-1`; do not add it to the empty panel.
- [X] T024 [US3] Add the lower "Browse the catalog" link below the loading region in `frontend/src/widgets/recommendation-area/ui/RecommendationArea.tsx`; keep it absent from the empty and error panels so those states do not duplicate their existing Browse action.
- [X] T025 [P] [US3] Update `frontend/src/widgets/recommendation-area/ui/RecommendationArea.loading.test.tsx` and `frontend/src/widgets/recommendation-area/ui/RecommendationArea.stale.test.tsx` for the loading header-link absence plus lower-link presence and the stale header-link plus lower-link presence.

**Checkpoint**: User Story 3 is independently functional without changing any route or destination.

---

## Phase 6: User Story 4 - Home still works when recommendations are off (Priority: P2)

**Goal**: With recommendations disabled, no recommendation region or popular request renders and the existing full "Start browsing" card remains and works.

**Independent Test**: Disable recommendations, open Home, and verify no region, information control, media-scope control, attribution, or popular request appears while one `h1`, the tagline, and the full "Start browsing" card remain.

### Tests for User Story 4 (write first; they MUST fail before implementation) ⚠️

- [X] T026 [P] [US4] Update `frontend/src/pages/home/ui/HomePage.test.tsx` for the disabled composition: exactly one `h1` plus tagline, one "Start browsing" `h2`, no recommendation region, no information/media-scope controls, no attribution, no buttons, and the single catalog link.
- [X] T027 [P] [US4] Update `frontend/src/pages/home/ui/HomePage.emptyState.test.tsx` with a disabled-flag mock to assert `fetchSectionPage` is never called and the "Browse the catalog" entry still targets `/browse`.

### Implementation for User Story 4

- [X] T028 [US4] Verify and, only if the foundational branch leaves it incomplete, adjust `frontend/src/pages/home/ui/HomePage.tsx` so the disabled path does not mount `RecommendationArea`, issues no popular request, keeps exactly one `h1` and the tagline, and retains the full "Start browsing" section linking to `/browse`.

**Checkpoint**: All four user stories work independently; the enabled and disabled Home compositions never conflict.

---

## Final Phase: Polish & Cross-Cutting Concerns

**Purpose**: Public surface cleanup and quality gates that affect multiple stories.

- [X] T029 [P] Trim or confirm the public surface in `frontend/src/widgets/recommendation-area/index.ts` (no obsolete area-heading exports; export the explanation/dialog only if consumed outside the slice) and remove any now-unused imports or constants in `frontend/src/widgets/recommendation-area/ui/*.tsx`.
- [X] T030 Run the focused suites from `frontend/`: `npx vitest run src/pages/home src/widgets/recommendation-area src/shared/i18n/recommendationResources.test.ts src/shared/ui/Dialog.test.tsx` and fix every failure or unexpected warning.
- [X] T031 Run the full `frontend/package.json` gates (`npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`) with the existing 80% global coverage threshold and fix any regression without weakening assertions.
- [X] T032 Run the automated quickstart scenarios in `specs/012-home-discovery-hierarchy/quickstart.md` (composition, heading hierarchy, scope, explanation, dialog, catalog link visibility, preserved states, localization, axe) and record any scenario that still requires human browser verification.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; can start immediately.
- **Foundational (Phase 2)**: Depends on Setup; BLOCKS all user stories.
- **User Stories (Phase 3+)**: Depend on Foundational completion.
  - US1 and US2 can run in parallel (different primary files: `RecommendationArea.tsx` / `RecommendationSection.tsx` versus `RecommendationExplanation.tsx` / `RecommendationExplanationDialog.tsx`).
  - US3 depends on US1 because it edits the header and body files restructured in T010/T011.
  - US4 depends only on Foundational and can run its tests in parallel with US1.
- **Polish (Final Phase)**: Depends on all desired user stories being complete.

### User Story Dependencies

- **US1 (P1)**: Starts after Foundational; no dependency on other stories.
- **US2 (P1)**: Starts after Foundational; independent of US1 internally, but T010 must leave `<RecommendationExplanation />` mounted in the header.
- **US3 (P2)**: Starts after US1 (T010/T011) because the header and body files are shared.
- **US4 (P2)**: Starts after Foundational; independent of the other stories.

### Within Each User Story

- Tests MUST be updated and fail before implementation.
- T010 header restructure before T011 body restructure within US1 (same phase, coordinated).
- T017 dialog wrapper before T018 trigger rewrite within US2.
- T022/T023/T024 implementation before T025 stale/loading assertions within US3.
- T026/T027 tests may be written in parallel; T028 is a verification/adjustment task.

### Parallel Opportunities

- T001 and T002 in Setup.
- T003, T004, T005, and T006 in Foundational (different files); T007 after T005/T006.
- US1: T008/T009 tests in parallel; T012/T013/T014/T015 test updates in parallel after T010/T011.
- US2: T016 test and T017 wrapper in parallel; T019/T020 test updates in parallel after T018.
- US3: T021 test in parallel with early implementation; T025 test updates after T022–T024.
- US4: T026/T027 in parallel.
- Polish: T029 independent; T030 before T031; T032 after T030/T031.

---

## Parallel Example: User Story 1

```bash
# Write the failing composition tests together:
Task: "Update HomePage.recommendations.test.tsx for the enabled composition"
Task: "Update RecommendationArea.test.tsx for one labelled h2 region"

# After the header and body rework, update accessibility/responsive suites together:
Task: "Update RecommendationArea.a11y.test.tsx"
Task: "Update RecommendationArea.scope.test.tsx and RecommendationArea.mediaScope.test.tsx"
Task: "Update RecommendationArea.responsive.test.tsx"
Task: "Update announcements/exclusions/empty/error suites"
```

## Parallel Example: User Story 2

```bash
# Start the modal test and the dialog wrapper together:
Task: "Add RecommendationExplanation.test.tsx"
Task: "Create RecommendationExplanationDialog.tsx"

# Then rewrite the trigger and update localization/privacy/motion suites:
Task: "Rewrite RecommendationExplanation.tsx"
Task: "Update RecommendationArea.locale.test.tsx"
Task: "Update RecommendationArea.privacy.test.tsx and RecommendationArea.motion.test.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup.
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories).
3. Complete Phase 3: User Story 1.
4. **STOP and VALIDATE**: Enable recommendations and verify the single "Popular now" region and heading hierarchy.
5. User Story 2 is the other P1 story and should ship alongside US1 so the complete explanation is never weakened.

### Incremental Delivery

1. Setup + Foundational → composition ownership and copy ready.
2. US1 → validate the new hierarchy → demo.
3. US2 → validate the modal and truthfulness → demo.
4. US3 → validate catalog entries → demo.
5. US4 → validate the disabled branch → demo.
6. Polish → run all gates and quickstart scenarios.

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together.
2. Once Foundational is done:
   - Developer A: US1 (header/body hierarchy).
   - Developer B: US2 (explanation trigger and dialog).
   - Developer C: US4 tests and disabled verification.
3. After US1 lands:
   - Developer A or C: US3 (catalog links).
4. Finish with Polish gates.

---

## Notes

- `[P]` tasks touch different files and have no incomplete-task dependency.
- `[Story]` labels map tasks to the specification user stories.
- Every task writes or verifies a repository-relative file path.
- Tests are included because the specification and plan explicitly require updated suites and new focused coverage.
- Manual browser checks that jsdom cannot prove (real inertness, scroll containment, hit areas, zoom) remain in `quickstart.md` and are not represented as automated tasks.
- Do not add routes, filters, storage, backend behavior, provider calls, or dependencies.
