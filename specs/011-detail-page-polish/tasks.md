---

description: "Task list for Movie and TV Detail Pages UI Polish"
---

# Tasks: Movie and TV Detail Pages UI Polish

**Input**: Design documents from `/specs/011-detail-page-polish/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`,
`contracts/detail-ui-contract.md`, `contracts/credits-person-contract.md`, `quickstart.md`

**Tests**: Included because the specification's **Testing Requirements** section explicitly requires
new and updated automated coverage. Tests use the existing Vitest, React Testing Library, jest-dom,
user-event, and vitest-axe stack. No end-to-end or visual-regression framework is added.

**Organization**: Tasks are grouped by user story so each story can be implemented, tested, and
demonstrated independently after the shared foundation.

**Scope guard**: Frontend presentation and interaction only, plus the single authorized backend
credits `personId` mapping. Do not add a dependency, endpoint, provider request, metadata source,
route, URL fragment, history entry, persistence, season artwork, JustWatch logo, or destination.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel with other tasks in the same batch; different files and no dependency
  on an incomplete task.
- **[Story]**: Maps the task to the user story in `spec.md` (`US1`–`US9`).
- Every task includes an exact file path.

## Path Conventions

- Repository is a two-application web project: `frontend/` and `backend/`.
- Frontend paths follow the existing Feature-Sliced Design structure under `frontend/src/`.
- Feature documentation lives under `specs/011-detail-page-polish/`; the durable decision record is
  `docs/adr/0009-detail-disclosure-dialogs-and-service-marks.md`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirm the documentation gate and add the shared constants, tokens, and icons used by
multiple user stories.

- [X] T001 Verify `docs/adr/0009-detail-disclosure-dialogs-and-service-marks.md` records the custom-modal decision, the approved disclosure supersessions, and the TMDB/JustWatch service-mark decisions; update it only if the implementation diverges from the approved plan (documentation gate before UI changes).
- [X] T002 [P] Add the approved TMDB web base, person path (`/person`), and TMDB availability host allowlist as named typed constants in `frontend/src/shared/config/tmdb.ts`; no environment-specific URL, credentials, or new destination is introduced.
- [X] T003 [P] Add the shared selected-surface class language (accent `primary` border, subtle `primary`-derived background, and a `focus-visible` treatment distinct from selection) in `frontend/src/shared/lib/selectionStyles.ts`; use semantic tokens only.
- [X] T004 [P] Add inline SVG action icons with `aria-hidden="true"`, `focusable="false"`, and `currentColor` in `frontend/src/shared/ui/icons/` (`BookmarkIcon.tsx`, `HeartIcon.tsx`, `PlayIcon.tsx`, `YouTubeIcon.tsx`, `InfoIcon.tsx`, `ExternalLinkIcon.tsx`, `ArrowLeftIcon.tsx`); no icon dependency.

**Checkpoint**: Shared constants, selected-surface language, and icons exist without changing page behavior.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared accessible primitives required by every user story. No user story work begins
until this phase is complete.

**⚠️ CRITICAL**: Write the tests first and confirm they fail for the intended reason before implementation.

- [X] T005 [P] Write tooltip tests for hover and keyboard-focus display, `aria-describedby` only while open, Escape dismissal, dismissal when a dialog opens, no interactive content, reduced-motion transition behavior, and no supplemental UI request in `frontend/src/shared/ui/Tooltip.test.tsx`.
- [X] T006 Implement `useTooltip` and the `Tooltip` surface with focus/hover activation, `aria-describedby` association, Escape dismissal, a global dialog-open dismissal path, and reduced-motion-safe transitions in `frontend/src/shared/ui/useTooltip.ts` and `frontend/src/shared/ui/Tooltip.tsx`; no tooltip library.
- [X] T007 [P] Write `CircleIconControl` tests for the discriminated button/link API, required localized `aria-label`, `aria-pressed`, `aria-busy`, disabled behavior, `target="_blank"` plus `rel="noopener noreferrer"` for external links, 44×44 CSS px hit area, and visible focus in `frontend/src/shared/ui/CircleIconControl.test.tsx`.
- [X] T008 Implement `CircleIconControl` as a small circular elevated button or link, with inline decorative icon content, selected and pending states, and a focus indicator distinct from selection in `frontend/src/shared/ui/CircleIconControl.tsx`; no button, dialog, or icon dependency.
- [X] T009 [P] Write `Dialog` tests for `role="dialog"`, `aria-modal="true"`, accessible name and description, focus entry, Tab/Shift+Tab containment, Escape, close control, body scroll lock, background inertness, focus restoration, reduced-motion transition behavior, and long-content scrolling in `frontend/src/shared/ui/Dialog.test.tsx`.
- [X] T010 Implement the portal-based `Dialog` with focus entry, containment, Escape and close handling, body scroll lock, `inert` on the application root when present, focus restoration to the trigger, and reduced-motion-safe transitions in `frontend/src/shared/ui/Dialog.tsx`; do not use native `<dialog>` because jsdom 26 does not implement `showModal`.
- [X] T011 [P] Write `ImageWithFallback` tests for failed-image state, fallback node rendering, failure-state reset when `src` changes, reserved container dimensions and aspect ratio, a pending/loading state that stays distinguishable from the failed fallback, decorative versus named fallbacks, and passthrough of `srcSet`, `sizes`, `loading`, and `decoding` in `frontend/src/shared/ui/ImageWithFallback.test.tsx`.
- [X] T012 Implement `ImageWithFallback` so the container and aspect ratio remain outside the primitive, `onError` swaps to the supplied fallback, no broken-image indicator remains, and a changed `src` retries in `frontend/src/shared/ui/ImageWithFallback.tsx`; no image service or proxy.
- [X] T013 Export `CircleIconControl`, `Dialog`, `Tooltip`, `useTooltip`, `ImageWithFallback`, and the new icons through `frontend/src/shared/ui/index.ts` without exposing internal modules.

**Checkpoint**: Shared accessible primitives exist with tests. User story work can begin.

---

## Phase 3: User Story 1 - The navigation always shows where I am (Priority: P1) 🎯 MVP

**Goal**: Keep exactly one sticky-navigation item current after click-triggered, programmatic, manual,
and smooth scrolling, including at the document end and when a section disappears.

**Independent Test**: Activate each navigation item, pass intermediate sections during a simulated
smooth scroll, interrupt a scroll manually, reach the document end, remove a rendered section, and use
reduced motion; verify exactly one current item, no stale lock, no URL fragment, and no history entry.

### Tests for User Story 1

- [X] T014 [P] [US1] Extend hook tests for immediate activation state, the pending-target lock, intermediate-section suppression, `scrollend` and bounded-timer settle, manual `wheel`/`touchstart`/scroll-key cancellation, document-end clamping, section-removal recovery, nav-height and viewport-resize recalculation, reduced motion, and change-only rAF-coalesced writes in `frontend/src/widgets/title-detail/model/useSectionNavigation.test.tsx`.
- [X] T015 [P] [US1] Add page-level assertions that exactly one navigation item exposes `aria-current="location"` during and after activation, and that no `pushState`, `replaceState`, hash change, or route-state change occurs in `frontend/src/pages/title-detail/ui/TitleDetailPage.navigation.test.tsx`.

### Implementation for User Story 1

- [X] T016 [US1] Implement `pendingTargetId`, immediate activation selection, activation-scroll suppression, settle detection, manual-input cancellation, section-removal recovery, and reduced-motion handling in `frontend/src/widgets/title-detail/model/useSectionNavigation.ts`, preserving the existing passive scroll listener and measured navigation offset.
- [X] T017 [US1] Update `frontend/src/widgets/title-detail/ui/SectionNav.tsx` so the hook-derived current item is the only `aria-current` target, the measured navigation height remains applied, and no URL fragment or history mutation is added.

**Checkpoint**: Navigation is independently correct after click, manual scroll, document end, section removal, and reduced motion.

---

## Phase 4: User Story 2 - Compact actions stay understandable and operable (Priority: P1)

**Goal**: Present watchlist, favorites, and trailer entry as circular icon controls with localized
names, tooltips, selected states, and preserved behavior; keep the return action as a text link.

**Independent Test**: Render a movie with personal lists and trailers enabled; verify three icon
controls, tooltips, names, selected/pressed states, keyboard focus, saved-state updates, the guest
storage notice, and a text return link with a left-arrow icon.

### Tests for User Story 2

- [X] T018 [P] [US2] Update action tests for circular icon-only watchlist, favorites, and trailer controls; localized accessible names and tooltips; `aria-pressed`; pending and failure feedback; trailer focus transfer; visible text return link; and the visible guest-storage notice in `frontend/src/widgets/title-detail/ui/DetailActions.test.tsx` and `frontend/src/widgets/title-detail/ui/DetailActions.personalLists.test.tsx`.

### Implementation for User Story 2

- [X] T019 [US2] Add `SaveToListIconControl` as a thin icon presentation over the existing saved-title hook, preserving pending, failure, announcement, capability gating, and selected state in `frontend/src/features/toggle-saved-title/ui/SaveToListIconControl.tsx`; do not change storage or persistence behavior.
- [X] T020 [US2] Replace the text watchlist, favorites, and trailer-entry actions in `frontend/src/widgets/title-detail/ui/DetailActions.tsx` with `CircleIconControl` instances using the new icons and tooltips, keep the trailer entry's scroll-and-focus behavior, and keep the storage notice visible below the controls.
- [X] T021 [US2] Update the return action in `frontend/src/pages/title-detail/ui/TitleDetailPage.tsx` to remain a localized text link with a decorative left-arrow icon and secondary styling; it must never become icon-only.
- [X] T022 [US2] Add or reuse English and Spanish keys for the watchlist, favorites, and trailer action names and tooltips in `frontend/src/shared/i18n/resources/en.json` and `frontend/src/shared/i18n/resources/es.json`; no hardcoded user-facing string is added.

**Checkpoint**: Overview actions are compact, understandable, keyboard-operable, and behaviorally unchanged.

---

## Phase 5: User Story 3 - Video actions are compact, every video is reachable, and privacy is preserved (Priority: P1)

**Goal**: Replace video-card text actions with play and YouTube icon controls, render the complete
delivered video inventory through the shared `Carousel`, remove progressive expansion, and preserve
explicit activation and zero pre-activation third-party contact.

**Independent Test**: With more than six delivered videos, verify every card is present initially, no
expansion control exists, the carousel traverses first-to-last with correct boundary states, and no
iframe, player, media load, or third-party playback request exists before explicit activation.

### Tests for User Story 3

- [X] T023 [P] [US3] Rewrite inventory tests for 1, 6, 7, and 24 videos: every delivered card is present on initial render, no display slice exists, no "Show more videos"/"Show fewer videos" control or expansion announcement exists, boundary controls disable at the ends or hide when not scrollable, empty inventory renders no carousel controls, later-video selection works without expansion, and boundary controls recalculate after resize, rotation, or interface-language change in `frontend/src/widgets/title-detail/ui/TrailerList.test.tsx`.
- [X] T024 [P] [US3] Add video-action tests for circular play and YouTube controls, localized names and tooltips, selection and playing states, the adjacent external-action information control, absence of the external and information controls when no authorized `externalUrl` exists, and the exact external URL with `target="_blank"` and `rel="noopener noreferrer"` in `frontend/src/widgets/title-detail/ui/TrailerItem.actions.test.tsx`.

### Implementation for User Story 3

- [X] T025 [US3] Rewrite `frontend/src/widgets/title-detail/ui/TrailerList.tsx` to pass every delivered video to the existing shared `Carousel` in ranking order, remove `expanded`, the display slice, the show-more/show-fewer control, and the expansion announcement, and preserve empty, stale, error, and retry states; leave the permanent disclosure removal to US4.
- [X] T026 [US3] Replace the text actions in `frontend/src/widgets/title-detail/ui/TrailerItem.tsx` with `CircleIconControl` play and YouTube controls plus an adjacent information control; preserve per-video activation names, selection/playing semantics, external destination behavior, and the no-pre-activation privacy contract.
- [X] T027 [US3] Update `frontend/src/widgets/title-detail/ui/TrailerCover.tsx` to use the same circular play, YouTube, and information controls for the featured video while keeping its existing playback and external behavior; do not add a permanent explanatory paragraph.
- [X] T028 [US3] Remove the frontend display-limit constant `TRAILER_MAX_VISIBLE` and its exports from `frontend/src/entities/catalog/model/trailer.ts`, `frontend/src/shared/config/trailerPlatform.ts`, and `frontend/src/entities/catalog/index.ts`; keep `TRAILER_MAX_INVENTORY` and the backend/provider inventory cap unchanged and update all remaining references.
- [X] T029 [US3] Add English and Spanish keys for video play, YouTube, and external-action information names and tooltips in `frontend/src/shared/i18n/resources/en.json` and `frontend/src/shared/i18n/resources/es.json`; remove obsolete expansion and expansion-announcement copy only after no code references it.

**Checkpoint**: Every delivered video is visible and reachable, with compact actions and unchanged privacy behavior.

---

## Phase 6: User Story 4 - Legal and explanatory information is available without permanent clutter (Priority: P1)

**Goal**: Move the complete YouTube disclosure and complete JustWatch disclaimer into one reusable
dialog opened from distinct circular information controls, preserving all content and links.

**Independent Test**: Open each dialog with pointer and keyboard, verify the complete content, Terms
and Privacy URLs, English/Spanish copy, focus entry and restoration, Escape and close behavior,
containment, background inertness, and scrolling; verify no permanent disclosure paragraph remains.

### Tests for User Story 4

- [X] T030 [P] [US4] Write YouTube disclosure dialog tests for the complete existing disclosure, unchanged Terms of Service and Privacy Policy URLs, title and description, focus entry, Tab containment, Escape, close control, focus restoration, background inertness, and scroll containment in `frontend/src/widgets/title-detail/ui/DisclosureDialog.test.tsx`.
- [X] T031 [P] [US4] Write JustWatch dialog tests for the complete disclaimer in English and Spanish, the localized title, switching the interface language while the dialog is open without stale text, and the same dialog behavior in `frontend/src/widgets/title-detail/ui/DisclosureDialog.locale.test.tsx`.

### Implementation for User Story 4

- [X] T032 [US4] Implement the reusable `DisclosureDialog` wrapper over the shared `Dialog`, supporting a title, description, body content, optional links, and a localized close action in `frontend/src/widgets/title-detail/ui/DisclosureDialog.tsx`; one component serves both disclosures, and tooltips remain concise.
- [X] T033 [US4] Remove the permanent YouTube disclosure from `frontend/src/widgets/title-detail/ui/TrailerSection.tsx` and `frontend/src/widgets/title-detail/ui/TrailerCover.tsx` (including the `TrailerDisclosure` rendering) and add one section-level circular information trigger that opens the complete YouTube disclosure dialog; keep the per-video external-action information control separate and distinct.
- [X] T034 [US4] Remove the permanent JustWatch disclaimer from `frontend/src/widgets/title-detail/ui/AvailabilitySection.tsx` and add a Where to watch circular information trigger that opens the complete JustWatch disclaimer dialog in the active language; keep the short JustWatch text attribution visible and non-interactive.
- [X] T035 [US4] Add or move English and Spanish dialog titles, descriptions, close labels, YouTube disclosure copy, Terms/Privacy labels, and the complete JustWatch disclaimer in `frontend/src/shared/i18n/resources/en.json` and `frontend/src/shared/i18n/resources/es.json`; do not shorten, reword, or replace any disclosure content or URL.

**Checkpoint**: Both complete disclosures are reachable through one accessible dialog, and no partial permanent copy remains.

---

## Phase 7: User Story 5 - Selected states are clear without extra text (Priority: P2)

**Goal**: Remove visible "Selected" labels from video cards, the featured cover, and seasons while
keeping the shared selected-surface treatment and the semantic selected state.

**Independent Test**: Select a video and a season; verify the accent border and subtle background, no
visible "Selected" text, one `aria-current` or retained `aria-pressed`, focus visually distinct from
selection, and unchanged playback and episode-loading behavior.

### Tests for User Story 5

- [X] T036 [P] [US5] Write selected-video tests for no visible "Selected" label, shared selected-surface classes on video cards and the featured cover, one `aria-current` per selected card, consistent `aria-pressed` on the play control, and focus styling distinct from selection in `frontend/src/widgets/title-detail/ui/TrailerItem.selected.test.tsx`.
- [X] T037 [P] [US5] Update season tests for no visible "Selected" label, the same selected-surface language as video cards, retained `aria-pressed`, unchanged season address behavior, and unchanged episode loading in `frontend/src/features/select-season/ui/SeasonSelector.test.tsx`.

### Implementation for User Story 5

- [X] T038 [US5] Apply `selectionStyles` to selected video cards and the featured cover and remove the visible selected text from `frontend/src/widgets/title-detail/ui/TrailerItem.tsx` and `frontend/src/widgets/title-detail/ui/TrailerCover.tsx`, preserving `aria-current` and the distinct focus treatment.
- [X] T039 [US5] Apply the same `selectionStyles` language to the selected season and remove its visible selected text in `frontend/src/features/select-season/ui/SeasonSelector.tsx`, preserving `aria-pressed`, selection, address, and episode loading.
- [X] T040 [US5] Remove obsolete selected-label keys now rendered by no component from `frontend/src/shared/i18n/resources/en.json` and `frontend/src/shared/i18n/resources/es.json`, and update any resource-parity assertions that name them.

**Checkpoint**: Selection is visually clear and semantically exposed without visible labels, and focus remains distinct.

---

## Phase 8: User Story 6 - Where to watch is readable at a glance (Priority: P2)

**Goal**: Present each streaming provider as a centered logo inside a 48–52 px circular elevated
container with a named fallback and accessible name/tooltip, without making the entry interactive.

**Independent Test**: Render providers with logos, without logos, and with a failing logo; verify the
circular treatment, contain behavior, accessible name, tooltip, fallback, no adjacent name, and no
link/button role or click action.

### Tests for User Story 6

- [X] T041 [P] [US6] Write `ProviderBadge` tests for the 48–52 px circular container, centered `object-contain` logo, no adjacent provider-name text, accessible name and tooltip from the supplied name, initials fallback, no broken-image indicator, recovery when a successful logo source changes and then fails, no link/button role, and no click action in `frontend/src/widgets/title-detail/ui/ProviderBadge.test.tsx`.
- [X] T042 [P] [US6] Update availability-logo tests for circular badges, missing and failed logos, preserved category grouping/order/freshness, and no interactive provider semantics in `frontend/src/widgets/title-detail/ui/AvailabilitySection.logos.test.tsx`.

### Implementation for User Story 6

- [X] T043 [US6] Implement `ProviderBadge` using `ImageWithFallback` inside the circular container, exposing the provider name as the accessible name and tooltip and showing initials in the same container on failure in `frontend/src/widgets/title-detail/ui/ProviderBadge.tsx`; do not add a link, button, or provider destination.
- [X] T044 [US6] Replace the provider logo plus adjacent-name presentation in `frontend/src/widgets/title-detail/ui/AvailabilitySection.tsx` with `ProviderBadge`, preserving the existing provider-name source, category grouping, ordering, freshness, and logo-authorization gate.
- [X] T045 [US6] Add or reuse English and Spanish provider-badge tooltip and fallback-label keys in `frontend/src/shared/i18n/resources/en.json` and `frontend/src/shared/i18n/resources/es.json`; provider names remain untranslated.

**Checkpoint**: Providers are recognizable at a glance, named for assistive technology, and plainly informational.

---

## Phase 9: User Story 7 - Images fail gracefully everywhere (Priority: P2)

**Goal**: Apply the shared image fallback primitive to every detail-page image category while
preserving container aspect ratios, dimensions, `object-fit`, `srcSet`, `sizes`, lazy loading, and
decoding behavior.

**Independent Test**: Force failures for posters, related/collection posters, backdrops, video
artwork, episode stills, and cast/crew portraits; verify each container keeps its dimensions and no
broken-image icon or layout shift appears, and that a failed video artwork does not remove its card.

### Tests for User Story 7

- [X] T046 [P] [US7] Write poster, related-title, and collection-artwork fallback tests for stable 2:3 containers, shared fallback content, no broken image, and preserved `srcSet`/`sizes` in `frontend/src/entities/catalog/ui/CatalogCard.fallback.test.tsx` and `frontend/src/entities/catalog/ui/detail/RelatedTitles.fallback.test.tsx`.
- [X] T047 [P] [US7] Write backdrop, episode-still, and video-artwork fallback tests for stable aspect ratios, no layout collapse, retained card presence in the video list, and preserved image-loading attributes in `frontend/src/entities/catalog/ui/detail/DetailHero.fallback.test.tsx`, `frontend/src/entities/catalog/ui/detail/EpisodeList.fallback.test.tsx`, and `frontend/src/widgets/title-detail/ui/TrailerCover.fallback.test.tsx`.
- [X] T048 [P] [US7] Write cast and crew portrait fallback tests for the existing portrait fallback, no broken image, unchanged card layout, and no duplicate announcements in `frontend/src/entities/catalog/ui/detail/CastList.fallback.test.tsx` and `frontend/src/entities/catalog/ui/detail/CrewList.fallback.test.tsx`.

### Implementation for User Story 7

- [X] T049 [US7] Apply `ImageWithFallback` to poster and related/collection artwork in `frontend/src/entities/catalog/ui/CatalogCard.tsx`, `frontend/src/entities/catalog/ui/detail/RelatedTitles.tsx`, and `frontend/src/entities/catalog/ui/PosterFallback.tsx`, preserving poster title/media-type fallback content and all responsive image attributes.
- [X] T050 [US7] Apply `ImageWithFallback` to backdrop and hero imagery in `frontend/src/entities/catalog/ui/detail/DetailHero.tsx`, preserving the reserved container, aspect ratio, `object-fit`, sources, and loading behavior.
- [X] T051 [US7] Apply `ImageWithFallback` to episode stills and video/featured artwork in `frontend/src/entities/catalog/ui/detail/EpisodeList.tsx`, `frontend/src/widgets/title-detail/ui/TrailerItem.tsx`, and `frontend/src/widgets/title-detail/ui/TrailerCover.tsx`, keeping a failed video card present and navigable.
- [X] T052 [US7] Apply `ImageWithFallback` to cast and crew portraits in `frontend/src/entities/catalog/ui/detail/CastList.tsx` and `frontend/src/entities/catalog/ui/detail/CrewList.tsx`, reusing the existing portrait fallback node and preserving preview limits and card layout.

**Checkpoint**: Every applicable image category degrades consistently without broken images or layout shift.

---

## Phase 10: User Story 8 - Cast and crew can reach TMDB profiles when available (Priority: P3)

**Goal**: Carry the existing provider `personId` through the credits contract and link cast/crew
portrait, name, and external-link icon to the derived TMDB person profile only when the identifier is
a positive safe integer.

**Independent Test**: Render credits with a valid identifier and verify portrait, name, and icon share
the same TMDB profile URL and new-tab behavior; render entries with missing, zero, negative,
non-integer, or malformed identifiers and verify no link, no icon, and the existing portrait fallback.

### Tests for User Story 8

- [X] T053 [P] [US8] Add backend mapper tests proving the provider numeric `id` becomes `personId`, valid positive safe integers are preserved, and a shared safe-integer guard omits `0`, negative, non-integer, `NaN`, infinity, and unsafe values; provider validation rejects a missing/malformed `id` before mapping, so tests must not cast a malformed value into the validated DTO type, in `backend/src/providers/tmdb/tmdb.detail.mapper.credits.test.ts`.
- [X] T054 [P] [US8] Add route integration assertions for the optional `personId` inside the existing cast and crew response entries, the omission behavior for invalid identifiers, and the unchanged envelope, status, and absence of any unrelated field in `backend/src/routes/detail.routes.integration.test.ts`.
- [X] T055 [US8] Add optional `personId?: number` to `Person` in `backend/src/domain/detail.ts`, map only a positive safe integer from the provider credit `id` in `backend/src/providers/tmdb/tmdb.detail.mapper.ts`, and update the credit fixtures in `backend/src/test/fixtures/tmdb/detail.ts`; add no request, endpoint, or other field.
- [X] T056 [P] [US8] Add frontend URL-builder tests for `buildPersonProfileUrl(819) === 'https://www.themoviedb.org/person/819'` and for `undefined`, `0`, negative, non-integer, unsafe, and `NaN` inputs returning `undefined`, with no name/character/role/portrait input accepted, in `frontend/src/entities/catalog/model/personProfile.test.ts`.
- [X] T057 [P] [US8] Extend frontend schema tests for optional `personId` using a schema that normalizes a present invalid value to `undefined`: accept a valid positive safe integer, treat missing or invalid values as unavailable so the credit stays informational, and assert that an invalid present value never fails the whole credits payload in `frontend/src/entities/catalog/model/titleDetail.test.ts`.

### Implementation for User Story 8

- [X] T058 [US8] Implement `buildPersonProfileUrl` importing the approved TMDB web base and person path from `frontend/src/shared/config/tmdb.ts` and appending the identifier (never redeclaring those constants), and add `personId: personIdSchema` to both cast and crew schemas in `frontend/src/entities/catalog/model/personProfile.ts` and `frontend/src/entities/catalog/model/titleDetail.ts`; derive no URL from names, characters, roles, or portrait URLs.
- [X] T059 [US8] Implement `PersonProfileLink` with a shared destination for portrait, displayed name, and a small circular external-link icon bearing the localized "View profile on TMDB" tooltip and new-tab accessible name in `frontend/src/entities/catalog/ui/detail/PersonProfileLink.tsx`; the character, job, or role remains informational.
- [X] T060 [US8] Update `frontend/src/entities/catalog/ui/detail/CastList.tsx` and `frontend/src/entities/catalog/ui/detail/CrewList.tsx` to use `PersonProfileLink` when a valid `personId` exists and to keep the portrait/name fully informational with no icon otherwise; update frontend credit fixtures in the relevant `*.test.tsx` and test-helper files with linked and informational entries.
- [X] T061 [P] [US8] Add cast and crew profile tests for the shared portrait/name/icon destination, `target="_blank"` and safe `rel`, localized tooltip and focus, a valid identifier without a portrait, a portrait without an identifier remaining non-clickable, and the full invalid-identifier matrix in `frontend/src/entities/catalog/ui/detail/CastList.profile.test.tsx` and `frontend/src/entities/catalog/ui/detail/CrewList.profile.test.tsx`.
- [X] T062 [US8] Export the person-profile helper and `PersonProfileLink` through `frontend/src/entities/catalog/index.ts` and add English and Spanish "View profile on TMDB" tooltip/name keys in `frontend/src/shared/i18n/resources/en.json` and `frontend/src/shared/i18n/resources/es.json`; person names remain untranslated.

**Checkpoint**: Cast and crew profile links are reliable, identifier-derived, and absent for invalid or missing identifiers.

---

## Phase 11: User Story 9 - Service identity and availability destination are accurate (Priority: P2)

**Goal**: Present the existing source-supplied TMDB availability destination as the existing TMDB
logo in the circular elevated language, guarded by the TMDB host allowlist and paired with a separate
information control; keep the page-level TMDB attribution and JustWatch text attribution unchanged.

**Independent Test**: With a source-supplied destination, verify the TMDB logo mark links to exactly
`destination.url` in a new tab with safe `rel`, has the correct new-tab/leaving-Walplay name, and has a
separate information control; with no destination or a non-TMDB host, verify no mark and no
constructed URL; verify the page-level TMDB logo remains non-linked and JustWatch remains text.

### Tests for User Story 9

- [X] T063 [P] [US9] Update availability-destination tests for the TMDB logo mark in the circular treatment, the exact source-supplied `destination.url`, `target="_blank"`, `rel="noopener noreferrer"`, the accessible new-tab/leaving-Walplay name, a separate information control that shows only its tooltip and does not navigate or open a dialog, the accessible TMDB fallback when the TMDB asset fails to load, removal of the permanent label/explanation text, and omission when the destination is absent, malformed, unauthorized, or not a TMDB host in `frontend/src/widgets/title-detail/ui/AvailabilitySection.destination.test.tsx`.
- [X] T064 [P] [US9] Add service-identity tests asserting the page-level `ProviderAttribution` remains a non-linked TMDB logo plus statement, the JustWatch text attribution remains visible and non-interactive with no logo, and neither service is described or linked as the other in `frontend/src/widgets/title-detail/ui/AvailabilitySection.marks.test.tsx`.

### Implementation for User Story 9

- [X] T065 [US9] Replace the text "View availability details" action in `frontend/src/widgets/title-detail/ui/AvailabilitySection.tsx` with the existing TMDB logo inside the circular elevated treatment and a separate adjacent information control, using the exact `destination.url` only after the TMDB host allowlist from `frontend/src/shared/config/tmdb.ts` passes; construct no substitute URL.
- [X] T066 [US9] Add English and Spanish keys for the TMDB availability mark name, its leaving-Walplay/new-tab information tooltip, and the TMDB fallback label in `frontend/src/shared/i18n/resources/en.json` and `frontend/src/shared/i18n/resources/es.json`; keep service names consistent and the JustWatch attribution untouched.

**Checkpoint**: TMDB and JustWatch identities are accurate and distinct, and the availability destination is exactly the source-supplied URL.

---

## Phase 12: Polish & Cross-Cutting Concerns

**Purpose**: Final parity, cross-surface accessibility, responsive verification, quality gates, and
scope audit.

- [X] T067 [P] Audit English/Spanish resource parity, remove any remaining obsolete expansion or visible selected-label keys, ensure no raw translation key can render, verify switching language while a dialog, tooltip, or selection is active leaves no stale text, and update `frontend/src/shared/i18n/detailResources.test.ts` and `frontend/src/shared/i18n/resources/resources.test.ts` as needed.
- [X] T068 [P] Refresh keyboard and axe coverage for navigation, overview icon controls, video cards, disclosure dialogs, provider badges, the TMDB availability mark, JustWatch text, person links, and season controls, and assert one `h1`, preserved landmarks, heading hierarchy, list semantics, section order, and section identifiers in `frontend/src/pages/title-detail/ui/TitleDetailPage.a11y.test.tsx`, `frontend/src/pages/title-detail/ui/TitleDetailPage.keyboard.test.tsx`, and `frontend/src/pages/title-detail/ui/TitleDetailPage.surfaces.a11y.test.tsx`; zero critical or serious violations.
- [X] T069 [P] Refresh responsive class/layout expectations for the navigation, action groups, provider badges, dialogs, complete video list, and image fallbacks at 360, 768, 1024, and 1440 px and at 200% zoom in `frontend/src/pages/title-detail/ui/TitleDetailPage.responsive.test.tsx` and `frontend/src/widgets/title-detail/ui/AvailabilitySection.responsive.test.tsx`; assert no page-level horizontal scrolling.
- [X] T070 Run the complete frontend quality gates from `frontend/` (`npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`) and resolve failures without weakening coverage or suppressing warnings.
- [X] T071 Run the complete backend quality gates from `backend/` (`npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`) for the credits contract change and resolve failures without weakening coverage or suppressing warnings.
- [X] T072 Execute automated acceptance scenarios A–J in `specs/011-detail-page-polish/quickstart.md` and record pass/fail evidence, including the empty inventory, no pre-activation request, dialog focus, provider fallback, and invalid-person-identifier paths.
- [ ] T073 Execute the manual real-browser checklist in `specs/011-detail-page-polish/quickstart.md` at 360, 768, 1024, and 1440 px, at 200% zoom, with keyboard, reduced motion, both locales, and the network panel; record the required evidence for sticky offsets, hit areas, tooltip clipping, touch scrolling, dialog scrolling, and zero pre-activation third-party requests.
- [X] T074 Audit the final diff against `specs/011-detail-page-polish/spec.md`, `plan.md`, and both contracts: confirm no dependency, endpoint, provider request, metadata source, route, fragment, history entry, persistence, season artwork, JustWatch logo/destination, or field beyond the optional credits `personId` was added.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; T001 is the documentation gate and must complete before UI surfaces change.
- **Foundational (Phase 2)**: Depends on Setup; blocks every user story.
- **US1 (Phase 3)**: Depends on Foundational; delivers the MVP navigation fix.
- **US2 (Phase 4)**: Depends on Foundational (`CircleIconControl`, `Tooltip`) and the new icons and selection classes.
- **US3 (Phase 5)**: Depends on Foundational and the existing `Carousel`; independently delivers compact actions and the complete video inventory.
- **US4 (Phase 6)**: Depends on Foundational (`Dialog`) and US3 for the Videos section integration; the JustWatch integration also edits `AvailabilitySection.tsx`.
- **US5 (Phase 7)**: Depends on Foundational (`selectionStyles`) and US3's video-card/featured-cover structure.
- **US6 (Phase 8)**: Depends on Foundational (`ImageWithFallback`, `Tooltip`) and shares `AvailabilitySection.tsx` with US4 and US9.
- **US7 (Phase 9)**: Depends on Foundational (`ImageWithFallback`); touches shared image components also used by US3, US5, US6, US8, and US9.
- **US8 (Phase 10)**: Depends on Foundational (`CircleIconControl`, `Tooltip`) for the external-link icon; backend and frontend contract work are independent of other stories.
- **US9 (Phase 11)**: Depends on US6 for the circular badge language and shares `AvailabilitySection.tsx` with US4 and US6.
- **Polish (Phase 12)**: Depends on all desired user stories.

### User Story Dependencies

- **US1 (P1)**: No story dependency after Foundational.
- **US2 (P1)**: No story dependency after Foundational; integrates only into the overview action area.
- **US3 (P1)**: No story dependency after Foundational; the Videos section is independently testable.
- **US4 (P1)**: Requires the shared `Dialog`; its Videos trigger is integrated after US3, and its JustWatch trigger edits the availability surface later refined by US6/US9.
- **US5 (P2)**: Requires US3's video components; the season half is independent.
- **US6 (P2)**: Independent after Foundational, but serializes with US4/US9 on `AvailabilitySection.tsx`.
- **US7 (P2)**: Independent after Foundational, but serializes with US3/US5 on trailer artwork and US8 on cast/crew components.
- **US8 (P3)**: Backend contract and frontend presentation are independent of the other stories after Foundational.
- **US9 (P2)**: Requires US6's circular provider language and serializes with US4/US6 on `AvailabilitySection.tsx`.

### Within Each User Story

- Write or update tests first and confirm they fail for the intended reason.
- Shared primitives and contract/model changes before presentation.
- Presentation before section/page integration.
- Story complete and independently validated before moving to the next priority.

### Parallel Opportunities

- Setup constants, selection classes, and icons touch different files and can run in parallel after T001.
- Foundational test files can be written in parallel; each implementation follows its own failing test.
- US1 hook and page tests can run in parallel; the hook implementation precedes the `SectionNav` wiring.
- US2 action tests are a single file pair; implementation and page return-link update are sequential.
- US3 inventory and action tests can run in parallel; `TrailerList`, `TrailerItem`, and `TrailerCover` are separate implementation files.
- US4 YouTube and JustWatch test files can run in parallel; the dialog wrapper precedes both section integrations.
- US5 video and season tests can run in parallel; the two implementation files are separate.
- US6 badge and availability-logo tests can run in parallel; the badge precedes the availability integration.
- US7 poster/related, backdrop/still/video, and cast/crew test groups can run in parallel; their implementation files are disjoint.
- US8 backend mapper, route, frontend URL, and frontend schema tests can run in parallel; backend mapping and frontend schema are separate files.
- US9 destination and service-identity tests can run in parallel; then the availability implementation is a single serialized edit.
- English and Spanish resource files are separate and can be edited in parallel within a story.
- **Conflict note**: `frontend/src/shared/i18n/resources/en.json` and `es.json` are shared by every story; serialize those edits across stories. `AvailabilitySection.tsx` is edited by US4, US6, and US9; `TrailerSection.tsx`, `TrailerCover.tsx`, and `TrailerItem.tsx` are edited by US3, US4, US5, and US7; `CastList.tsx` and `CrewList.tsx` are edited by US7 and US8; `TitleDetailPage.tsx` is edited by US2 and touched by Polish tests. Serialize those specific tasks.

---

## Parallel Example: User Story 1

```bash
Task: "Extend pending-lock and settle tests in frontend/src/widgets/title-detail/model/useSectionNavigation.test.tsx"
Task: "Add page-level aria-current and no-history assertions in frontend/src/pages/title-detail/ui/TitleDetailPage.navigation.test.tsx"
```

## Parallel Example: User Story 3

```bash
Task: "Rewrite complete-inventory tests in frontend/src/widgets/title-detail/ui/TrailerList.test.tsx"
Task: "Add video-action tests in frontend/src/widgets/title-detail/ui/TrailerItem.actions.test.tsx"

# After the tests exist, these implementation files can proceed independently:
Task: "Rewrite frontend/src/widgets/title-detail/ui/TrailerList.tsx"
Task: "Update frontend/src/widgets/title-detail/ui/TrailerItem.tsx"
Task: "Update frontend/src/widgets/title-detail/ui/TrailerCover.tsx"
```

## Parallel Example: User Story 4

```bash
Task: "Write YouTube disclosure dialog tests in frontend/src/widgets/title-detail/ui/DisclosureDialog.test.tsx"
Task: "Write JustWatch locale dialog tests in frontend/src/widgets/title-detail/ui/DisclosureDialog.locale.test.tsx"
```

## Parallel Example: User Story 7

```bash
Task: "Write poster and related-artwork fallback tests in frontend/src/entities/catalog/ui/CatalogCard.fallback.test.tsx and frontend/src/entities/catalog/ui/detail/RelatedTitles.fallback.test.tsx"
Task: "Write backdrop, episode-still, and video-artwork fallback tests in frontend/src/entities/catalog/ui/detail/DetailHero.fallback.test.tsx, frontend/src/entities/catalog/ui/detail/EpisodeList.fallback.test.tsx, and frontend/src/widgets/title-detail/ui/TrailerCover.fallback.test.tsx"
Task: "Write cast and crew portrait fallback tests in frontend/src/entities/catalog/ui/detail/CastList.fallback.test.tsx and frontend/src/entities/catalog/ui/detail/CrewList.fallback.test.tsx"
```

## Parallel Example: User Story 8

```bash
Task: "Add backend mapper identifier tests in backend/src/providers/tmdb/tmdb.detail.mapper.credits.test.ts"
Task: "Add route contract assertions in backend/src/routes/detail.routes.integration.test.ts"
Task: "Add frontend profile URL tests in frontend/src/entities/catalog/model/personProfile.test.ts"
Task: "Extend frontend schema tests in frontend/src/entities/catalog/model/titleDetail.test.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup.
2. Complete Phase 2: Foundational.
3. Complete Phase 3: User Story 1.
4. **STOP and VALIDATE**: Test sticky navigation on a long page after click, manual scroll, interruption, document end, section removal, and reduced motion.
5. Demo the corrected navigation as the smallest independently valuable increment.

### Incremental Delivery

1. Setup + Foundational → shared accessible primitives ready.
2. Add US1 → validate navigation → deliver the MVP.
3. Add US2 → validate compact overview actions and the text return link.
4. Add US3 → validate compact video actions and the complete inventory without expansion.
5. Add US4 → validate both complete disclosure dialogs and removal of permanent copy.
6. Add US5 → validate selected video and season treatments without visible labels.
7. Add US6 → validate provider badges and named fallbacks.
8. Add US7 → validate every image fallback category.
9. Add US9 → validate TMDB availability destination and service-identity separation.
10. Add US8 → validate the credits `personId` contract and profile links.
11. Polish → run both quality gates, automated acceptance scenarios, manual browser evidence, and the final scope audit.

### Parallel Team Strategy

1. One developer completes Setup and Foundational.
2. After the foundation, US1, US2, US3, and US8 backing tests can start in parallel where file ownership allows.
3. Serialize the shared files named in the conflict note, especially `AvailabilitySection.tsx`, the trailer components, `CastList.tsx`/`CrewList.tsx`, and the English/Spanish resource files.
4. Keep each story's checkpoint green before starting the next priority for that surface.

---

## Notes

- `[P]` tasks touch different files and have no dependency on an incomplete task.
- The `[Story]` label maps every story-phase task to `spec.md` for traceability.
- Tests are included because the specification explicitly requires automated coverage; do not weaken or delete existing assertions.
- Preserve the single `h1`, section order and identifiers, capability gating, route behavior, loading/empty/stale/error/retry states, and English/Spanish parity.
- Do not add a dependency, endpoint, provider request, metadata source, persistence, URL fragment, history entry, season artwork, JustWatch logo/destination, or API field beyond the optional credits `personId`.
- Mark a task complete only after its implementation and relevant tests pass.
