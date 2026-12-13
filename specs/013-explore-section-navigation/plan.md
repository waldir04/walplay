# Implementation Plan: Explore Section Navigation

**Branch**: `feat/013-explore-section-navigation` | **Date**: 2026-12-07 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/013-explore-section-navigation/spec.md`

## Summary

Add the detail page's sticky, horizontally scrollable in-page section navigation to the Browse landing (`/browse/movies`, `/browse/tv-shows`). Sections stay stacked in provider order; the navigation is anchor navigation only, never tabs, never hides content, and never changes the address or history. The implementation extracts the existing navigation into shared modules, gives each rendered section a stable focusable target, measures the navigation height into a Browse-specific offset token, and derives items only from the sections actually rendered for the active media type. It also adds a floating return-to-top control that appears only while the navigation is pinned after scrolling, on both the Browse landing and detail pages. Detail page navigation behavior is preserved; the control is additive.

## Technical Context

**Language/Version**: TypeScript ~5.9, React 19, Vite 7, Tailwind CSS v4

**Primary Dependencies**: React, React Router 7, react-i18next, TanStack Query (no new dependency)

**Storage**: N/A — presentation-only; no persistence change

**Testing**: Vitest 3, React Testing Library, vitest-axe, jsdom; manual real-browser checks for layout and touch behavior

**Target Platform**: Modern evergreen browsers; responsive at 360, 768, 1024, and 1440 CSS px and 200% zoom

**Project Type**: Web application (single frontend)

**Performance Goals**: No new network request; active tracking stays on the existing rAF-coalesced scroll handler and writes state only when the active id changes; no per-frame React updates

**Constraints**: No page-level horizontal scrolling; the navigation strip's horizontal scrolling is contained; WCAG 2.2 AA; reduced motion respected; one page-level h1

**Scale/Scope**: One landing page, two media types, two to three navigation items per type

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Result |
|---|---|---|
| I. Clean Code, SOLID, and Simplicity | One shared navigation and one shared hook replace duplication; detail adapters are thin; no speculative abstraction. | PASS |
| II. Strict TypeScript and Type Safety | Shared hook is generic over a string identity with a required fallback; no `any`, no unjustified assertions. | PASS |
| III. Frontend Architecture: Feature-Sliced Design | New code lives in `shared/ui` and `shared/lib`; pages and widgets import downward; no widget-to-widget import. | PASS |
| IV. Frontend Function Syntax: Arrow Functions | All new components, hooks, callbacks, and helpers use arrow functions. | PASS |
| VI. React Component Design and Reusability | The detail navigation pattern is reused instead of forked; the shared component owns presentation and hit areas. | PASS |
| VII. Styling, Design Tokens, and Visual Consistency | Uses existing semantic tokens and Tailwind classes; the measured offset uses a CSS custom property plus an existing spacing token; 44 px item targets; contained horizontal scrolling recorded in a new ADR. | PASS |
| VIII. Testing, Quality Assurance, and Zero-Warning Policy | Adds meaningful Vitest/RTL coverage and preserves existing detail guardrails; `lint`, `typecheck`, `test`, `build` must pass with no unexpected warnings. | PASS |
| IX. Performance and Resource Efficiency | No new requests or dependencies; scroll handling remains rAF-coalesced and state is written only on change. | PASS |
| X. Scalability, Resilience, and Fault Isolation | Items derive from rendered sections; missing targets are tolerated; one section's state does not break the navigation. | PASS |
| XII. Constants, Hardcoded Values, and Configuration Management | Minimum-section and settle-window constants stay centralized in shared modules. | PASS |
| XIV. Accessibility and Inclusive Design | Labeled landmark, semantic list, accessible current state, focus movement, 44×44 targets, visible focus, one h1, reduced motion, no keyboard trap. | PASS |
| XV. Internationalization and Localization | Reuses `catalog.sections.*`; adds `catalog.navigation.label` in English and Spanish; no raw keys. | PASS |
| XVI. Documentation and Technical Communication | Plan, contract, quickstart, and ADR 0010 record the contained-scrolling exception and reusable boundary. | PASS |
| XVIII. Frontend Server State and Async UX | No server-state change; no fetching added to shared; existing queries and states remain the source of truth. | PASS |
| XIX. Data Integrity and Persistence with Prisma | Not applicable: no persistence, schema, migration, or Prisma change. | N/A |
| XX. External Integrations and Content Providers | Not applicable: no provider, credential, request, or attribution change. | N/A |
| XXI. Technology Stack Governance and Dependency Discipline | No new runtime or development dependency; approved stack unchanged. | PASS |

No violations; Complexity Tracking is empty. The only recorded exception is the contained horizontal scrolling strip, documented in `docs/adr/0010-contained-horizontal-scrolling-explore-section-navigation.md`.

## Project Structure

### Documentation (this feature)

```text
specs/013-explore-section-navigation/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── section-navigation-contract.md
└── tasks.md              # created by /speckit.tasks
```

### Source Code (repository root)

```text
frontend/
├── src/
│   ├── shared/
│   │   ├── lib/
│   │   │   └── useSectionNavigation.ts        # generic hook (moved from title-detail)
│   │   └── ui/
│   │       ├── SectionNav.tsx                 # generic navigation component
│   │       ├── BackToTopButton.tsx            # floating return-to-top control
│   │       ├── icons/ArrowUpIcon.tsx          # up arrow
│   │       └── index.ts                       # export SectionNav and BackToTopButton
│   ├── widgets/
│   │   ├── catalog-section-preview/ui/
│   │   │   └── CatalogSectionPreview.tsx      # stable section target
│   │   └── title-detail/
│   │       ├── model/
│   │       │   ├── detailSections.ts          # unchanged definitions
│   │       │   └── useSectionNavigation.ts    # detail adapter + aliases
│   │       └── ui/
│   │           ├── SectionNav.tsx             # detail adapter
│   │           ├── SectionNav.test.tsx        # unchanged guardrail
│   │           └── TitleDetailView.tsx        # renders the detail return-to-top control
│   ├── pages/browse/ui/
│   │   ├── BrowsePage.tsx                     # render/track/hide navigation
│   │   ├── BrowsePage.sections.test.tsx       # new coverage
│   │   └── BrowsePage.a11y.test.tsx           # extend
│   ├── app/styles/index.css                    # .section-nav-target scroll margin
│   └── shared/i18n/resources/{en,es}.json      # nav landmark label
└── ...
docs/adr/
└── 0010-contained-horizontal-scrolling-explore-section-navigation.md
```

**Structure Decision**: Reuse the existing single frontend with FSD layers. The shared navigation primitive and hook sit in `shared` because two higher-layer consumers (the detail widget and the Browse page) need them and FSD forbids widget-to-widget imports. Detail keeps thin adapters so its public API and tests do not change.

## Design

### Shared navigation module

`shared/ui/SectionNav.tsx`:

```text
SectionNavigationItem = { id: string; labelKey: string }
props: items, activeId, onActivate(id), labelKey, minSections = 2, navRef?
render null below minSections
<nav aria-label={t(labelKey)} class="sticky top-0 z-20 …">
  <ul class="flex snap-x snap-mandatory gap-1 overflow-x-auto overscroll-x-contain">
    <li class="shrink-0"><a href={`#${id}`} aria-current={active ? 'location' : undefined}
        onClick={preventDefault; onActivate(id); activateSection(id)}>…</a></li>
  </ul>
</nav>
```

`shared/lib/useSectionNavigation.ts` is the current detail hook generalized:

```text
useSectionNavigation<T extends string>({ ids, fallbackId, order = ids, resetKey? })
```

Preserved behavior:
- settle window `SECTION_NAVIGATION_SETTLE_MS = 180`
- listeners for `scroll`, `resize`, `scrollend`, `wheel`, `touchstart`, `keydown`
- pending-activation cancellation on manual scroll or navigation keys
- document-end clamp to the last rendered section
- `ResizeObserver` measurement of the navigation height
- threshold using measured nav height + the first target's computed `scroll-margin-top`
- reduced-motion immediate activation
- missing-target tolerance

Added behavior:
- `order` replaces the hardcoded detail order when clamping an out-of-range active id.
- `resetKey` resets the active section to the first id when it changes (Browse media-type switch), without remounting the page or queries.

Detail adapter keeps the old signature and behavior:

```text
useSectionNavigation({ ids }) ->
  shared useSectionNavigation<DetailSectionId>({
    ids,
    fallbackId: 'overview',
    order: DETAIL_SECTION_IDS,
  })
activateDetailSection(id) -> activateSection(id)
detailSectionMotionPreference -> shared prefersReducedMotion export
```

### Stable section targets

`CatalogSectionPreview` changes:

- section: `id={`catalog-section-${capability.id}`}`, `tabIndex={-1}`, `className="section-nav-target flex flex-col gap-3"`
- heading: `id={`catalog-section-${capability.id}-heading`}`
- `aria-labelledby` points at the heading id

This keeps the accessible name and visible heading while making the container the focusable scroll target for every state.

### Browse integration

- Derive `supportedSections` as today.
- Derive `showSectionNavigation = capabilities.isSuccess && !allFailed && supportedSections.length >= 2`.
- Call the shared hook with the rendered ids when the navigation is visible, the first id as fallback, the same ids as order, and `resetKey: mediaType`.
- Set `--section-nav-offset` from the measured navigation height on the landing wrapper.
- Render the page header, then the shared `SectionNav`, then the existing section list. The navigation therefore sits below the header at rest and sticks after the header scrolls away.
- Pass `items` from `supportedSections` using `SECTION_LABEL_KEYS`; pass `labelKey="catalog.navigation.label"`.
- The navigation hides when capabilities fail, when the page-level all-failed error replaces the sections, and when fewer than two sections render.

### Return to top

The shared hook exposes `isStuck`, derived from the same scroll pass as active tracking:

```text
isStuck = window.scrollY > 0 && navRect.top <= 1
```

`BackToTopButton` receives `visible`, a localized `labelKey`, and an optional `focusTargetId`. When visible, it renders one fixed icon-only button at the bottom-right:

- 44×44 CSS px, circular, semantic tokens, visible focus.
- `window.scrollTo({ top: 0, behavior })` with `behavior = 'auto'` under reduced motion, otherwise `'smooth'`.
- Focus moves to `focusTargetId` (`PAGE_HEADING_ID` on Browse) with `preventScroll`.
- No address or history change; it unmounts as soon as `isStuck` becomes false.

Browse renders it after the page content, gated by `showSectionNavigation`, so it is hidden whenever the navigation is hidden. `TitleDetailView` renders the same control after its last section, gated by the detail navigation's minimum-sections rule, with the detail page heading as the focus target. It is not added to category list pages, Home, Search, Saved, or Settings.

### CSS

```css
.section-nav-target {
  scroll-margin-top: calc(var(--section-nav-offset, 0px) + var(--spacing-section));
}
```

The detail `.detail-section-target` rule and `--detail-nav-offset` remain untouched.

### Localization

Add:

- `catalog.navigation.label`: EN "Catalog sections on this page"; ES "Secciones del catálogo en esta página"

Reuse:

- `catalog.sections.trending|popular|topRated`

Copy refinement:

- The section `See all` link renders `catalog.actions.seeAllVisible` ("See all" / "Ver todo") and keeps `catalog.actions.seeAll` with the section interpolation as its accessible name.

### Contained horizontal scrolling

Add ADR 0010 extending ADR 0008 narrowly to the Explore section navigation strip: one contained horizontal list; no page-level overflow at 360, 768, 1024, or 1440 CSS px or 200% zoom; manual real-browser verification required.

## Implementation Sequence

1. Add generic `shared/lib/useSectionNavigation.ts` (moved from detail) with `order` and `resetKey`.
2. Add generic `shared/ui/SectionNav.tsx` and export it.
3. Convert detail `model/useSectionNavigation.ts` and `ui/SectionNav.tsx` to thin adapters; run detail guardrail tests.
4. Add the stable section target, heading id split, focusability, and `section-nav-target` class to `CatalogSectionPreview`.
5. Add `.section-nav-target` CSS and `catalog.navigation.label` plus `catalog.actions.backToTop` in EN/ES.
6. Integrate the navigation, offset token, visibility rule, and media reset in `BrowsePage`.
7. Expose `isStuck` from the shared hook; add `ArrowUpIcon` and `BackToTopButton`.
8. Render the return-to-top control after the page content in `BrowsePage`, gated by navigation visibility; focus the page heading on activation.
9. Render the same control in `TitleDetailView`, gated by the detail navigation's minimum-sections rule, with `detail.actions.backToTop` and the detail page heading.
10. Add ADR 0010.
11. Add and update tests; run `lint`, `typecheck`, `test`, `build`.
12. Manual real-browser verification at the four widths and 200% zoom on both surfaces.

## Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Generalizing the hook changes detail behavior | Keep detail adapters with the exact old signature and `DETAIL_SECTION_IDS` order; `useSectionNavigation.test.tsx`, `SectionNav.test.tsx`, and `TitleDetailPage.navigation.test.tsx` must pass unchanged. |
| Sticky offset is wrong when labels wrap or zoom changes | Measure the rendered nav with `ResizeObserver` and feed `--section-nav-offset`; use the existing `scroll-margin-top` contract the hook already reads. |
| Empty/error states lose their target | Keep the section container rendered and targeted in every state; assert it in tests. |
| Media switch leaves a stale current item | `resetKey: mediaType` resets to the first rendered section; rapid-switch test covers final state. |
| Page-level horizontal overflow | Nav list is the only horizontal scroll container with `overscroll-x-contain`; a11y/responsive tests and manual measurement check page `scrollWidth`. |
| Navigation points to a missing section during all-failed | Hide the navigation when `allFailed` or capabilities fail; test it. |
| Announcement spam | Do not add a live region; update the current item's accessible state only. |
| Return-to-top visibility flickers near the sticky threshold | Derive `isStuck` from the same rAF-coalesced scroll pass and update state only when the boolean changes. |
| Floating control covers content or controls | Place it bottom-right within the existing page bottom padding, use a 44 px target, and verify at every required width and 200% zoom. |
| Control steals focus when it appears | Visibility never calls `focus`; focus moves only after the visitor activates the control. |

## Testing Plan

- `BrowsePage.sections.test.tsx` (new): items and order, one current item, activation target and focus, no history/address change, hiding below two sections and on capabilities failure, all-failed hiding, loading/empty/inline-error item retention, media-switch reset, rapid switch, labelled landmark, semantic list, 44 px classes, contained overflow classes, back-to-top visibility and activation.
- `BrowsePage.a11y.test.tsx` (extend): axe with navigation present; one h1; landmark names distinct.
- `shared/lib/useSectionNavigation.test.tsx` (new): `order` clamping and `resetKey` reset, using the same harness patterns as the detail test.
- `shared/ui/BackToTopButton.test.tsx` (new): hidden state, smooth scroll and heading focus, reduced-motion immediate scroll, localized accessible name.
- `TitleDetailPage.navigation.test.tsx` (extend): detail navigation guardrails remain green, plus back-to-top visibility, activation, focus, and hiding.
- Existing detail hook and `SectionNav` tests remain unchanged and must pass.
- Manual: real browser at 360/768/1024/1440 and 200% zoom on both Browse and detail; sticky offset, heading clearance, contained strip, active tracking, floating control visibility and position, reduced motion, keyboard, touch, EN/ES.

## Post-Design Constitution Re-Check

All gates remain PASS after design. The shared boundary is downward-only; the detail behavior is preserved through adapters; the new horizontal region is recorded in ADR 0010; no dependency, data, or provider change is introduced.

## Complexity Tracking

No violations. No complexity exceptions are required.
