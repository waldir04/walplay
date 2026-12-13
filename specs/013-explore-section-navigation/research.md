# Research: Explore Section Navigation

**Feature**: `013-explore-section-navigation`
**Date**: 2026-12-07

## Decisions

### D1 — Reuse boundary: shared UI + shared hook, detail keeps a thin adapter

**Decision**: Extract the presentational navigation into `shared/ui/SectionNav.tsx` and the scroll/active-tracking hook into `shared/lib/useSectionNavigation.ts`. Keep `widgets/title-detail/ui/SectionNav.tsx` and `widgets/title-detail/model/useSectionNavigation.ts` as thin detail-specific adapters so the detail page's public behavior and tests remain unchanged. The Browse page imports the shared modules directly.

**Rationale**: Feature-Sliced Design forbids a widget slice importing another widget slice, and the detail page is a widget. `shared` is the correct downward layer for a reusable UI primitive and a generic UI-effect hook; `shared/ui/Carousel.tsx` already establishes the precedent for reusable presentational widgets. Server-state hooks stay in entities/features, but this hook performs DOM measurement, scroll, and focus management only.

**Alternatives considered**:
- New `widgets/section-navigation` widget: rejected because the detail widget cannot import it under FSD layering.
- Duplicating the component in Browse: rejected by Principles VI and XVI (reuse and no parallel patterns).
- Moving detail composition to the page layer: rejected as unnecessary churn and risk to Feature 010 behavior.

### D2 — Generic section identity

**Decision**: Make the shared hook generic over a string identity: `useSectionNavigation<T extends string>({ ids, fallbackId, order?, resetKey? })`. The detail adapter supplies `fallbackId: 'overview'` and `order: DETAIL_SECTION_IDS`; Browse supplies the rendered section ids, the first id as fallback, and the media type as `resetKey`. The shared `SectionNav` accepts `{ id: string; labelKey: string }` items plus a `labelKey` for the landmark and a minimum item count.

**Rationale**: The current detailed clamping uses the canonical detail order, not just the rendered subset. Passing `order` preserves that exact behavior. `resetKey` gives Browse the required reset-to-first on media-type switch without changing detail behavior.

**Alternatives considered**:
- Union type shared by both surfaces: rejected because catalog and detail sections are different domains and would couple entities.
- Reset via remounting the whole landing subtree: rejected because it would reset section queries, scroll position, and loading state.
- Reset via an effect in BrowsePage alone: rejected as racy against the hook's own clamping effect.

### D3 — Stable, focusable section targets

**Decision**: In `CatalogSectionPreview`, put the stable id on the `<section>` container, move the heading id to `${sectionId}-heading`, keep `aria-labelledby` pointing at the heading, add `tabIndex={-1}`, and add the `section-nav-target` class. Visible heading text and structure are unchanged.

**Rationale**: `scrollToTarget` focuses the element returned by `getElementById` and relies on that element's `scroll-margin-top`. The heading alone currently carries the id, so the focusable target and the `aria-labelledby` source would otherwise collide.

**Alternatives considered**:
- Target the heading only: workable but fragile because the empty and error states are not the heading, and the section container is the stable element across states.
- Wrap each section in an extra anchor: rejected as unnecessary DOM and duplicate identity.

### D4 — Offset token and scroll margin

**Decision**: Add a `--section-nav-offset` custom property set from the measured navigation height on the Browse landing wrapper, and add a `.section-nav-target` scroll-margin rule that uses it plus the existing section spacing token. Leave the detail `--detail-nav-offset` and `.detail-section-target` rules untouched.

**Rationale**: The active-tracking hook reads the target's computed `scroll-margin-top`. A shared token name would require touching detail CSS; a separate token keeps Feature 010 behavior byte-for-byte while giving Browse its own measured offset.

**Alternatives considered**:
- Reuse `--detail-nav-offset`: rejected because the name is detail-specific and the detail rule would be coupled to Browse.
- Hardcode a top offset: rejected by Principle VII (tokens, no magic offsets) and by the 200% zoom requirement.

### D5 — Item derivation and visibility

**Decision**: Derive items from the same `supportedSections` list Browse already renders, filtered by media type and provider order. Include a section in the navigation whenever its container is rendered, including loading, empty, and inline-error states. Hide the navigation when capabilities are pending or failed, when the all-failed page error replaces the sections, or when fewer than two sections are rendered.

**Rationale**: This mirrors Feature 002's capability gating and Feature 010's "items follow rendered sections" rule, adapted to Browse's decision to keep empty and failed section containers visible. It prevents items that point to missing targets.

**Alternatives considered**:
- Remove empty sections' items as on detail pages: rejected because Browse keeps the empty container with its retry/switch actions, so the container remains a valid destination.
- Show a disabled item for loading sections: rejected because the labeled loading container is already a valid target.

### D6 — Contained horizontal scrolling exception

**Decision**: Record a new ADR (`0010-contained-horizontal-scrolling-explore-section-navigation.md`) that extends the existing contained-scrolling principle narrowly to the Explore section navigation strip. The strip is a single `overflow-x-auto overscroll-x-contain` list; the page itself must never scroll horizontally.

**Rationale**: ADR 0008 explicitly says any new horizontal browsing region requires an amendment or a new ADR. The navigation strip is a new horizontally scrollable region. A narrow ADR keeps the exception auditable and reversible.

**Alternatives considered**:
- Treat the strip as implicitly covered by ADR 0008: rejected because that ADR scopes the exception to detail carousels and the season strip only.
- Avoid horizontal scrolling with wrapping: rejected because the required pattern is the compact detail-style strip, and wrapping would change the shared visual pattern and sticky height behavior.

### D7 — Announcements

**Decision**: Do not add a live region for current-section changes. The current item is exposed through the existing accessible current state, matching the detail pattern, and updating it does not announce every scroll frame.

**Rationale**: Feature 013's success criteria forbid per-frame announcements. The detail implementation already updates only the current item's accessible state and writes React state only when the id changes.

### D8 — Testing strategy

**Decision**: Extend the Browse tests with navigation rendering, hiding, target stability, activation, media-switch reset, and accessibility cases; add a shared-hook test for `resetKey` and `order`; keep the existing detail hook and `SectionNav` tests unchanged as guardrails. Run jsdom tests plus manual real-browser checks at 360, 768, 1024, and 1440 CSS px and 200% zoom.

**Rationale**: jsdom verifies structure and interaction contracts but cannot prove sticky offsets, real overflow, hit-area dimensions, or touch behavior; the constitution and Feature 010's validation limits require manual browser verification for those.

### D9 — Return-to-top visibility and placement

**Decision**: Expose `isStuck` from the existing shared navigation hook, computed during the same rAF-coalesced scroll pass as `window.scrollY > 0 && navRect.top <= 1`. Render a shared `BackToTopButton` on both surfaces that use the shared section navigation: after the Browse page content and after the last detail section, gated by each surface's navigation visibility. Activation calls `window.scrollTo({ top: 0, behavior })`, uses `'auto'` under reduced motion, and moves focus to the page heading with `preventScroll`.

**Rationale**: The hook already measures the navigation and listens to scroll/resize, so no second observer or scroll listener is needed. Gating on both scroll position and the navigation rect avoids showing the control before the navigation pins. Using the same component on Browse and detail keeps the interaction consistent; the detail addition is additive and does not change Feature 010's navigation behavior. Rendering it after the content keeps it out of the navigation landmark and at the end of the keyboard order.

**Alternatives considered**:
- `IntersectionObserver` sentinel above the navigation: rejected as extra DOM and test complexity when the measured rect already answers the question.
- A separate scroll listener in the button: rejected as duplicated work and a second source of truth.
- Rendering the button inside the `<nav>` landmark: rejected because a return-to-top action is not navigation and would pollute the landmark semantics.
- Browse-only scope: rejected after the user requested the same control on detail pages.
- Enabling it on category, Home, Search, Saved, or Settings: rejected because those surfaces do not render the shared sticky section navigation.

### D10 — Short visible "See all" label

**Decision**: Use `catalog.actions.seeAllVisible` ("See all" / "Ver todo") for the visible section action and keep `catalog.actions.seeAll` with the section interpolation as the accessible name (for example "See all Popular").

**Rationale**: The shorter visible text matches the section-header context and the requested copy. The accessible name remains unique per section, satisfying link-purpose and label-in-name expectations, and existing accessible-name tests continue to select the right link.

**Alternatives considered**:
- Short visible and short accessible text: rejected because several links would share the same accessible name.
- Keeping the long visible text: rejected by the requested copy change.
