# ADR 0010: Contained Horizontal Scrolling in the Explore Section Navigation

- **Status**: Accepted
- **Date**: 2026-12-07
- **Feature**: `013-explore-section-navigation`
- **Context**: `spec.md`, `plan.md`, `contracts/section-navigation-contract.md`, ADR 0008

## Context

ADR 0008 records the constitutional exception for contained horizontal scrolling and limits it to
the four detail-page carousels and the TV season-selection strip. It states that no other section may
introduce horizontal scrolling and that any new horizontal browsing region requires an amendment to
that ADR or a new ADR.

Feature 013 applies the detail page's sticky, horizontally scrollable section navigation to the
Browse landing. On narrow viewports the navigation item strip is intentionally wider than the
viewport and scrolls horizontally inside itself, which is a new region outside ADR 0008's scope.

## Decision

1. **Scope of the exception.** The Explore section navigation strip on `/browse/movies` and
   `/browse/tv-shows` may scroll horizontally. No other part of the Browse landing may scroll
   horizontally. ADR 0008 remains unchanged for detail pages.

2. **Containment requirement.** Horizontal scrolling is confined to the navigation's single list
   container (`overflow-x: auto`, `overscroll-x-contain`). The page, shared shell, page header,
   media switch, section previews, card grids, states, and attribution never gain horizontal
   scrolling. The item list is one row.

3. **No page-level overflow.** The exception applies at every supported width (360, 768, 1024, and
   1440 CSS pixels) and at 200 percent zoom. Manual real-browser verification is required because
   jsdom cannot prove overflow behavior.

4. **Accessibility obligations remain in force.** The navigation is a labeled landmark containing a
   semantic list; every item is keyboard reachable with a visible focus indicator and a 44 by 44 CSS
   pixel hit area; the current item is exposed as accessible state; activation does not change the
   address or history; `prefers-reduced-motion` is respected.

5. **Reversibility and remediation intent.** The exception is limited to presentation. If a future
   design removes the section navigation or replaces it with a non-scrolling layout, the exception
   narrows or disappears with no data, API, or persistence migration. If the strip ever causes
   page-level horizontal scrolling, clipped content, or a keyboard trap, it must revert to a
   contained non-scrolling layout until the defect is fixed.

## Consequences

- Page-level horizontal scrolling remains prohibited on the Browse landing.
- The navigation strip joins ADR 0008's carousels and season strip as a recorded, narrowly scoped
  horizontal region.
- Responsive and manual checks must measure page `scrollWidth` against the viewport at all required
  widths and at 200 percent zoom.
- Future horizontal regions on the Browse landing require a new ADR or an amendment to this one.

## References

- `specs/013-explore-section-navigation/spec.md` — FR-007, FR-029, SC-007.
- `specs/013-explore-section-navigation/contracts/section-navigation-contract.md` — responsive and
  overflow rules.
- `specs/013-explore-section-navigation/quickstart.md` — manual overflow verification.
- `docs/adr/0008-contained-horizontal-scrolling-detail-carousels.md` — the original contained
  scrolling exception.
