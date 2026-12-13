---

description: "Task list for Motion Experience (Levels 1 and 2)"
---

# Tasks: Motion Experience (Levels 1 and 2)

**Input**: Design documents from `/specs/017-motion-experience/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/motion-tokens.md, contracts/motion-surfaces.md, quickstart.md

**Tests**: Included. The plan's Test and Validation Strategy and the quickstart Automated test coverage map explicitly require tests; existing motion tests are a contract and must be updated deliberately, never silenced (FR-037).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing. Level 1 = US1, US2, US3; Level 2 = US4, US5; US6 is cross-cutting.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1–US6)
- Include exact file paths in descriptions

## Path Conventions

- Frontend root: `frontend/`; all paths below are repository-relative.
- Shared motion mechanics: `frontend/src/shared/lib/motion/`
- Shared UI primitives: `frontend/src/shared/ui/`
- App providers/styles: `frontend/src/app/`
- Feature docs: `specs/017-motion-experience/`; ADR: `docs/adr/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Capture the pre-change baseline and add the approved motion dependency. No motion code may exist before the baseline is recorded.

- [X] T001 Capture the pre-change baseline before any motion code or dependency: run `cd frontend && npm run build` and record `dist/assets` sizes, then record Lighthouse mobile (4x CPU / Slow 4G) INP p75 and CLS at 360 and 768 px for `/`, `/browse/movies`, a category route, `/search`, `/saved/watchlist`, and a title-detail route in `specs/017-motion-experience/performance.md`
- [X] T002 Add the approved `motion` 15 dependency (`motion/react`) to `frontend/package.json` and update the committed lockfile via `cd frontend && npm install motion@^15`; confirm no other animation library is added

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Centralized tokens, typed resolver, Motion runtime boundary, global reduced-motion/scrollbar rules, and test harness. MUST be complete before any user story.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T003 Add the required and recipe tokens under `@theme` in `frontend/src/app/styles/index.css` with these exact values: `--motion-fast: 150ms`, `--motion-enter: 160ms`, `--motion-reveal: 360ms`, `--motion-stagger-step: 30ms`, `--motion-ease-standard: cubic-bezier(0.2, 0, 0, 1)`, `--motion-hover-lift: 2px`, `--motion-overlay-offset: 8px`, `--motion-reveal-offset: 16px`, `--motion-reveal-scale: 0.99`, `--motion-image-zoom: 1.03`, `--motion-press-scale: 0.98`, `--motion-icon-pop: 1.08`, `--motion-stagger-max-items: 6`, `--motion-stagger-spread: 150ms`; also add `scrollbar-gutter: stable` and the global `prefers-reduced-motion: reduce` override (final state, no transforms/transitions), and DO NOT add any default-hidden reveal CSS
- [X] T004 Extend `frontend/src/app/styles/tokens.test.ts` to parse `index.css` and assert every token above, its permitted range (`--motion-fast` 100–200ms, `--motion-enter` 120–200ms, `--motion-reveal` 250–450ms, `--motion-stagger-step` 20–50ms, `--motion-stagger-spread` ≤ 180ms, `--motion-stagger-max-items` ≤ 6, hover lift 1–4px, overlay offset 4–12px, reveal offset 8–24px, reveal scale 0.98–1, image zoom 1.01–1.05, press scale 0.96–0.99, icon pop 1.04–1.12), that `--motion-ease-standard` is an ease-out family curve, and that no rule hides reveal content outside `[data-reveal="armed"]`
- [X] T005 [P] Create the typed resolver in `frontend/src/shared/lib/motion/motionTokens.ts` exporting `MOTION_TOKEN_NAMES`, `readMotionTimeSeconds`, `readMotionNumber`, `readMotionEasing`, and `getMotionLimits` per `contracts/motion-tokens.md`; read `getComputedStyle(document.documentElement)` once and cache, never return `NaN`, and provide non-DOM fallbacks that equal the CSS values
- [X] T006 [P] Add `frontend/src/shared/lib/motion/motionTokens.test.ts` asserting ms→seconds parsing, `readMotionNumber` for length/scale/count tokens, ease-out easing resolution, `getMotionLimits()` returning `{ maxStaggerItems: 6, maxStaggerSpreadMs: 180 }`, and fallback parity with `index.css`
- [X] T007 Create `frontend/src/app/providers/MotionProvider.tsx` wrapping children in `LazyMotion` (`features={domAnimation}`, `strict`) and `MotionConfig reducedMotion="user"`, and compose it in `frontend/src/app/App.tsx`
- [X] T008 [P] Update `frontend/src/test/renderWithProviders.tsx` to wrap rendered components in `MotionProvider` so `m`/`AnimatePresence` tests have the `LazyMotion` context

**Checkpoint**: Foundation ready — user stories can now begin.

---

## Phase 3: User Story 1 - Micro-interactions (Priority: P1) 🎯 MVP

**Goal**: Subtle, immediate feedback on cards and controls via native CSS: hover/focus lift and zoom, press feedback, one-shot saved pop, and active navigation without layout shift.

**Independent Test**: With a fine pointer, hover and focus a catalog card; press buttons and icon controls; toggle saved state; verify feedback, focus parity, no layout shift, a single pop, and reduced-motion behavior.

### Tests for User Story 1 ⚠️ (write first; must fail before implementation)

- [X] T009 [P] [US1] Add failing press-feedback and reduced-motion assertions in `frontend/src/shared/ui/Button.test.tsx`
- [X] T010 [P] [US1] Add failing press-feedback and reduced-motion assertions in `frontend/src/shared/ui/CircleIconControl.test.tsx`
- [X] T011 [P] [US1] Add failing control press-feedback plus native touch-scroll preservation assertions in `frontend/src/shared/ui/Carousel.test.tsx`
- [X] T012 [P] [US1] Add failing press/active-without-layout-shift assertions in `frontend/src/shared/ui/SectionNav` test (`frontend/src/widgets/title-detail/ui/SectionNav.test.tsx` and `frontend/src/shared/ui/SectionNav.tsx` coverage)
- [X] T013 [P] [US1] Add failing active-destination indicator without text/layout movement assertions in `frontend/src/widgets/app-shell/ui/PrimaryNavigation.test.tsx`
- [X] T014 [P] [US1] Add failing hover/focus parity, lift/zoom, border emphasis, and no-layout-shift assertions in `frontend/src/entities/catalog/ui/CatalogCard.test.tsx`
- [X] T015 [P] [US1] Add failing `useChangePop` tests (fake timers: no pop on mount, pop only on boolean change, no pop on re-render/refresh) in `frontend/src/shared/lib/motion/useChangePop.test.ts`
- [X] T016 [P] [US1] Add failing one-shot saved-pop and no-replay assertions in `frontend/src/features/toggle-saved-title/ui/SaveToListIconControl.test.tsx`

### Implementation for User Story 1

- [X] T017 [P] [US1] Add `active:` press scale via `--motion-press-scale` with `motion-reduce:transform-none`/`motion-reduce:transition-none` in `frontend/src/shared/ui/Button.tsx`
- [X] T018 [P] [US1] Add the same press contract in `frontend/src/shared/ui/CircleIconControl.tsx`
- [X] T019 [P] [US1] Add press feedback to carousel controls without touching native touch scrolling/momentum in `frontend/src/shared/ui/Carousel.tsx`
- [X] T020 [P] [US1] Add press feedback (keeping existing active styling, no layout shift) in `frontend/src/shared/ui/SectionNav.tsx` and `frontend/src/widgets/title-detail/ui/SectionNav.tsx`
- [X] T021 [P] [US1] Replace the flow-inserted active marker with an absolutely positioned/reserved indicator in `frontend/src/widgets/app-shell/ui/PrimaryNavigation.tsx`
- [X] T022 [P] [US1] Add fine-pointer hover lift (`--motion-hover-lift`), poster zoom (`--motion-image-zoom`) inside the existing overflow-hidden frame, border/text emphasis, and equivalent `group-focus-visible:` parity with no layout shift in `frontend/src/entities/catalog/ui/CatalogCard.tsx`
- [X] T023 [P] [US1] Implement `frontend/src/shared/lib/motion/useChangePop.ts`: never pop on first render, pop only on saved-boolean change after mount, ignore re-renders/pending/data refresh/language changes, and render resting under reduced motion
- [X] T024 [US1] Apply `motion-safe:animate-icon-pop` via `useChangePop` (disabled under reduced motion) in `frontend/src/features/toggle-saved-title/ui/SaveToListIconControl.tsx` (depends on T023)

**Checkpoint**: User Story 1 fully functional and independently testable.

---

## Phase 4: User Story 2 - Modals and popups (Priority: P1)

**Goal**: Shared modal primitive with focus trap, inert background, scroll lock, scrollbar-shift prevention, Enter/Escape/exit behavior that never delays focus restoration, plus non-modal tooltip presence and safe back-to-top.

**Independent Test**: Open the generic, confirmation/danger, disclosure, and explanation dialogs; open a tooltip and a popup; verify entrance, focus, inert background, scroll lock, Escape, focus return, exit, tooltip-in-modal stacking, and reduced motion.

### Tests for User Story 2 ⚠️ (write first; must fail before implementation)

- [X] T025 [P] [US2] Add failing modal-contract tests in `frontend/src/shared/ui/ModalSurface.test.tsx`: focus moves inside, trap, Escape, focus return only when trigger connected, inert root, body scroll lock, no scrollbar jump, internal scroll, immediate cleanup on close, exiting panel `aria-hidden`/`inert`/`pointer-events-none`, and eventual removal via `waitForElementToBeRemoved`
- [X] T026 [P] [US2] Update `frontend/src/shared/ui/Dialog.test.tsx` deliberately for presence exits: assert immediate focus/inert/scroll restoration, exiting surface hidden from the a11y tree, and eventual removal for generic, confirmation/danger, disclosure, and explanation dialogs (do not delete or silence assertions)
- [X] T027 [P] [US2] Update `frontend/src/shared/ui/Tooltip.test.tsx` deliberately: non-modal (no trap/scroll lock/inert/pointer capture), Escape/blur/outside dismissal, `aria-describedby` only while open, tooltip stays above an open modal without capturing focus and dismisses independently, reduced motion instant
- [X] T028 [P] [US2] Add axe checks for the dialog and tooltip-in-modal paths in `frontend/src/shared/ui/Dialog.test.tsx` and `frontend/src/shared/ui/Tooltip.test.tsx`

### Implementation for User Story 2

- [X] T029 [US2] Create `frontend/src/shared/ui/ModalSurface.tsx` per `contracts/motion-surfaces.md`: portal overlay + backdrop, `role="dialog"`, `aria-modal`, labelled title/description, focus trap, Escape, focus return when connected, inert `aria-hidden` app root, body scroll lock with `scrollbar-gutter`, internal scroll, `variant` `'dialog' | 'drawer'`, `initialFocus`, `AnimatePresence`/`m` entrance/exit using `--motion-enter`/`--motion-overlay-offset`, and immediate cleanup with exiting panel `aria-hidden`/`inert`/`pointer-events-none`; render final state instantly under reduced motion
- [X] T030 [US2] Refactor `frontend/src/shared/ui/Dialog.tsx` to delegate to `ModalSurface variant="dialog"` while preserving its public props, so all four dialog types inherit the shared contract (depends on T029)
- [X] T031 [P] [US2] Add short fade/offset presence entrance/exit while preserving the non-modal contract and portal-above-modal stacking in `frontend/src/shared/ui/Tooltip.tsx` and `frontend/src/shared/ui/useTooltip.ts`
- [X] T032 [P] [US2] Add subtle scale/fade presence entrance/exit while preserving safe-area insets, focus behavior, and non-blocking of primary actions in `frontend/src/shared/ui/BackToTopButton.tsx`
- [X] T033 [P] [US2] Update `frontend/src/shared/ui/BackToTopButton.test.tsx` deliberately for presence entrance/exit, safe-area preservation, and reduced motion

**Checkpoint**: User Story 2 modals/popups fully functional and independently testable.

---

## Phase 5: User Story 3 - Mobile menu and mobile experience (Priority: P1)

**Goal**: Focus-safe mobile drawer on `ModalSurface` with inline-end slide, first-item focus, route/breakpoint close, internal scroll, and touch parity.

**Independent Test**: At 360 and 768 px open/close the menu, navigate, rotate, resize to desktop, use an external keyboard, and enable reduced motion.

**Dependency**: Depends on `ModalSurface` from US2 (T029).

### Tests for User Story 3 ⚠️ (write first; must fail before implementation)

- [X] T034 [P] [US3] Update `frontend/src/widgets/app-shell/ui/CompactMenu.test.tsx` deliberately: opens with first navigation item focus, traps focus, closes on Escape/close control/destination/route change/breakpoint change, restores focus, unlocks scroll/inert, long content scrolls internally, entrance does not re-trigger on resize, reduced motion instant
- [X] T035 [P] [US3] Add axe and touch-parity assertions (no hover-only access, 44px targets, focus-visible) for the drawer in `frontend/src/widgets/app-shell/ui/CompactMenu.test.tsx`

### Implementation for User Story 3

- [X] T036 [US3] Refactor `frontend/src/widgets/app-shell/ui/CompactMenu.tsx` onto `ModalSurface variant="drawer"`: inline-end panel slide + backdrop fade within the overlay range, `initialFocus="first-navigation-item"`, no item stagger by default, `dvh` sizing with safe-area padding, internal scroll, and the same close/cleanup path (depends on T029)
- [X] T037 [US3] Wire the persistent trigger (`aria-expanded`, tap/keyboard), focus return to trigger, destination focus after navigation, and close on route and desktop-breakpoint change in `frontend/src/widgets/app-shell/ui/CompactMenu.tsx` and `frontend/src/widgets/app-shell/ui/PrimaryNavigation.tsx`

**Checkpoint**: Level 1 complete — US1, US2, US3 independently functional.

---

## Phase 6: User Story 4 - Scroll reveals and stagger (Priority: P2)

**Goal**: One-time below-the-fold reveals and bounded grid stagger via IntersectionObserver and a module-scoped registry; no replay on re-entry, refresh, typing, or load-more; skip conditions show final state.

**Independent Test**: Scroll a section into view, leave and return; refresh data; navigate by hash; verify one-time reveal, stagger limits, and skip conditions.

### Tests for User Story 4 ⚠️ (write first; must fail before implementation)

- [X] T038 [P] [US4] Add `frontend/src/shared/lib/motion/revealRegistry.test.ts` for stable keys, consumed-once semantics within a page load, and reset between tests
- [X] T039 [P] [US4] Add `frontend/src/shared/lib/motion/useScrollReveal.test.tsx` with a controllable IntersectionObserver: `idle-visible → armed → revealed`, skip for reduced motion/hash/`back_forward`/already-visible/missing observer/consumed key/disabled, and no replay on remount within the page load
- [X] T040 [P] [US4] Add `frontend/src/shared/ui/Reveal.test.tsx` for visible-by-default first render, no hidden CSS before layout effect, anchor/`scroll-margin-top`/focus target preservation, and reduced-motion final state
- [X] T041 [P] [US4] Add bounded-stagger assertions in `frontend/src/entities/catalog/ui/CatalogGrid.test.tsx`: max 6 items and `--motion-stagger-spread`/180ms cap, whichever is reached first, and no replay on load-more
- [X] T042 [P] [US4] Add integration reveal/no-replay tests for `frontend/src/widgets/catalog-section-preview/ui/CatalogSectionPreview.tsx`, `frontend/src/widgets/search-results/ui/SearchResults.tsx`, `frontend/src/widgets/saved-collection/ui/SavedEntryList.tsx`, and a title-detail section body (e.g. `frontend/src/widgets/title-detail/ui/OverviewSection.tsx`)

### Implementation for User Story 4

- [X] T043 [P] [US4] Implement `frontend/src/shared/lib/motion/revealRegistry.ts`: module-scoped `'page-load'` consumed keys with stable surface keys (no query text or item identity), reset only on full page load, no storage
- [X] T044 [US4] Implement `frontend/src/shared/lib/motion/useScrollReveal.ts`: start visible `idle`, arm hidden in `useLayoutEffect` only when eligible and below viewport, IntersectionObserver flips to `revealed` once and disconnects, apply all skip conditions, `RevealState` per `data-model.md` (depends on T043)
- [X] T045 [US4] Create `frontend/src/shared/ui/Reveal.tsx` per `contracts/motion-surfaces.md` (`revealKey`, `as`, `disabled`, `stagger`, `delayMs`) using opacity/transform reveal tokens and consuming the key on reveal/skip (depends on T044)
- [X] T046 [P] [US4] Add reveal CSS to `frontend/src/app/styles/index.css`: `[data-reveal="idle|armed|revealed"]` rules (no default hiding), `[data-reveal-stagger]` bounded nth-child delays (max 6, spread ≤ 180ms), and `motion-reduce` instant final state
- [X] T047 [US4] Add bounded stagger to `frontend/src/entities/catalog/ui/CatalogGrid.tsx` for the initial reveal only (max 6 items, 180ms cap), never on refresh/load-more (depends on T045, T046)
- [X] T048 [P] [US4] Integrate `Reveal` into `frontend/src/widgets/catalog-section-preview/ui/CatalogSectionPreview.tsx` using stable keys (e.g. `home:recommendations`, `browse:<type>:<section>`)
- [X] T049 [P] [US4] Integrate `Reveal` into `frontend/src/widgets/catalog-category-list/ui/CatalogCategoryList.tsx` (grid reveal/stagger, stable key)
- [X] T050 [P] [US4] Integrate `Reveal` into `frontend/src/widgets/search-results/ui/SearchResults.tsx` with a stable `search-results` key and no replay on typing
- [X] T051 [P] [US4] Integrate `Reveal` into `frontend/src/widgets/saved-collection/ui/SavedEntryList.tsx` with a stable key and no replay on show-more
- [X] T052 [P] [US4] Integrate `Reveal` into title-detail section bodies (`frontend/src/widgets/title-detail/ui/OverviewSection.tsx`, `CreditsSection.tsx`, `AvailabilitySection.tsx`, `RelatedSection.tsx`, `SeasonEpisodesSection.tsx`) without animating anchors or section-navigation targets

**Checkpoint**: User Story 4 reveals/stagger functional; no replay.

---

## Phase 7: User Story 5 - Hero sequence (Priority: P2)

**Goal**: The home hero (heading, tagline, first content block) sequences once only on a fresh top-of-page load; route changes, history restore, hash, and reduced motion show final state; logo never animates; no route transition.

**Independent Test**: Fresh load, revisit, and back/forward navigation; verify one-time playback, skip conditions, static logo, and no route transition.

**Dependency**: Depends on foundational tokens/provider; composes with US4 reveal tokens but is independently testable.

### Tests for User Story 5 ⚠️ (write first; must fail before implementation)

- [X] T053 [P] [US5] Add `frontend/src/shared/lib/motion/useFreshPageLoad.test.ts` for eligibility: `navigate`/`reload` at top with no hash and no reduced motion are eligible; `back_forward`, hash, non-top scroll, reduced motion are not; module flag is consumed so a route re-entry cannot replay
- [X] T054 [P] [US5] Add `frontend/src/pages/home/ui/HomePage.hero.test.tsx`: plays once on fresh top load, replays once on manual reload, shows final state on route change/history/hash/reduced motion, logo never animates, and no route transition plays

### Implementation for User Story 5

- [X] T055 [P] [US5] Implement `frontend/src/shared/lib/motion/useFreshPageLoad.ts` using the Navigation Timing entry type, no hash, `window.scrollY === 0`, reduced motion, and a module-scoped hero flag consumed when the sequence starts
- [X] T056 [P] [US5] Add hero keyframes to `frontend/src/app/styles/index.css` using `--motion-reveal`, `--motion-stagger-step`, and reveal offset/scale tokens, triggered by a data attribute set in a layout effect (no hidden first render), with `motion-reduce` final state
- [X] T057 [US5] Compose the hero sequence (heading, tagline, first content block; logo excluded) in `frontend/src/pages/home/ui/HomePage.tsx` and `frontend/src/widgets/recommendation-area/ui/RecommendationArea.tsx` (depends on T055, T056)

**Checkpoint**: Level 2 complete — all user stories independently functional.

---

## Phase 8: User Story 6 - Accessibility, reduced motion, and localization (Priority: P1, cross-cutting)

**Goal**: Every effect delivers the final state immediately under reduced motion, reacts to runtime changes, keeps keyboard/touch/screen-reader parity, and preserves English/Spanish localization. Checks run continuously and are verified here.

**Independent Test**: Enable reduced motion at OS level and at runtime, use keyboard and touch, use a screen reader, switch language, and zoom to 200%; verify equivalent outcomes.

- [X] T058 [P] [US6] Add reduced-motion contract assertions (no transform/transition, final state immediate) across token/style tests and surface tests in `frontend/src/app/styles/tokens.test.ts` and the relevant `*.test.tsx` files
- [X] T059 [US6] Audit and add `motion-reduce:transition-none`/`motion-reduce:transform-none` to every native transition surface: `frontend/src/shared/ui/Button.tsx`, `CircleIconControl.tsx`, `Carousel.tsx`, `SectionNav.tsx`, `Tooltip.tsx`, `BackToTopButton.tsx`, `ModalSurface.tsx`, `frontend/src/entities/catalog/ui/CatalogCard.tsx`, `frontend/src/widgets/app-shell/ui/CompactMenu.tsx`, `PrimaryNavigation.tsx`, `frontend/src/shared/ui/Reveal.tsx`
- [X] T060 [P] [US6] Add keyboard and touch parity tests (no hover-only access, focus-visible, 44px targets) in `frontend/src/entities/catalog/ui/CatalogCard.targets.test.tsx`, `frontend/src/shared/ui/Carousel.a11y.test.tsx`, and the drawer/dialog tests
- [X] T061 [P] [US6] Add screen-reader/focus assertions for overlay open/close and route content (no duplicate announcements, focus return, `aria-describedby` only while open) in `frontend/src/shared/ui/ModalSurface.test.tsx` and `frontend/src/shared/ui/Tooltip.test.tsx`
- [X] T062 [P] [US6] Verify no hardcoded user-facing copy is introduced; if any surfaces expose new labels/announcements, add keys to `frontend/src/shared/i18n/resources/en.json` and `es.json` and assert both languages
- [X] T063 [US6] Verify runtime reduced-motion changes are respected without reload (`useReducedMotion` re-render + CSS media variants) via a test in `frontend/src/shared/lib/motion/` or the affected surface tests
- [X] T064 [P] [US6] Add responsive no-horizontal-scroll assertions at 360/768/1024/1440 px and 200% zoom for motion surfaces in `frontend/src/entities/catalog/ui/CatalogGrid.responsive.test.tsx` and affected surface tests

**Checkpoint**: Accessibility, reduced motion, and localization verified across all surfaces.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Documentation, performance record, token audit, and final gates.

- [X] T065 [P] Review and update `docs/adr/0012-motion-experience-runtime-and-recipes.md` (already drafted) to confirm the final runtime boundary, token/recipe system, overlay/top-layer trade-off, reduced-motion strategy, and performance budget match the delivered implementation
- [X] T066 [P] Finalize `specs/017-motion-experience/performance.md` with post-change `dist/assets` sizes, motion-related JS delta ≤ 25 KB gzip, and INP p75 ≤ +10% / CLS ≤ +0.01 versus baseline (absolute CLS ≤ 0.1) at 360 and 768 px; if the budget is exceeded, evaluate async `LazyMotion` or move effects to CSS and record the measured number
- [X] T067 [P] Token/no-magic-value audit: search `frontend/src` for raw durations, offsets, scales, and easings and route every value through `@theme` tokens; confirm no layout-property animation and no prohibited recipe (parallax, marquee, autoplay, scroll hijacking, infinite attention-seeking, logo animation, route transition)
- [X] T068 Run the frontend gates from `frontend/`: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`; fix all failures and warnings to zero-warning
- [X] T069 Run the `specs/017-motion-experience/quickstart.md` manual verification checklist at 360/768/1024/1440 px with touch emulation, external keyboard, reduced motion (OS + runtime), and Spanish language; record results

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately. T001 (baseline) MUST complete before T002 and all motion code.
- **Foundational (Phase 2)**: Depends on Setup — BLOCKS all user stories.
- **User Stories (Phases 3–7)**: All depend on Foundational completion.
  - US1 (P1) independent after Foundational.
  - US2 (P1) independent after Foundational; delivers `ModalSurface`.
  - US3 (P1) depends on US2 `ModalSurface` (T029).
  - US4 (P2) independent after Foundational; internal order registry → hook → `Reveal` → integrations.
  - US5 (P2) independent after Foundational; internal order `useFreshPageLoad` + CSS → composition.
- **US6 (Phase 8, P1 cross-cutting)**: Depends on the surfaces from the stories it verifies (in practice, after US1–US5).
- **Polish (Phase 9)**: Depends on all desired stories being complete.

### Key Task Dependencies

- T001 → T002 → T003 → (T004, T005/T006, T007/T008)
- T023 → T024 (useChangePop before saved pop)
- T029 → T030, T036 (ModalSurface before Dialog and drawer)
- T043 → T044 → T045 → T047/T048–T052 (registry → hook → Reveal → integrations)
- T046 → T047 (reveal CSS before grid stagger)
- T055/T056 → T057 (eligibility + keyframes before hero composition)
- T068 depends on T003–T067; T069 after T068

### Within Each User Story

- Write tests first and confirm they fail.
- Models/primitives before services/integrations.
- Core implementation before surface integration.
- Story complete and independently validated before moving to the next priority.

### Parallel Opportunities

- Setup: T001 must be first; T002 follows.
- Foundational: T005 and T006 are `[P]`; T008 is `[P]`; T004 depends on T003.
- US1: tests T009–T016 are `[P]`; implementations T017–T023 are `[P]`; T024 depends on T023.
- US2: tests T025–T028 are `[P]`; T031, T032, T033 are `[P]`; T030 depends on T029.
- US3: T034 and T035 are `[P]`; T036 → T037.
- US4: tests T038–T042 are `[P]`; T043 and T046 are `[P]`; integrations T048–T052 are `[P]` after T045.
- US5: T053 and T054 are `[P]`; T055 and T056 are `[P]`; T057 depends on both.
- US6: T058, T060, T061, T062, T064 are `[P]`; T059 and T063 are sequential edits/checks.
- Polish: T065, T066, T067 are `[P]`; T068 → T069.

---

## Parallel Example: User Story 1

```bash
# Write all failing tests first (different files):
Task: "Press-feedback test in frontend/src/shared/ui/Button.test.tsx"
Task: "Press-feedback test in frontend/src/shared/ui/CircleIconControl.test.tsx"
Task: "Active-indicator test in frontend/src/widgets/app-shell/ui/PrimaryNavigation.test.tsx"
Task: "Hover/focus parity test in frontend/src/entities/catalog/ui/CatalogCard.test.tsx"
Task: "useChangePop test in frontend/src/shared/lib/motion/useChangePop.test.ts"

# Then implement distinct surfaces in parallel:
Task: "Press feedback in frontend/src/shared/ui/Button.tsx"
Task: "Press feedback in frontend/src/shared/ui/CircleIconControl.tsx"
Task: "Active indicator in frontend/src/widgets/app-shell/ui/PrimaryNavigation.tsx"
Task: "Hover/focus lift+zoom in frontend/src/entities/catalog/ui/CatalogCard.tsx"
```

## Parallel Example: User Story 4

```bash
# Parallel mechanics + CSS:
Task: "revealRegistry in frontend/src/shared/lib/motion/revealRegistry.ts"
Task: "Reveal CSS in frontend/src/app/styles/index.css"

# After Reveal primitive exists, integrate surfaces in parallel:
Task: "Reveal in frontend/src/widgets/catalog-section-preview/ui/CatalogSectionPreview.tsx"
Task: "Reveal in frontend/src/widgets/search-results/ui/SearchResults.tsx"
Task: "Reveal in frontend/src/widgets/saved-collection/ui/SavedEntryList.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (baseline first, then dependency).
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories).
3. Complete Phase 3: User Story 1.
4. **STOP and VALIDATE**: Test micro-interactions independently at fine pointer, keyboard, touch, and reduced motion.
5. Demo if ready.

### Incremental Delivery

1. Setup + Foundational → foundation ready.
2. US1 → validate → demo (MVP).
3. US2 → validate → demo; US3 → validate → demo (Level 1 complete).
4. US4 → validate → demo; US5 → validate → demo (Level 2 complete).
5. US6 cross-cutting verification + Polish (performance record, gates, quickstart).

### Parallel Team Strategy

1. Team completes Setup + Foundational together.
2. Then: Developer A → US1; Developer B → US2; Developer C → US4 (after `Reveal` lands, US5); US3 follows US2's `ModalSurface`; US6 runs alongside and verifies completion.

---

## Notes

- `[P]` = different files, no dependency on incomplete tasks.
- `[Story]` maps each task to its user story for traceability.
- Tests are a contract: update existing motion tests deliberately, never silence them (FR-037).
- Commit after each task or logical group.
- Stop at any checkpoint to validate a story independently.
- Avoid: raw motion values outside `@theme`, same-file parallel conflicts, cross-story dependencies that break independence.
