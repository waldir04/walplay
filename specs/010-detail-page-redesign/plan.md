# Implementation Plan: Movie and TV Show Detail Pages UX/UI Redesign

**Branch**: `feat/010-detail-page-redesign` | **Date**: 2026-12-06 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/010-detail-page-redesign/spec.md`

## Summary

Redesign the existing movie and TV detail pages as a presentation-only change. The data, queries,
provider adapters, business rules, privacy behavior, season address behavior, availability, and
personal lists remain owned by features 004, 006, 007, and 008 and are not modified. This feature
changes how that same data is composed, navigated, and browsed.

Technical approach, in short:

- Recompose `widgets/title-detail` around a single ordered section registry. The registry is the
  source of truth for section presence, stable target identifiers, headings, and sticky-navigation
  items, so the navigation cannot disagree with what is rendered.
- Merge the hero, core facts, genres, existing actions, and synopsis into one `Overview` section.
  Move extended facts into a visually subordinate block inside that section and keep provider
  metadata last. Split the existing facts component by fact group instead of duplicating formatting.
- Add a sticky in-page section navigation below the shared header using CSS `position: sticky`, a
  measured navigation-height CSS variable, and an accessible scroll offset. Activation uses
  fragment links with `preventDefault`, so it never creates history entries or changes the detail
  address. Active tracking is a passive, rAF-throttled scroll/resize calculation that picks exactly
  one section and updates state only when it changes.
- Add one generic, accessible `Carousel` primitive under `shared/ui`. It uses a native horizontal
  scroll container, semantic list children, optional desktop arrow controls, scroll snapping on
  narrow widths, focus-driven scrolling, and contained overflow. No carousel library is introduced.
- Use the carousel for videos, cast, similar titles, and movie collection only. Keep synopsis,
  facts, availability, crew, seasons, and episodes structured. Convert the TV season selector from a
  wrapping chip list to a horizontally scrollable selection strip and keep its single-select and
  address behavior unchanged.
- Rebuild the Videos section as one featured cover plus a horizontal video card carousel. Reuse the
  existing `useTrailerPlayback` and `useEmbedWidth` feature unchanged: explicit activation only, one
  iframe at a time, no pre-activation platform contact, no thumbnail source, no modal. Video cards use
  the title's authorized poster/backdrop. Preserve the six-video bound and in-place expansion.
- Fix the disclosure contract in `shared/ui/ExpandableText`: while collapsed, only the preview text
  is in the DOM; expanding replaces it with the full text. Both synopsis and episode overviews share
  the same keyboard-operable, `aria-expanded` disclosure.
- Add one small inline SVG chevron component for carousel controls. No icon dependency, no share or
  search action, no backend endpoint, no data field, no persistence, and no shared-shell change.

## Technical Context

**Language/Version**: TypeScript 5.9 strict in the frontend (`strict`, `noUncheckedIndexedAccess`,
`noImplicitOverride`, `noFallthroughCasesInSwitch`, `noUnusedLocals`, `noUnusedParameters`,
`verbatimModuleSyntax`). No backend change.

**Primary Dependencies**: Existing only — React 19, Vite 7, React Router 7, Tailwind CSS 4 via
`@tailwindcss/vite`, TanStack Query 5, Zod 4, i18next and react-i18next. No new runtime or
development dependency. Existing inline SVG convention and `@theme` tokens are reused.

**Storage**: N/A. No server or local persistence is added. The section navigation's active item is
transient component state and is not persisted.

**Testing**: Existing Vitest, React Testing Library, jest-dom, and vitest-axe stack. Tests are
colocated with their subject. The `test` script runs Vitest with the repository's configured
coverage thresholds (80% global). jsdom proves structure, names, classes, focus, history behavior, and
interactions; real-browser checks prove sticky offsets, actual hit areas, touch scrolling, and
overflow. No browser-test dependency is added by this feature.

**Target Platform**: Evergreen desktop and mobile browsers, React single-page application. The
affected routes remain `/browse/movies/title/:itemId` and `/browse/tv-shows/title/:itemId`.

**Project Type**: Web application — frontend presentation redesign inside the existing FSD structure.
The backend, API contracts, provider adapters, caches, and database remain untouched.

**Performance Goals**: One passive scroll listener and one `ResizeObserver` per rendered detail page,
both removed on unmount; no scroll-frame state writes when the active section is unchanged; no new
network request; no new image source; no third-party iframe before explicit video activation; no
layout-affecting animation; existing lazy routes and lazy images preserved.

**Constraints**: Presentation only. Preserve feature 004 FR-013, FR-016, FR-061, FR-065, FR-066 and
feature 008 FR-020, FR-024, FR-078, FR-085, FR-106. Preserve the shared `max-w-5xl` content column,
the non-sticky shared header, the existing breakpoints, tokens, focus ring, reduced-motion rule,
storage notice, and localized copy. No raw hex values, no new hue, no arbitrary layout pixels, no
horizontal page scrolling. English and Spanish resources must stay at parity.

**Scale/Scope**: One page family (movie and TV detail), seven stable section targets (`overview`,
`videos`, `where-to-watch`, `seasons`, `cast`, `similar`, `collection`), four carousels (videos, cast,
similar, collection), one sticky navigation, one disclosure primitive fix, one season-strip change,
one video-presentation refactor, and one shared carousel primitive. No new endpoint, entity, adapter,
provider, field, route, or persistence mechanism.

**Unknowns**: None for planning. The SC-002 baseline measurement is a validation activity defined in
`quickstart.md`; it is not a technical unknown. Real-browser overflow and sticky behavior are
documented manual acceptance checks because the repository has no browser-test harness.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

| Principle | Gate | Status |
|---|---|---|
| I. Clean Code, SOLID, Simplicity | One responsibility per module; no speculative abstraction; reuse existing primitives | PASS — the section registry centralizes composition; the carousel is one generic primitive used by four callers; the disclosure fix stays in the existing shared primitive; no page framework or carousel abstraction beyond current needs |
| II. Strict TypeScript | Strict flags, no `any`, no unjustified assertions, literal unions for states | PASS — `DetailSectionId` and `DetailSectionDescriptor` are typed literal unions and readonly interfaces; carousel props are typed; DOM measurement is narrowed safely; no provider or data type changes |
| III. Feature-Sliced Design | Downward imports only, public `index.ts`, no same-layer cross-imports | PASS — generic carousel, chevron, and scroll helper in `shared`; fact/synopsis/card/list presentation remains in `entities/catalog`; composition, sticky navigation, and section registry in `widgets/title-detail`; page passes data unchanged; no widget imports another widget |
| IV. Arrow Function Syntax | Arrow functions in all frontend application code | PASS — all new and changed frontend code uses arrows; ESLint remains authoritative |
| V. Backend Architecture | Routes → controllers → services → provider adapters; Zod on input | N/A — no backend change and no request |
| VI. React Component Design | Small typed components, logic in hooks, discriminated unions over boolean flags where meaningful | PASS — `SectionNav`, `Carousel`, `OverviewSection`, cards, and section wrappers are small and prop-driven; active-section and carousel-bound logic live in hooks; section presence stays derived from existing typed surface states |
| VII. Styling & Tokens | Tailwind 4 only, `@theme` tokens, distinct async states, reduced motion, no decorative motion | PASS — all styling uses existing tokens and the default spacing scale; no raw colors; no overlay on the player; motion is limited to native scroll behavior and existing 150 ms transitions, suppressed by `motion-reduce`/`prefers-reduced-motion`. Content collections that resolve empty are omitted per feature 004, while the capability-gated Videos and availability surfaces expose explicit truthful states, so no asynchronous surface lacks a defined state |
| VIII. Testing & Zero Warnings | Vitest/RTL, observable behavior, every async state covered, coverage thresholds, no unexpected warnings | PASS — composition, navigation, carousel, disclosure, video, season, i18n, keyboard, axe, and responsive contracts are covered; existing tests are adapted, not deleted to weaken coverage; no new warning source |
| IX. Performance | Route splitting, no waterfalls, lazy media, deliberate caching | PASS — no new request, image, or provider; scroll work is passive and rAF-throttled; the carousel uses native scrolling; images keep reserved dimensions and lazy loading |
| X. Resilience | Fault isolation, stable states, labeled stale data, local degradation | PASS — every section keeps its existing loading, stale, error, retry, and empty behavior; navigation derives from rendered sections and removes empty items; failed sections stay reachable; a section failure cannot take down the page |
| XI. API Contracts | Zod source of truth, one error envelope, CORS, no-store | N/A — no API or contract change. Existing catalog endpoints and envelopes are untouched |
| XII. Constants & Configuration | Named business constants, no magic values, centralized configuration | PASS — stable section ids, section order, carousel scroll ratio, and video bounds are named constants; the disclosure preview thresholds remain existing constants; the navigation offset is a token-based CSS calculation, not an arbitrary number |
| XIII. Security | No secrets, validate external data, no XSS, no raw provider errors | PASS — no new external data, request, storage, or HTML injection path; provider titles remain React text; no platform thumbnail URL is constructed; player behavior is unchanged |
| XIV. Accessibility | WCAG 2.2 AA, semantic structure, keyboard, live regions, targets, reduced motion, media rules | PASS — one `h1`, labeled sections, labeled lists and carousels, `aria-current` for the active section, focus moved on activation, 44×44 primary/row hit areas, visible focus, no keyboard trap, reduced-motion scrolling, disclosure state exposed accurately, video announcements reused and not duplicated |
| XV. Internationalization | i18next only, externalized copy, `Intl` formatting, no translated provider titles | PASS — new navigation, carousel, video, and disclosure copy is added to both `en.json` and `es.json`; provider video titles and names remain untouched; existing locale formatting helpers are reused |
| XVI. Documentation | English documentation, durable decisions, contracts current | PASS — this plan, `research.md`, `data-model.md`, two UI contracts, `quickstart.md`, and ADR-0008. Because carousels and the season strip introduce deliberate contained horizontal scrolling, that constitutional exception is recorded as `docs/adr/0008-contained-horizontal-scrolling-detail-carousels.md` with scope and remediation intent. No other ADR is required: no architectural, provider, persistence, or public-API change otherwise occurs. The presentation supersession is recorded in the specification |
| XVII. Quality Gates | Same `lint`/`typecheck`/`test`/`build` contract; hooks and CI unchanged | PASS — no script, hook, or CI change; the frontend contract is already present; this plan creates no commit |
| XVIII. Server State | TanStack Query exclusive, key factory, deliberate cache behavior, no fetch in components | PASS — no query key, query, or mutation changes; the section navigation and carousel are local UI state only; language changes do not refetch video inventory; no `useEffect` fetches |
| XIX. Prisma Persistence | Prisma/PostgreSQL official persistence | N/A — no persistence and no schema change |
| XX. External Providers | Isolated adapters, validated input, no new provider without validation | PASS — feature 008 remains the only video integration; no provider, field, thumbnail source, autoplay parameter, or platform request is added; title artwork is already authorized |
| XXI. Stack Governance | Approved stack only, dependencies justified, lockfiles committed | PASS — zero dependency changes; native scrolling, CSS sticky, inline SVG, and existing primitives cover every requirement |
| Visual Identity / Design System | Walday Dark UI tokens, type scale, radii, spacing, focus, responsive, reduced motion | PASS — existing `canvas`, `surface`, `border`, `border-strong`, `text`, `text-muted`, `primary`, and `focus` tokens; existing `text-title`, `text-body`, `text-caption`, radii, and spacing; no overlay, no new hue, no pure black, no hover-only actions |

**Post-design re-evaluation**: PASS. Phase 1 adds no technology, dependency, endpoint, data field,
provider, persistence, or shared-shell change. The only new shared primitives are a native-scroll
carousel, one inline SVG chevron, a scroll helper, and a corrected disclosure. All section presence
is derived from existing query states. The only supersession remains feature 004 FR-012's fixed order,
as recorded in the specification. The contained horizontal-scrolling exception is recorded in
ADR-0008 before implementation. The real-browser validation gap is documented, not worked around.

## Project Structure

### Documentation (this feature)

```text
specs/010-detail-page-redesign/
├── plan.md              # This file
├── research.md          # Phase 0 decisions and rejected alternatives
├── data-model.md        # Phase 1 UI state, composition, and presence rules
├── quickstart.md        # Phase 1 end-to-end and manual validation guide
├── contracts/
│   ├── detail-composition-contract.md
│   └── interaction-contract.md
└── tasks.md             # Phase 2 output (/speckit.tasks — not created here)
```

The constitutional exception for contained horizontal scrolling is recorded outside the feature folder
in `docs/adr/0008-contained-horizontal-scrolling-detail-carousels.md`.

### Source Code (repository root)

```text
frontend/
├── src/
│   ├── app/
│   │   └── styles/index.css                     # Add the token-based detail scroll offset utility
│   ├── shared/
│   │   ├── lib/
│   │   │   ├── scrollToTarget.ts                # Focus-preserving, offset-aware in-page scroll
│   │   │   └── scrollToTarget.test.ts
│   │   └── ui/
│   │       ├── Carousel.tsx                     # Generic labeled horizontal list + controls
│   │       ├── Carousel.test.tsx
│   │       ├── Carousel.a11y.test.tsx
│   │       ├── ExpandableText.tsx               # Preview-only collapsed text; accessible disclosure
│   │       ├── ExpandableText.test.tsx          # Update contract tests
│   │       ├── icons/ChevronIcon.tsx            # Inline SVG previous/next chevron
│   │       ├── icons/ChevronIcon.test.tsx
│   │       └── index.ts
│   ├── entities/catalog/
│   │   ├── ui/detail/
│   │   │   ├── DetailHero.tsx                   # Add primary-details slot; keep artwork/read order
│   │   │   ├── DetailFacts.tsx                  # Add core | extended | all fact groups
│   │   │   ├── DetailFacts.test.tsx             # Group coverage + omission
│   │   │   ├── DetailOverview.tsx               # Becomes synopsis block (no section/heading)
│   │   │   ├── DetailOverview.test.tsx
│   │   │   ├── DetailSkeleton.tsx               # Reserve navigation + primary composition space
│   │   │   ├── DetailSkeleton.test.tsx
│   │   │   ├── CastList.tsx                     # List items for the shared carousel
│   │   │   ├── CastList.test.tsx
│   │   │   └── RelatedTitles.tsx                # Catalog cards inside the shared carousel
│   │   ├── ui/CatalogCard.tsx                   # Optional wrapping title for carousel cards
│   │   └── index.ts
│   ├── features/select-season/ui/
│   │   ├── SeasonSelector.tsx                   # Non-wrapping horizontal selection strip
│   │   └── SeasonSelector.test.tsx              # Update the strip layout contract
│   ├── widgets/title-detail/
│   │   ├── model/
│   │   │   ├── detailSections.ts                # Section ids, order, labels, render predicates
│   │   │   ├── detailSections.test.ts
│   │   │   ├── useSectionNavigation.ts          # Active section + measured nav height
│   │   │   └── useSectionNavigation.test.tsx
│   │   ├── ui/
│   │   │   ├── TitleDetailView.tsx              # Section registry and ordered composition
│   │   │   ├── TitleDetailView.test.tsx         # Section registry and order coverage
│   │   │   ├── SectionNav.tsx                   # Sticky labeled in-page navigation
│   │   │   ├── SectionNav.test.tsx
│   │   │   ├── OverviewSection.tsx              # Hero + core facts + actions + synopsis
│   │   │   ├── OverviewSection.test.tsx
│   │   │   ├── DetailActions.tsx                # Inline action row; one storage notice
│   │   │   ├── CreditsSection.tsx               # Combined cast/crew section; cast carousel
│   │   │   ├── RelatedSection.tsx               # Stable id; similar/collection carousel
│   │   │   ├── SeasonEpisodesSection.tsx        # Stable seasons id
│   │   │   ├── TrailerSection.tsx               # Videos id/heading; cover artwork prop
│   │   │   ├── TrailerList.tsx                  # Video carousel + bounded expansion
│   │   │   ├── TrailerItem.tsx                  # Visual video card using title artwork
│   │   │   ├── TrailerCover.tsx                 # Featured cover with artwork and disclosure
│   │   │   └── *.test.tsx                       # Existing suites updated and extended
│   │   └── index.ts
│   ├── features/toggle-saved-title/ui/
│   │   ├── SaveToListControls.tsx               # Optional per-control notice; default preserved
│   │   └── SaveToListControls*.test.tsx
│   └── shared/i18n/resources/
│       ├── en.json                              # New section/navigation/carousel/video copy
│       └── es.json                              # Spanish parity
└── src/pages/title-detail/
    ├── ui/TitleDetailPage.tsx                   # Unchanged data orchestration; trailer entry gate
    └── ui/*.test.tsx                            # Composition, navigation, state, i18n tests
```

**Structure Decision**: The repository is a two-application web project (`frontend/`, `backend/`).
This feature touches only `frontend/`. It extends the existing `entities/catalog` presentational
family, adds composition and navigation to the existing `widgets/title-detail` slice, and adds only
generic, business-free primitives to `shared`. The page remains the data orchestrator. No backend,
route, provider, or persistence structure changes.

## Phase 0: Research Outcomes

The full decisions and rejected alternatives are in [research.md](./research.md). Summary:

1. Presentation-only scope; no API or data changes.
2. Section registry as the single source of truth for composition and navigation.
3. CSS sticky plus measured height and token-based scroll margin; JS only for activation and focus.
4. rAF-throttled, passive scroll calculation for exactly one active section; no IntersectionObserver
   threshold jitter and no live-region announcement on scroll.
5. Native horizontal scrolling for carousels, with desktop arrows and no dependency.
6. Collapsed disclosure renders only the preview text; full text exists only when expanded.
7. Existing playback hooks are reused unchanged; video cards use title artwork only.
8. Facts are split by group through one component, not duplicated formatting.
9. Actions are consolidated into one inline row with one visible storage notice.
10. Real-browser behavior remains a manual acceptance gate because jsdom cannot prove layout.

## Phase 1: Design Outcomes

- [data-model.md](./data-model.md) defines the UI-only entities: detail composition, section
  descriptor, section navigation state, carousel state, video card state, featured video area,
  primary overview, expandable text disclosure, and responsive composition. It records presence
  predicates, stable identifiers, ordering, and state transitions.
- [contracts/detail-composition-contract.md](./contracts/detail-composition-contract.md) defines the
  required section order, identifiers, presence matrix, omission rules, and the Videos capability
  exception.
- [contracts/interaction-contract.md](./contracts/interaction-contract.md) defines section
  navigation, carousel, disclosure, video activation, focus, history, target-size, reduced-motion,
  and localization behavior.
- [quickstart.md](./quickstart.md) defines automated commands, end-to-end scenarios, the SC-002
  baseline protocol, and the manual browser and screenshot checklist.

## Implementation Sequence

0. **Documentation gate**: author `docs/adr/0008-contained-horizontal-scrolling-detail-carousels.md`
   recording the contained horizontal-scrolling exception, its scope, and its remediation intent
   before carousel implementation begins.
1. **Shared primitives**: correct `ExpandableText`, add `ChevronIcon`, `Carousel`, and
   `scrollToTarget` with tests. These are independent of the detail page and unblock the rest.
2. **Section registry and navigation**: add `detailSections`, `useSectionNavigation`, and
   `SectionNav`. Define stable ids and the measured offset before composing sections.
3. **Overview composition**: split facts by group, add the hero details slot, convert
   `DetailOverview` to the synopsis block, consolidate the action area, and create
   `OverviewSection`. Update entity and widget exports.
4. **Secondary sections**: add stable section ids and render predicates to credits, related,
   seasons, videos, and availability. Compose the ordered registry in `TitleDetailView`.
5. **Carousels**: convert cast, similar, collection, and videos to the shared carousel. Allow
   catalog and cast carousel cards to wrap long titles instead of hiding them behind line clamps, and
   convert the season selector to a contained horizontal strip.
6. **Videos**: rebuild the featured cover and card presentation around existing playback hooks;
   preserve six-video bound, expansion, disclosure, activation, and failure states.
7. **Localization and tests**: add English/Spanish resources, update existing suites, add composition,
   navigation, carousel, disclosure, video, and responsive tests, then run the full quality gates.
8. **Manual validation**: execute the quickstart scenarios at 360, 768, 1024, and 1440 px, at 200 %
   zoom, with keyboard, reduced motion, and both locales; record the SC-002 baseline and redesign
   measurement.

## Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Sticky offset is wrong when labels wrap or zoom changes | Measure the rendered navigation with `ResizeObserver`, write the height to a CSS variable, and apply it as `scroll-margin-top`; verify at 200 % zoom and Spanish labels |
| Active-section tracking jitters or selects two items | Use one deterministic "last section whose top passed the navigation bottom" rule, update state only on change, and force the final item at page end; unit-test boundary positions |
| Carousel introduces page-level horizontal overflow | Keep overflow on the scroll container only, use `min-w-0`, `overscroll-x-contain`, and a `w-max`/shrink-0 item track; assert the page scroll width in existing responsive tests and manually in a browser |
| Video metadata is invented or thumbnails are fetched | Reuse feature 008 models and hooks; render only supplied fields; use the title's existing poster/backdrop; no platform image URL construction |
| Two disclosure placements look repetitive | Keep the disclosure adjacent to the featured play control and the carousel, as feature 008 FR-106 requires; do not move it into a tooltip or behind interaction |
| Navigation item remains for a section that resolved empty | Derive items from the same predicates used to render sections; remove items when a section returns `null`; tests cover each surface's empty state |
| Section navigation creates a history entry | Handle activation with `preventDefault` and explicit scroll/focus; test that the location path, search, and history length are unchanged |
| Collapsed disclosure still exposes hidden text | Render only the preview text while collapsed; render the full text only when expanded; test DOM text and assistive state |
| Existing feature 004/008 behavior regresses | Keep data hooks, playback hooks, queries, and section state props unchanged; adapt existing suites and run them before manual checks |
| jsdom cannot prove sticky, touch, or hit-area behavior | Treat real-browser checks as mandatory acceptance evidence in `quickstart.md`; do not claim automated proof |

## Complexity Tracking

No constitutional violations or justified deviations. The plan introduces no fourth project, no new
layer, no repository, no provider, no persistence, and no dependency. `shared/ui/Carousel` is a
single generic primitive with four real callers, not a speculative abstraction.
