# Phase 0 Research: Movie and TV Show Detail Pages UX/UI Redesign

**Feature**: `010-detail-page-redesign` | **Date**: 2026-12-06

Each decision below resolves a planning choice for the approved specification. The specification
already settles product scope, section order, carousel membership, video privacy, disclosure
semantics, and the single feature 004 supersession; this document records how the frontend will
implement those decisions and which alternatives were rejected.

---

## D1. Scope and architecture boundary

**Decision**: Implement the redesign entirely inside `frontend/`. No backend endpoint, provider
adapter, cache, query key, data model, Prisma schema, package dependency, route, or shared-shell
change is made. The page continues to orchestrate the existing detail, credits, similar, collection,
season, availability, and video queries.

**Rationale**: Feature 004 owns identity, metadata, omission, ratings, seasons, credits, related
titles, states, and the provider boundary. Feature 006 owns availability, feature 007 owns saved
lists, and feature 008 owns video inventory, ranking, privacy, activation, playback, and external
fallback. The specification explicitly forbids new fields, endpoints, providers, and business rules.
Composition is a `pages`/`widgets`/`entities`/`shared` concern.

**Alternatives considered**:

- Extend the detail API with a composed page model: rejected. It would duplicate presentation
  decisions in the backend, couple independent section failures, and violate feature 004's surface
  contract.
- Create a parallel detail page or route: rejected. FR-001 and FR-095 require one continuous page and
  unchanged route identity.
- Add a carousel or sticky-navigation dependency: rejected by Principle XXI and FR-071; native
  scrolling, CSS sticky, and inline SVG cover the requirement.

---

## D2. Section composition source of truth

**Decision**: Introduce a widget-local section registry in
`frontend/src/widgets/title-detail/model/detailSections.ts`. It exports the stable `DetailSectionId`
literal union, the ordered descriptors, and pure render predicates for secondary surfaces. The
registry produces both the rendered section list and the navigation items. Section ids are fixed:
`overview`, `videos`, `where-to-watch`, `seasons`, `cast`, `similar`, `collection`.

**Rationale**: The specification requires the navigation to include only sections that actually
render, including loading, stale, and error sections, and to remove sections that resolve empty.
Deriving both the page and the navigation from one list prevents divergence, a broken target, and a
stale active item. The predicates mirror the components' existing `null` behavior:

- Credits: rendered while loading or errored; rendered when loaded/stale with cast or crew data.
- Similar and collection: rendered while loading or errored; rendered when loaded/stale with at least
  one item.
- Seasons: rendered only for TV with at least one season.
- Videos: rendered whenever the capability is enabled, including loading, no-video, stale, and error
  states. `pages/title-detail` already passes the section only under that capability.
- Availability: rendered whenever the capability is enabled and the page has a resolved title.

**Alternatives considered**:

- Query the DOM for rendered sections after paint: rejected. It creates a second source of truth,
  races React rendering, and cannot distinguish a loading region from a missing one reliably.
- Hard-code navigation items from capabilities alone: rejected. It would keep items for sections
  that resolved empty and violate FR-020 and SC-015.
- Keep every section's `null` logic in `TitleDetailView`: rejected. The navigation would then need a
  duplicate set of predicates.

---

## D3. Sticky navigation positioning and scroll offset

**Decision**: Place `SectionNav` in normal flow at the top of the composed detail view and style it
as `position: sticky; top: 0` with the `canvas` token, a `border-b`, and a z-index below application
overlays but above page content. The shared header remains non-sticky. Measure the navigation's
rendered height with a guarded `ResizeObserver`, store it in a CSS variable on the detail wrapper,
and apply `scroll-margin-top: calc(var(--detail-nav-height, 0px) + var(--spacing-section))` to every
section target through a token-based utility in `app/styles/index.css`.

**Rationale**: FR-022 requires the bar below the header at rest and visible after scrolling; the
specification explicitly keeps the shared header non-sticky. CSS sticky provides this without layout
JavaScript. FR-026 and FR-033 require the offset to reflect the actual rendered height at the
current viewport, zoom, and label wrap. A measured CSS variable satisfies that; a fixed offset does
not. `scroll-margin-top` also covers native `scrollIntoView` calls, including the existing trailer
entry.

**Alternatives considered**:

- Add an arbitrary fixed offset: rejected. It breaks when Spanish labels wrap or text is enlarged.
- Make the shared header sticky: rejected. It changes shared-shell behavior outside the feature and
  contradicts the specification assumption.
- Position the nav with `position: fixed`: rejected. It removes it from flow, requires manual
  content padding, and complicates the rest position below the header.
- Use JavaScript for every scroll: rejected. CSS sticky is simpler and more robust.

---

## D4. Navigation activation, focus, and history

**Decision**: Render each item as a link to its stable fragment (`#videos`) but call
`preventDefault` and use a shared `scrollToTarget` helper. The helper finds the section target,
scrolls it with `scrollIntoView({ block: 'start', behavior })`, respects reduced motion by selecting
`auto`, then focuses the section wrapper (`tabIndex={-1}`) with `preventScroll: true`. The helper
updates the active item. It never calls `history.pushState`, `history.replaceState`, or a router
navigation.

**Rationale**: FR-025, FR-027, FR-032, FR-088, and SC-004 require in-page movement, no history entry,
no address change, and predictable focus. Links preserve familiar navigation semantics; preventing
the default avoids the hash history entry. Focusing the section wrapper rather than an arbitrary
interactive child keeps the next Tab stop inside the target section and avoids scrolling away from
the target. Reduced-motion users receive an immediate jump.

**Alternatives considered**:

- Plain hash links without `preventDefault`: rejected. Browsers create a history entry and change the
  address, which also interferes with return behavior.
- Buttons in the navigation: viable, but links communicate in-page navigation better and preserve
  expected keyboard activation; `preventDefault` removes the history side effect.
- Focusing the heading: viable, but not every section wrapper has a stable heading in its loading or
  error form; the wrapper is the stable target required by FR-102.
- Smooth scrolling with a timer-based focus move: rejected. It is timing-dependent and can scroll
  away from the target after focus.

---

## D5. Active-section tracking

**Decision**: Implement `useSectionNavigation` with one passive `scroll` listener and one `resize`
listener, both coalesced through `requestAnimationFrame`. On each frame, read the section elements'
`getBoundingClientRect().top`, choose the last section whose top is at or above the navigation
bottom plus a small token-based threshold, clamp to the first section at the top and the last
section at the document end, and write state only when the id changes. Observe section geometry
changes with the same measured-height mechanism or a guarded `ResizeObserver`.

**Rationale**: FR-028 and FR-029 require exactly one current section, no visible jitter, no
announcement on every scroll frame, and no stale item at the end. A deterministic "last crossed
section" rule has one answer for every position. Updating state only on change avoids render churn.
No live region is attached to the active item, so scrolling does not produce repeated announcements.

**Alternatives considered**:

- `IntersectionObserver` with several thresholds: rejected. Multiple sections can intersect during a
  scroll, and threshold-based selection produces flicker around boundaries and section heights that
  change as data loads.
- Updating state on every scroll event: rejected. It causes unnecessary renders and can visibly
  jitter.
- `scrollend`-only tracking: rejected. It leaves the active item stale during scrolling and is not
  supported uniformly.
- Deriving the active section from focus: rejected. Scrolling with a pointer or assistive technology
  does not necessarily move focus.

---

## D6. Horizontal carousel primitive

**Decision**: Add `shared/ui/Carousel.tsx` with these responsibilities:

- Render a labeled region (`role="region"` or a `section` with an accessible name) that identifies
  the content and its horizontal browsing behavior.
- Render a semantic `<ul>` with the caller's `<li>` children.
- Use one native `overflow-x-auto` scroll container with `overscroll-x-contain`, optional scroll
  snapping, `min-w-0`, and a shrink-0 item track.
- Render previous and next icon buttons only at the `md` breakpoint and above. They have localized
  accessible names that include the carousel label and direction, 44×44 CSS-pixel hit areas,
  visible focus, and disabled states at the scroll bounds.
- Scroll by approximately one viewport of the carousel per activation, with `smooth` behavior unless
  reduced motion is preferred.
- On focus entering an off-screen card, scroll that card into view within the carousel without
  moving the page vertically or trapping focus.

Callers provide item semantics and widths through existing Tailwind spacing: cast cards, catalog
cards, and video cards. No caller may add a second scroll container.

**Rationale**: FR-036 through FR-044 require a labeled region, a semantic list, one row, contained
overflow, keyboard access, focus visibility, and no dependency. Native scrolling is the simplest
maintainable approach, works with touch, keyboard, and assistive technology, and avoids transform
math. The browser's native focus scrolling plus an explicit `scrollIntoView({ block: 'nearest' })`
handler covers off-screen focused cards.

**Alternatives considered**:

- A transform-based carousel with `translateX`: rejected. It hides content from native scroll and
  focus, requires manual virtualization and resize math, and risks trapping focus.
- A third-party carousel library: rejected. It adds a dependency for behavior available natively and
  often introduces its own focus and ARIA model.
- CSS-only `scroll-snap` with no arrow controls: rejected. FR-037 requires previous and next controls
  on wide viewports when more items exist than are visible.
- Keeping the existing grids: rejected. They produce multiple rows and do not reduce vertical
  growth.

---

## D7. Overview composition and fact grouping

**Decision**: Create `widgets/title-detail/ui/OverviewSection.tsx` containing one section with
`id="overview"` and an accessible name from `detail.sections.overview`. It renders:

1. The existing `DetailHero` with a new `primaryDetails` slot containing the core facts, genres, and
   the consolidated action row. The hero keeps its poster/backdrop, reserved aspect ratio, and
   identity-before-artwork reading order on narrow widths.
2. The existing `DetailOverview` converted to a synopsis block with no section element and no
   `Overview` heading of its own: optional tagline plus the disclosure.
3. `DetailFacts group="extended"` in a visually subordinate block.

`DetailFacts` gains a `group: 'core' | 'extended' | 'all'` prop. Core contains date/year,
runtime or episode length, rating with votes, and genres. Extended contains status, TV season and
episode counts, latest air date, and networks. `all` remains the default so existing tests and any
other caller keep their contract. Formatting helpers are not duplicated.

**Rationale**: FR-002, FR-003, FR-004, FR-006, FR-007, FR-101, and FR-017 require one Overview
section, a decision surface above secondary sections, subordinate extended facts, one target, and
reuse of existing labels. Splitting by group reuses all formatting and omission logic. Removing the
extra `Overview` heading avoids an `h2` before the page `h1` and avoids duplicate naming with the
navigation item; the section gets its accessible name from the navigation label.

**Alternatives considered**:

- Keep the hero, facts, and synopsis as three separate sections: rejected. FR-002 and FR-101 require
  one Overview destination.
- Keep the existing `Overview` heading above the hero: rejected. It places an `h2` before the `h1`
  and duplicates the navigation label.
- Duplicate fact rendering: rejected. It risks formatting and omission divergence.
- Move extended facts into provider metadata: viable but less discoverable. A subordinate block in
  the Overview keeps the information near the title while satisfying FR-004.

---

## D8. Action consolidation and storage notice

**Decision**: Keep both existing save controls and the trailer entry. Replace the separate
`Actions` section heading with one inline action row in the Overview primary area. Add an optional
`showStorageNotice` prop to `SaveToListControls` (default `true`) so other uses are unchanged; the
detail action row passes `false` to both controls and renders the existing localized storage notice
once. Preserve every button label, accessible name, pending/selected state, live announcement, and
the trailer entry's visible label.

**Rationale**: The specification identifies the repeated notices and action heading as vertical
bulk. Feature 007 FR-056 and FR-057 require a visible device-only notice, not one notice per control.
One visible notice preserves the requirement and removes duplication. Keeping the components and
feature hook intact avoids reimplementing saved-state behavior.

**Alternatives considered**:

- Leave both notices and the heading: rejected. It preserves the identified bulk without a
  requirement to do so.
- Remove the notice: rejected. It violates feature 007 FR-056/FR-057 and the constitution's local
  storage warning.
- Build new save buttons in the widget: rejected. It duplicates feature state and announcements.

---

## D9. Expandable text disclosure

**Decision**: Change `shared/ui/ExpandableText.tsx` so that, while collapsed, the paragraph contains
only the preview slice of the provider text plus an ellipsis; while expanded, it contains the full
text. Keep `aria-expanded`, `aria-controls`, the localized show-more/show-less labels, keyboard
operation, and visible focus. Do not add a live region; the button's accessible state change is the
announcement. Use the same component for the synopsis and episode overviews.

**Rationale**: FR-068, FR-103, and SC-018 require visual and assistive presentation to match.
The current `line-clamp-6` keeps the full text in the accessibility tree while hiding it visually,
so a screen reader reads text the sighted visitor sees as collapsed. Rendering only the preview
fixes the mismatch without removing access: expanding exposes the complete text to both audiences.

**Alternatives considered**:

- Keep `line-clamp` and mark the rest `aria-hidden`: rejected. It is fragile, depends on CSS, and
  makes assistive text depend on visual line count.
- Add a live region announcing expanded/collapsed: rejected. It duplicates the native disclosure
  state and risks repeated announcements.
- Create separate synopsis and episode disclosure components: rejected. One shared pattern is
  required by FR-103 and already exists.

---

## D10. Videos presentation

**Decision**: Keep `features/play-trailer` unchanged. Refactor `widgets/title-detail` only:

- Rename the section concept to Videos with `id="videos"` and a `videos-heading` heading. Keep the
  existing localized visible trailer entry label, now targeting `videos`.
- Keep the featured area defaulting to the highest-ranked video selected but not playing. Render a
  reserved 16:9 pre-activation cover using the title's authorized backdrop or poster, with the
  video's type, supplied title, available metadata, disclosure, play control, and authorized
  external option. Do not render a player before activation.
- Render the video inventory as a carousel of visual cards using the same title artwork. Keep the
  six-video initial view and the in-place expansion control; expansion does not issue a request and
  announces once.
- Keep one disclosure in the featured area before its play control and one adjacent to the carousel
  list. Duplication is intentional because FR-052 and feature 008 FR-106 require the notice next to
  each activation area.
- Keep selected and playing state in text and accessible state, not color alone.
- Keep `TrailerPlayer` and the privacy-enhanced embed, referrer policy, accessible title, width rule,
  timeout, and one-iframe rule unchanged.

**Rationale**: The specification explicitly forbids platform thumbnails, new fields, modals,
autoplay, and multiple players. Title artwork is already authorized and already loaded by the
detail hero, so no new request is introduced. Reusing the playback hook preserves the hard-won
privacy, race, timeout, and width behavior from feature 008.

**Alternatives considered**:

- Add per-video thumbnails: rejected. The data model has no field and feature 008 forbids platform
  imagery before activation.
- Use a modal player: rejected by FR-047, FR-062, SC-014.
- Autoplay the featured video on load or hover: rejected by FR-049 and SC-007.
- Move the disclosure into a tooltip or an expandable details element: rejected. It must be visible
  before activation.
- Build a new player lifecycle around the carousel: rejected. It would duplicate and risk regression
  of feature 008 behavior.

---

## D11. Cast, related titles, and season strip

**Decision**:

- `CreditsSection` becomes one `cast` target containing a cast carousel and a compact crew list. The
  cast carousel keeps the 10-person preview limit. Cast cards remain non-interactive text cards.
- `RelatedTitles` renders catalog cards inside the shared carousel. `RelatedSection` keeps its
  heading, stale label, error/retry, loading state, and empty omission; it gains a stable id prop for
  `similar` and `collection`.
- `SeasonSelector` becomes a horizontally scrollable, non-wrapping, snapping selection strip. It
  remains a `ul` of single-select buttons with the existing accessible labels, selected state,
  specials labeling, address replacement, and announcements. Items are shrink-0 with 44×44 hit
  areas.

**Rationale**: FR-035 limits carousels to the specified collections; FR-065 and FR-045 require a
compact season control that is still a selection control. Reusing `CatalogCard` preserves related
title accessible names, rating omission, poster fallback, and navigation. Keeping crew as a grid
avoids turning textual roles into a browsing surface.

**Alternatives considered**:

- Make crew a carousel: rejected by FR-035.
- Make seasons a dropdown or modal: rejected by FR-023 and FR-045.
- Build new related cards: rejected. `CatalogCard` already satisfies target, accessible name, long
  title, image failure, and rating attribution behavior.

---

## D12. Localization

**Decision**: Add keys to both locale resources for: the Videos section heading and navigation label,
the navigation landmark name, carousel region/list/previous/next names, the carousel browsing
descriptor, the selected/current navigation state if needed, the video expansion announcement, the
featured cover label, and the extended-facts label. Reuse `detail.sections.*` for nav items. Extend
`frontend/src/shared/i18n/detailResources.test.ts` or the existing parity test so English and Spanish
keys cannot drift.

**Rationale**: FR-017, FR-092, and SC-011 require all Walplay-owned copy in both languages and no raw
keys. Provider titles and platform names remain provider-supplied and are never translated.

**Alternatives considered**:

- Compose labels from English words in components: rejected by Principle XV.
- Use a new i18n namespace: unnecessary; the existing `detail` namespace and parity test already
  cover the surface.

---

## D13. Validation approach

**Decision**: Extend the existing jsdom/RTL suites for structure, accessible names, focus, classes,
history, disclosure text, carousel state, section presence, and video activation. Add the SC-002
measurement and all layout/touch/sticky checks to `quickstart.md` as mandatory real-browser
validation. Do not add Playwright or another browser harness in this feature.

**Rationale**: The repository has no real-browser visual suite, and the specification explicitly
records that limitation. jsdom cannot prove overflow, sticky offsets, hit-area dimensions, adjacent
target spacing, or touch physics. Adding a browser harness would be a new dependency and a scope
change. Existing automated checks remain the regression baseline; manual evidence closes the
remaining verification gap.

**Alternatives considered**:

- Add Playwright: rejected for this feature by the dependency and scope rules; can be a separate
  testing-infrastructure decision.
- Claim jsdom proves layout: rejected. It would be false evidence.
- Skip responsive validation: rejected by SC-010 and the constitution.
