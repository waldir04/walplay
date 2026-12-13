---

description: "Task list for Movie and TV Show Detail Pages UX/UI Redesign"
---

# Tasks: Movie and TV Show Detail Pages UX/UI Redesign

**Input**: Design documents from `/specs/010-detail-page-redesign/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`

**Tests**: Included because the specification's **Testing Expectations** section explicitly requires new and updated automated coverage. Tests are colocated with their subject and use the existing Vitest, React Testing Library, jest-dom, and vitest-axe stack.

**Organization**: Tasks are grouped by user story so each story can be implemented, tested, and demonstrated independently after the shared foundation.

**Scope guard**: Presentation only. Do not change backend code, API contracts, provider adapters, query keys, data models, Prisma schema, dependencies, routes, or shared-shell behavior.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an incomplete task)
- **[Story]**: Maps the task to the user story in `spec.md` (`US1`–`US7`)
- Every task includes an exact file path

## Path Conventions

- Repository is a two-application web project: `frontend/` and `backend/`.
- This feature touches only `frontend/` plus its specification folder.
- Frontend paths follow the existing Feature-Sliced Design structure under `frontend/src/`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Establish the quality baseline and confirm that no dependency or structure change is authorized.

- [X] T001 Run the existing baseline gates from `frontend/` (`npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`) and record the initial results, including the coverage thresholds enforced by `npm run test`; configuration lives in `frontend/package.json`.
- [X] T002 Confirm this feature adds no runtime or development dependency and no new project; inspect `frontend/package.json` and `frontend/package-lock.json` and record that only the paths listed in `specs/010-detail-page-redesign/plan.md` will change.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared primitives and the section registry that every user story depends on. No user story work begins until this phase is complete.

**⚠️ CRITICAL**: Tests are written first where a new contract is introduced, and they must fail before implementation.

- [X] T003 [P] Write disclosure contract tests for preview-only collapsed DOM, full text when expanded, `aria-expanded`, `aria-controls`, and keyboard operation in `frontend/src/shared/ui/ExpandableText.test.tsx`.
- [X] T004 Fix `ExpandableText` so the collapsed paragraph contains only the preview text plus ellipsis and the full text exists only when expanded, keeping localized labels and focus treatment, in `frontend/src/shared/ui/ExpandableText.tsx`.
- [X] T005 [P] Write render and accessibility tests for a previous/next chevron with `currentColor`, consistent stroke, and `aria-hidden` artwork in `frontend/src/shared/ui/icons/ChevronIcon.test.tsx`.
- [X] T006 Add the inline SVG `ChevronIcon` component with `direction: 'previous' | 'next'`, no icon dependency, and existing token usage in `frontend/src/shared/ui/icons/ChevronIcon.tsx`.
- [X] T007 [P] Write tests for offset-aware, focus-preserving, reduced-motion-aware in-page scrolling and missing-target tolerance in `frontend/src/shared/lib/scrollToTarget.test.ts`.
- [X] T008 Add the `scrollToTarget` helper that scrolls with `block: 'start'`, selects `auto` under reduced motion, focuses the target with `preventScroll`, and never calls history or router navigation in `frontend/src/shared/lib/scrollToTarget.ts`.
- [X] T009 [P] Write behavior tests for one labeled region, one semantic list, native horizontal scrolling, arrow enablement and disabled ends, focus-driven card scrolling, and contained overflow in `frontend/src/shared/ui/Carousel.test.tsx`.
- [X] T010 Add the generic `Carousel` primitive with a labeled region, semantic `ul`/`li` composition, one overflow container, desktop previous/next controls, scroll snapping on narrow widths, and no library, in `frontend/src/shared/ui/Carousel.tsx`.
- [X] T011 [P] Write axe, accessible-name, 44×44 hit-area, visible-focus, and keyboard tests for `Carousel` in `frontend/src/shared/ui/Carousel.a11y.test.tsx`.
- [X] T012 Add the token-based detail scroll offset utility (measured navigation-height CSS variable plus `scroll-margin-top`) using existing tokens and no arbitrary layout pixels in `frontend/src/app/styles/index.css`.
- [X] T013 [P] Write registry tests for the stable id union, fixed order, label keys, presence predicates for movie and TV surfaces, and provider-details exclusion in `frontend/src/widgets/title-detail/model/detailSections.test.ts`.
- [X] T014 Add the section registry with `DetailSectionId`, `DetailSectionDescriptor`, fixed order, `detail.sections.*` label keys, and pure render predicates matching the existing surface `null` behavior in `frontend/src/widgets/title-detail/model/detailSections.ts`.
- [X] T015 Export `Carousel` and `ChevronIcon` through the shared public API without exposing internal modules in `frontend/src/shared/ui/index.ts`.

**Checkpoint**: Shared primitives and the section registry exist with tests. User story work can begin.

---

## Phase 3: User Story 1 - Understand a title immediately (Priority: P1) 🎯 MVP

**Goal**: Compose the hero, core facts, genres, existing actions, and synopsis into one Overview section with subordinate extended facts and no separate Synopsis target.

**Independent Test**: Open a movie and a TV show at desktop and narrow widths. Verify artwork, content type, title, core facts, genres, actions, and synopsis are in one Overview, in logical reading order, with missing values omitted, one storage notice, and no Synopsis heading, target, or navigation item.

### Tests for User Story 1

- [X] T016 [P] [US1] Update fact-group tests for `group: 'core' | 'extended' | 'all'`, omission rules, rating attribution, and unchanged formatting in `frontend/src/entities/catalog/ui/detail/DetailFacts.test.tsx`.
- [X] T017 [P] [US1] Update hero tests for the `primaryDetails` slot, artwork fallback and reserved dimensions, and identity-before-artwork reading order in `frontend/src/entities/catalog/ui/detail/DetailHero.test.tsx`.
- [X] T018 [P] [US1] Update synopsis tests to require a synopsis block with no section wrapper, no `Overview` heading, and no separate target in `frontend/src/entities/catalog/ui/detail/DetailOverview.test.tsx`.
- [X] T019 [P] [US1] Add composition tests for one Overview section containing hero, core facts, actions, synopsis, and subordinate extended facts in `frontend/src/widgets/title-detail/ui/OverviewSection.test.tsx`.
- [X] T020 [P] [US1] Add tests for `showStorageNotice={false}` while preserving labels, accessible names, pending, success, failure, and selected states in `frontend/src/features/toggle-saved-title/ui/SaveToListControls.test.tsx`.
- [X] T021 [US1] Add the optional `showStorageNotice` prop (default `true`) to `SaveToListControls`, keeping all existing behavior and announcements, in `frontend/src/features/toggle-saved-title/ui/SaveToListControls.tsx`.
- [X] T022 [P] [US1] Add the `group` prop to `DetailFacts` with `all` as the backward-compatible default and no duplicated formatting helpers in `frontend/src/entities/catalog/ui/detail/DetailFacts.tsx`.
- [X] T023 [P] [US1] Add the `primaryDetails` slot to `DetailHero` without changing poster/backdrop sources, fallbacks, or reserved dimensions in `frontend/src/entities/catalog/ui/detail/DetailHero.tsx`.
- [X] T024 [P] [US1] Convert `DetailOverview` into the synopsis-only block with optional tagline and the shared disclosure, removing its section and heading in `frontend/src/entities/catalog/ui/detail/DetailOverview.tsx`.
- [X] T025 [US1] Create `OverviewSection` with `id="overview"`, one accessible name, the hero plus core-facts and action area, the synopsis block, and the subordinate extended-facts block in `frontend/src/widgets/title-detail/ui/OverviewSection.tsx`.
- [X] T026 [US1] Refactor `DetailActions` into one inline action row that renders the visible device-storage notice exactly once and passes `showStorageNotice={false}` to both save controls in `frontend/src/widgets/title-detail/ui/DetailActions.tsx`.
- [X] T027 [US1] Compose the ordered detail view so `OverviewSection` renders first before any secondary section, and create/extend the composition assertions in `frontend/src/widgets/title-detail/ui/TitleDetailView.tsx` and `frontend/src/widgets/title-detail/ui/TitleDetailView.test.tsx`.
- [X] T028 [P] [US1] Update skeleton tests to require reserved space for the primary composition and navigation to limit layout shift in `frontend/src/entities/catalog/ui/detail/DetailSkeleton.test.tsx`.
- [X] T029 [US1] Reserve the Overview primary-composition and navigation space without changing async-state semantics in `frontend/src/entities/catalog/ui/detail/DetailSkeleton.tsx`.
- [X] T030 [P] [US1] Update page-level axe and semantic tests for one `h1`, one Overview target, no Synopsis target, and preserved provider metadata at the end in `frontend/src/pages/title-detail/ui/TitleDetailPage.a11y.test.tsx`.

**Checkpoint**: The Overview is independently functional and testable. This is the MVP increment.

---

## Phase 4: User Story 2 - Navigate a long detail page (Priority: P1)

**Goal**: Add a sticky, registry-derived in-page navigation with one active section, accessible activation, correct offsets, no history entry, and reduced-motion support.

**Independent Test**: On a long TV page, activate every navigation item and scroll through the document. Verify correct targets, one active item, focus after activation, no address or history change, no obscured headings, empty-section removal, failed-section reachability, reduced motion, and mobile horizontal scrolling.

### Tests for User Story 2

- [X] T031 [P] [US2] Write hook tests for measured navigation height, last-crossed-section selection, end-of-page clamping, change-only state writes, and listener cleanup in `frontend/src/widgets/title-detail/model/useSectionNavigation.test.tsx`.
- [X] T032 [P] [US2] Write navigation tests for one labeled landmark, registry-derived items, `aria-current`, 44×44 targets, horizontal narrow layout, activation, focus, address stability, and hidden below two sections in `frontend/src/widgets/title-detail/ui/SectionNav.test.tsx`.
- [X] T033 [P] [US2] Add integration tests proving no `pushState`/`replaceState`, no hash change, one active item while scrolling, and focus movement after activation in `frontend/src/pages/title-detail/ui/TitleDetailPage.navigation.test.tsx`.
- [X] T034 [US2] Implement `useSectionNavigation` with one passive rAF-throttled scroll listener, resize/observer handling, guarded `ResizeObserver` measurement, and change-only active-id updates in `frontend/src/widgets/title-detail/model/useSectionNavigation.ts`.
- [X] T035 [US2] Implement `SectionNav` as a sticky labeled `nav` with a semantic list, localized labels, `aria-current`, `canvas`/`border` tokens, and no dropdown, menu, or modal in `frontend/src/widgets/title-detail/ui/SectionNav.tsx`.
- [X] T036 [US2] Mount `SectionNav` in the detail view before the section list, write the measured height to the detail wrapper CSS variable, and keep the shared header non-sticky in `frontend/src/widgets/title-detail/ui/TitleDetailView.tsx`.
- [X] T037 [US2] Wire item activation with `preventDefault`, `scrollToTarget`, immediate active-state update, and focus transfer without history mutation in `frontend/src/widgets/title-detail/ui/SectionNav.tsx`.
- [X] T038 [US2] Derive navigation items from the same registry predicates used to render sections so empty non-Videos sections remove their item and target while failed sections remain reachable in `frontend/src/widgets/title-detail/ui/TitleDetailView.tsx`.
- [X] T039 [P] [US2] Update state tests for failed-section retry reachability and no navigation when no sections render in `frontend/src/pages/title-detail/ui/TitleDetailPage.states.test.tsx`.

**Checkpoint**: Sticky navigation works independently on top of the Overview and any rendered secondary sections.

---

## Phase 5: User Story 3 - Browse and play videos in one place (Priority: P1)

**Goal**: Rebuild the Videos section as a featured pre-activation cover plus a bounded video carousel using existing playback hooks, with no modal, no autoplay, no platform thumbnail, and at most one iframe.

**Independent Test**: Open titles with zero, one, and more than six videos. Verify default selection, cover artwork, disclosure adjacency, explicit activation, single iframe, rapid-selection safety, six-video initial bound, in-place expansion without a new request, accessible names, and distinct no-video/error/stale/unavailable states.

### Tests for User Story 3

- [X] T040 [P] [US3] Update activation, privacy, and keyboard tests for the `videos` section id and heading, default selected-but-not-playing cover, one-if-any iframe, and no pre-activation third-party request in `frontend/src/widgets/title-detail/ui/TrailerSection.activation.test.tsx` and `frontend/src/widgets/title-detail/ui/TrailerSection.privacy.test.tsx`.
- [X] T041 [P] [US3] Add carousel tests for video-card ordering, six-video initial bound, in-place reveal of the remaining bounded inventory, no new request, and one announcement in `frontend/src/widgets/title-detail/ui/TrailerList.test.tsx`.
- [X] T042 [P] [US3] Update video-card tests for title artwork, localized type, supplied title, available metadata only, selected/playing state in text, and accessible activation names in `frontend/src/widgets/title-detail/ui/TrailerItem.metadata.test.tsx` and `frontend/src/widgets/title-detail/ui/TrailerItem.official.test.tsx`.
- [X] T043 [P] [US3] Update page tests for the `videos` entry target, entry visibility only when at least one eligible video is reported, and capability-disabled omission in `frontend/src/pages/title-detail/ui/TitleDetailPage.trailer.test.tsx`.
- [X] T044 [P] [US3] Update rapid-selection tests to prove only the newest selection survives, the previous player unloads, and no background audio continues in `frontend/src/widgets/title-detail/ui/TrailerSection.selection.test.tsx` and `frontend/src/pages/title-detail/ui/TitleDetailPage.rapid.test.tsx`.
- [X] T045 [US3] Add `id="videos"`, a stable `videos` heading id, and registry presence for every capability-enabled state in `frontend/src/widgets/title-detail/ui/TrailerSection.tsx`.
- [X] T046 [US3] Rebuild `TrailerCover` as the featured pre-activation cover using the title's authorized backdrop or poster, supplied video metadata, disclosure, play control, and authorized external option in `frontend/src/widgets/title-detail/ui/TrailerCover.tsx`.
- [X] T047 [US3] Convert `TrailerList` to the shared `Carousel` with the six-video initial view, in-place expansion control, no inventory request, and one expansion announcement in `frontend/src/widgets/title-detail/ui/TrailerList.tsx`.
- [X] T048 [US3] Rebuild `TrailerItem` as a visual video card using title artwork, localized metadata, explicit activation, accessible name, and text/state indication for selected and playing in `frontend/src/widgets/title-detail/ui/TrailerItem.tsx`.
- [X] T049 [US3] Point the Overview trailer entry at the stable `videos` target while keeping its visible localized label and eligibility rule in `frontend/src/widgets/title-detail/ui/DetailActions.tsx`.

**Checkpoint**: Videos are fully usable in one place without modal, autoplay, platform thumbnails, or multiple players.

---

## Phase 6: User Story 4 - Browse visual collections efficiently (Priority: P2)

**Goal**: Convert cast, similar titles, and movie collection to the shared carousel in one row, with readable cards, keyboard access, and contained overflow; keep crew structured.

**Independent Test**: Use cast, similar, and collection carousels with mouse, keyboard, and touch at narrow and wide widths. Verify one labeled region and list per carousel, one row, arrow states, focus scrolling, card readability, empty omission, contained overflow, and no page-level horizontal scrolling.

### Tests for User Story 4

- [X] T050 [P] [US4] Update cast tests for carousel list items, preserved names/characters, preview limit, and long-name wrapping in `frontend/src/entities/catalog/ui/detail/CastList.test.tsx`.
- [X] T051 [P] [US4] Update related-title tests for catalog cards inside the carousel, preserved navigation targets, rating omission, and poster fallback in `frontend/src/entities/catalog/ui/detail/RelatedTitles.test.tsx`.
- [X] T052 [P] [US4] Add tests for stable `similar` and `collection` ids, carousel composition, stale/error/loading states, and loaded-empty omission in `frontend/src/widgets/title-detail/ui/RelatedSection.test.tsx`.
- [X] T053 [P] [US4] Update credits tests for the combined `cast` target, cast carousel, crew `h3` grouping, and loaded-empty omission in `frontend/src/widgets/title-detail/ui/CreditsSection.test.tsx`.
- [X] T054 [P] [US4] Update long-title tests for a wrapping or non-truncating reveal option that keeps full text available in `frontend/src/entities/catalog/ui/CatalogCard.longTitle.test.tsx`.
- [X] T055 [US4] Convert `CastList` into carousel-compatible list items with reserved portrait dimensions and no interactive card semantics in `frontend/src/entities/catalog/ui/detail/CastList.tsx`.
- [X] T056 [US4] Convert `RelatedTitles` into `CatalogCard` carousel items while preserving each card's route and accessible name in `frontend/src/entities/catalog/ui/detail/RelatedTitles.tsx`.
- [X] T057 [US4] Add the optional wrapping title treatment to `CatalogCard` without hiding metadata, actions, or rating attribution in `frontend/src/entities/catalog/ui/CatalogCard.tsx`.
- [X] T058 [US4] Update `CreditsSection` to render the cast carousel and the crew `h3` list inside one `cast` section target in `frontend/src/widgets/title-detail/ui/CreditsSection.tsx`.
- [X] T059 [US4] Update `RelatedSection` to accept a stable section id for `similar` and `collection`, render the related titles in a carousel, and remove the section on a loaded empty list in `frontend/src/widgets/title-detail/ui/RelatedSection.tsx`.
- [X] T060 [US4] Wire the `cast`, `similar`, and `collection` ids and presence into the composed view and update registry-order assertions in `frontend/src/widgets/title-detail/ui/TitleDetailView.tsx` and `frontend/src/widgets/title-detail/ui/TitleDetailView.test.tsx`.

**Checkpoint**: Visual collections occupy one row, remain accessible, and no longer expand vertically into multiple grid rows.

---

## Phase 7: User Story 5 - Explore a TV show's structure (Priority: P2)

**Goal**: Convert the season selector to a non-wrapping horizontal strip and keep a complete chronological episode list with the shared disclosure, while preserving address, selection, and announcement behavior.

**Independent Test**: Open shows with one season, many seasons, specials, and an empty season. Verify the horizontal strip, reachability, address replacement, selected state, announcement, complete episode list, disclosure parity, seasons stability during changes, and no seasons for movies.

### Tests for User Story 5

- [X] T061 [P] [US5] Update season-selector tests for a non-wrapping horizontal strip, 44×44 targets, accessible labels, selected and specials states, and address replacement in `frontend/src/features/select-season/ui/SeasonSelector.test.tsx`.
- [X] T062 [P] [US5] Add tests for the single `seasons` section target, `Seasons` `h2`, `Episodes` `h3`, loading/error states, and no movie rendering in `frontend/src/widgets/title-detail/ui/SeasonEpisodesSection.test.tsx`.
- [X] T063 [P] [US5] Update episode-list tests for complete provider-order episodes and shared disclosure parity in `frontend/src/entities/catalog/ui/detail/EpisodeList.test.tsx`.
- [X] T064 [P] [US5] Update page season tests to prove selection does not jump sections, the active item stays on Seasons, episodes refresh, and announcements occur once in `frontend/src/pages/title-detail/ui/TitleDetailPage.season.test.tsx`.
- [X] T065 [US5] Convert `SeasonSelector` to a contained, horizontally scrollable, snapping, non-wrapping single-select strip with reserved item widths and no layout wrap in `frontend/src/features/select-season/ui/SeasonSelector.tsx`.
- [X] T066 [US5] Add the stable `seasons` id and adjust the episode grouping to an `Episodes` `h3` inside the Seasons section in `frontend/src/widgets/title-detail/ui/SeasonEpisodesSection.tsx`.
- [X] T067 [US5] Confirm and align the episode overview with the shared `ExpandableText` disclosure, including localized labels and preview threshold, in `frontend/src/entities/catalog/ui/detail/EpisodeList.tsx`.
- [X] T068 [US5] Wire the TV-only `seasons` section presence and registry entry in the composed view without changing movie composition in `frontend/src/widgets/title-detail/ui/TitleDetailView.tsx`.

**Checkpoint**: TV structure is compact, reachable, and stable while movies remain free of seasons and episodes.

---

## Phase 8: User Story 6 - Use compact controls with clear meaning (Priority: P2)

**Goal**: Ensure every new or changed compact control has a localized accessible name, visible states, sufficient hit area, and no invented capability.

**Independent Test**: Inspect carousel arrows, navigation items, disclosure controls, and season controls with pointer, keyboard, screen reader, and high zoom. Verify names, disabled states, 44×44 hit areas, focus visibility, no tooltip-only naming, and no invented share or search actions.

- [X] T069 [P] [US6] Extend control tests for accessible names that include control purpose and direction, visible focus, disabled ends, and 44×44 hit areas in `frontend/src/shared/ui/Carousel.a11y.test.tsx` and `frontend/src/widgets/title-detail/ui/SectionNav.test.tsx`.
- [X] T070 [US6] Ensure chevron icons are `aria-hidden`, use `currentColor`, keep consistent family/stroke/size, and never carry sole state meaning in `frontend/src/shared/ui/icons/ChevronIcon.tsx`, `frontend/src/shared/ui/Carousel.tsx`, and `frontend/src/widgets/title-detail/ui/SectionNav.tsx`.
- [X] T071 [P] [US6] Add assertions that no share, search, download, or other absent action is rendered on the detail page in `frontend/src/pages/title-detail/ui/TitleDetailPage.a11y.test.tsx`.
- [X] T072 [US6] Adjust carousel, navigation, and season control sizing and spacing so adjacent hit areas do not overlap and the visible focus indicator is never clipped in `frontend/src/shared/ui/Carousel.tsx`, `frontend/src/widgets/title-detail/ui/SectionNav.tsx`, and `frontend/src/features/select-season/ui/SeasonSelector.tsx`.

**Checkpoint**: Compact controls are unambiguous, keyboard-operable, and meet the target-size standard.

---

## Phase 9: User Story 7 - Use the redesigned page on any device or with assistive technology (Priority: P3)

**Goal**: Complete responsive, accessibility, reduced-motion, and English/Spanish coverage across the redesigned page.

**Independent Test**: Complete the full detail journey at 360, 768, 1024, and 1440 widths, at 200% zoom, with keyboard only, with a screen reader, and in both locales. Verify no page-level horizontal overflow, no clipping, one `h1`, labeled landmarks and carousels, no traps, no raw keys, and suppressed non-essential motion.

- [X] T073 [P] [US7] Add all new English navigation, carousel, video, extended-facts, and announcement copy under the existing `detail` namespace in `frontend/src/shared/i18n/resources/en.json`.
- [X] T074 [P] [US7] Add Spanish parity for every new key with no raw keys and no translated provider titles in `frontend/src/shared/i18n/resources/es.json`.
- [X] T075 [US7] Extend the English/Spanish parity and key-usage test for the new navigation, carousel, video, disclosure, and extended-facts labels in `frontend/src/shared/i18n/detailResources.test.ts`.
- [X] T076 [P] [US7] Update responsive structure tests for one-row carousels, seasonal strip containment, identity-before-artwork, and no page-level horizontal overflow at supported widths in `frontend/src/pages/title-detail/ui/TitleDetailPage.responsive.test.tsx`.
- [X] T077 [P] [US7] Update surface axe and semantic tests for labeled navigation, labeled carousels, logical `h2`/`h3` order, and no critical or serious violations in movie, TV, empty, stale, error, not-found, and failed-section states in `frontend/src/pages/title-detail/ui/TitleDetailPage.surfaces.a11y.test.tsx`.
- [X] T078 [P] [US7] Add English and Spanish long-label and long-provider-title tests for navigation, carousels, and season controls in `frontend/src/pages/title-detail/ui/TitleDetailPage.locale.test.tsx`.
- [X] T079 [US7] Update the keyboard journey test for skip link, header, navigation, Overview actions, carousels, videos, seasons, episodes, and provider details without traps in `frontend/src/pages/title-detail/ui/TitleDetailPage.keyboard.test.tsx`.
- [X] T080 [US7] Add reduced-motion tests proving navigation activation and carousel movement are immediate without losing state in `frontend/src/pages/title-detail/ui/TitleDetailPage.motion.test.tsx`.

**Checkpoint**: The redesigned page is usable across devices, zoom levels, assistive technology, and both locales.

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: Final verification, manual evidence, and scope audit.

- [X] T081 Run the full frontend quality gates (`npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`) and resolve failures without weakening coverage, including the coverage thresholds enforced by `npm run test`; configuration lives in `frontend/package.json`.
- [X] T082 Execute automated acceptance scenarios A–F in `specs/010-detail-page-redesign/quickstart.md` and record pass/fail evidence.
- [ ] T083 Execute the manual real-browser checklist at 360, 768, 1024, and 1440 CSS pixels, at 200% zoom, with keyboard, screen reader, reduced motion, and both locales, and capture the required screenshots/recordings using the protocol in `specs/010-detail-page-redesign/quickstart.md`.
- [ ] T084 Record the SC-002 baseline and redesign measurement (same fixture, browser, viewport, zoom, and method) with the guardrails from `specs/010-detail-page-redesign/quickstart.md`.
- [X] T085 Audit the final diff against `specs/010-detail-page-redesign/plan.md` and `specs/010-detail-page-redesign/spec.md`: confirm no dependency, backend, route, provider, data-field, persistence, or unrelated-page change, and confirm English/Spanish parity.

---

## Analysis Follow-ups (added by /speckit.analyze)

**Purpose**: Close the coverage and documentation gaps found by the specification analysis. Each
task belongs to the user story shown; complete it before that story's checkpoint. T086 is a
constitutional documentation gate and MUST complete before carousel implementation begins.

- [X] T086 [P] Record the deliberate contained horizontal-scrolling exception for carousels and the season strip, including its scope and remediation intent, in `docs/adr/0008-contained-horizontal-scrolling-detail-carousels.md`, and link it from `specs/010-detail-page-redesign/plan.md` and `specs/010-detail-page-redesign/spec.md`.
- [X] T087 [P] [US3] Add tests proving an interface-language change during active video playback localizes Walplay-owned labels without interrupting playback, restarting the player, or refetching the inventory, in `frontend/src/widgets/title-detail/ui/TrailerSection.language.test.tsx` and `frontend/src/widgets/title-detail/ui/TrailerSection.activation.test.tsx`.
- [X] T088 [P] [US3] Add tests proving the Overview trailer entry targets `videos`, scrolls to the section, moves focus to it, and adds no history entry or address change, in `frontend/src/pages/title-detail/ui/TitleDetailPage.trailer.test.tsx` and `frontend/src/widgets/title-detail/ui/DetailActions.test.tsx`.
- [X] T089 [P] [US4] Add carousel tests for reserved card and image dimensions, failed-image fallback, and continued carousel operability in `frontend/src/shared/ui/Carousel.test.tsx` and `frontend/src/entities/catalog/ui/detail/RelatedTitles.test.tsx`.
- [X] T090 [P] [US6] Add tests that any implemented tooltip appears on hover and focus, is not the only accessible name, and does not obscure adjacent content, in `frontend/src/shared/ui/Carousel.a11y.test.tsx` and `frontend/src/widgets/title-detail/ui/SectionNav.test.tsx`.
- [X] T091 [P] [US7] Add availability presence tests proving a truthful unsupported-region or no-offer state keeps the Where to watch section and navigation item rendered while the capability is enabled, and that disabling the capability removes both, in `frontend/src/pages/title-detail/ui/TitleDetailPage.availability.test.tsx` and `frontend/src/pages/title-detail/ui/TitleDetailPage.navigation.test.tsx`.
- [X] T092 [P] [US2] Add announcement tests proving section retry, loaded-section, and failure states announce once and that scroll-driven active-section changes do not announce, in `frontend/src/pages/title-detail/ui/TitleDetailPage.states.test.tsx` and `frontend/src/widgets/title-detail/ui/SectionNav.test.tsx`.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; run first.
- **Foundational (Phase 2)**: Depends on Setup; blocks every user story.
- **US1 (Phase 3)**: Depends on Foundational; delivers the MVP Overview.
- **US2 (Phase 4)**: Depends on Foundational and the Overview target from US1.
- **US3 (Phase 5)**: Depends on Foundational, the Overview action row from US1, and the `videos` target.
- **US4 (Phase 6)**: Depends on Foundational (`Carousel`, registry) and the composed view from US1.
- **US5 (Phase 7)**: Depends on Foundational (`ExpandableText`, registry) and the composed view from US1.
- **US6 (Phase 8)**: Depends on US2 (`SectionNav`), US3/US4 (`Carousel` usage), and US5 (`SeasonSelector`).
- **US7 (Phase 9)**: Depends on all preceding stories because it validates their combined behavior.
- **Polish (Phase 10)**: Depends on all desired stories.

### Analysis follow-up dependencies

- **T086**: Documentation gate; complete before Phase 2 carousel implementation begins.
- **T087, T088**: Belong to US3; complete before the US3 checkpoint.
- **T089**: Belongs to US4; complete before the US4 checkpoint.
- **T090**: Belongs to US6; complete before the US6 checkpoint.
- **T091**: Belongs to US7; complete before the US7 checkpoint.
- **T092**: Belongs to US2; complete before the US2 checkpoint.
- These tasks are listed together for auditability, not as a separate delivery phase. They must be folded into the story phases named above.

### User Story Dependencies

- **US1 (P1)**: No story dependency after Foundational.
- **US2 (P1)**: Requires US1's `overview` target and registry integration.
- **US3 (P1)**: Requires US1's action row for the trailer entry target; the Videos section itself is independent.
- **US4 (P2)**: Requires the shared `Carousel` and registry; integrates with US1's composed view.
- **US5 (P2)**: Requires the shared disclosure and registry; integrates with US1's composed view.
- **US6 (P2)**: Validates and adjusts controls introduced by US2–US5.
- **US7 (P3)**: Cross-cutting validation after all stories.

### Within Each User Story

- Write or update tests first and confirm they fail for the intended reason.
- Models and registry entries before composition.
- Presentational components before integration into `TitleDetailView`.
- Story complete and independently validated before the next priority.

### Parallel Opportunities

- Setup tasks are sequential baseline checks.
- Foundational test tasks on different files can run in parallel.
- US1 tests on different files can run in parallel; `DetailFacts`, `DetailHero`, and `DetailOverview` implementation touch separate files and can run in parallel after their tests exist.
- US2 test files can run in parallel; hook and component implementation are separate files but integration into `TitleDetailView` is sequential.
- US3 test files can run in parallel; `TrailerCover`, `TrailerList`, and `TrailerItem` implementation touch separate files.
- US4 test files can run in parallel; `CastList`, `RelatedTitles`, `CatalogCard`, `CreditsSection`, and `RelatedSection` are separate files.
- US5 test files can run in parallel; `SeasonSelector`, `SeasonEpisodesSection`, and `EpisodeList` are separate files.
- US7 English and Spanish resource tasks touch different files and can run in parallel.
- **Conflict note**: `TitleDetailView.tsx` is edited by US1, US2, US4, and US5, and `DetailActions.tsx` is edited by US1 and US3. Serialize those specific tasks even when other tasks in the same story run in parallel.

---

## Parallel Example: User Story 1

```bash
# Launch the US1 test updates together:
Task: "Update fact-group tests in frontend/src/entities/catalog/ui/detail/DetailFacts.test.tsx"
Task: "Update hero tests in frontend/src/entities/catalog/ui/detail/DetailHero.test.tsx"
Task: "Update synopsis tests in frontend/src/entities/catalog/ui/detail/DetailOverview.test.tsx"
Task: "Add Overview composition tests in frontend/src/widgets/title-detail/ui/OverviewSection.test.tsx"

# Then launch independent implementation files together:
Task: "Add group prop in frontend/src/entities/catalog/ui/detail/DetailFacts.tsx"
Task: "Add primaryDetails slot in frontend/src/entities/catalog/ui/detail/DetailHero.tsx"
Task: "Convert synopsis block in frontend/src/entities/catalog/ui/detail/DetailOverview.tsx"
```

## Parallel Example: User Story 3

```bash
Task: "Update activation/privacy tests in frontend/src/widgets/title-detail/ui/TrailerSection.activation.test.tsx"
Task: "Add carousel tests in frontend/src/widgets/title-detail/ui/TrailerList.test.tsx"
Task: "Update card metadata tests in frontend/src/widgets/title-detail/ui/TrailerItem.metadata.test.tsx"
Task: "Update page trailer tests in frontend/src/pages/title-detail/ui/TitleDetailPage.trailer.test.tsx"
```

## Parallel Example: User Story 4

```bash
Task: "Update cast tests in frontend/src/entities/catalog/ui/detail/CastList.test.tsx"
Task: "Update related-title tests in frontend/src/entities/catalog/ui/detail/RelatedTitles.test.tsx"
Task: "Add RelatedSection tests in frontend/src/widgets/title-detail/ui/RelatedSection.test.tsx"
Task: "Update credits tests in frontend/src/widgets/title-detail/ui/CreditsSection.test.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup.
2. Complete Phase 2: Foundational.
3. Complete Phase 3: User Story 1.
4. **STOP and VALIDATE**: Test the Overview independently for a movie and a TV show at desktop and narrow widths.
5. Demo the Overview composition before adding navigation and carousel work.

### Incremental Delivery

1. Setup + Foundational → shared primitives and registry ready.
2. Add US1 → validate the Overview → deliver the MVP.
3. Add US2 → validate sticky navigation independently.
4. Add US3 → validate video browsing and playback.
5. Add US4 → validate carousels.
6. Add US5 → validate TV structure.
7. Add US6 → validate compact controls.
8. Add US7 → complete responsive, accessibility, and localization validation.
9. Polish → run quality gates, manual browser evidence, and SC-002 measurement.

### Parallel Team Strategy

1. One developer completes Setup and Foundational.
2. After Foundational:
   - Developer A: US1 (Overview composition).
   - Developer B: prepares US2 tests and hook while US1 lands, then integrates navigation.
   - Developer C: prepares US3/US4 test files and presentational components that do not touch `TitleDetailView.tsx`.
   - Developer D: prepares US5 season/episode work and localization resources.
3. Serialize edits to shared files (`TitleDetailView.tsx`, `DetailActions.tsx`, `shared/ui/index.ts`) and integrate through review.
4. US7 validates the combined result; Polish closes the quality gates and manual evidence.

---

## Notes

- `[P]` marks different-file, no-dependency work; it does not override the shared-file conflict note.
- T086–T092 close the specification-analysis gaps and belong to the user stories tagged on each task.
- Tests are required by the specification's **Testing Expectations** section, not optional.
- Do not add a dependency, browser-test harness, endpoint, provider, field, persistence, route, or shared-shell change.
- Do not fabricate screenshots or claim jsdom proves sticky, touch, hit-area, or overflow behavior; those require the manual real-browser checklist.
- Commit after each task or logical group, but only with explicit authorization.
- Stop at each checkpoint to validate the story independently.
