# ADR 0008: Contained Horizontal Scrolling in Detail Page Carousels

- **Status**: Accepted
- **Date**: 2026-12-06
- **Feature**: `010-detail-page-redesign`
- **Context**: `spec.md`, `plan.md`, `contracts/`, constitution v1.4.0

## Context

The constitution forbids page-level horizontal scrolling at supported widths unless a deliberately
contained region is recorded as an explicit constitutional exception (Principle VII, and the
recorded-exceptions rule in Principle XVI). Feature 010 redesigns the movie and TV detail pages and
introduces four horizontal carousels (videos, cast, similar titles, and movie collection) plus a
horizontally scrollable season-selection strip.

Without a recorded exception, those regions would appear to violate Principle VII even though only
their own contained scroll containers move horizontally. The exception must be durable, explicit, and
reviewable, not an unstated implementation detail.

## Decision

1. **Scope of the exception.** Only the four carousels identified by FR-035 (videos, cast, similar
   titles, and movie collection) and the TV season-selection strip may scroll horizontally. No other
   section may introduce horizontal scrolling.

2. **Containment requirement.** Horizontal scrolling is confined to a single scroll container inside
   each carousel or the season strip. The page, the shared shell, the Overview, facts, availability,
   crew, and episodes never gain horizontal scrolling. Overflow is clipped or contained at the region
   boundary, and each visual collection occupies one row on wide viewports.

3. **No page-level overflow.** The exception applies at every supported width (360, 768, 1024, and
   1440 CSS pixels) and at 200 percent zoom. Manual real-browser verification is required because
   jsdom cannot prove overflow behavior.

4. **Accessibility obligations remain in force.** Each carousel is a labeled region containing a
   semantic list, exposes accessible previous/next controls on wide viewports, supports natural touch
   scrolling on narrow viewports, keeps every card keyboard reachable without trapping focus, and
   respects `prefers-reduced-motion`. The season strip remains a selection control, not a content
   carousel.

5. **Reversibility and remediation intent.** The exception is limited to presentation. If a future
   design or technical decision removes the carousels or the season strip, the exception narrows or
   disappears with no data, API, or persistence migration. If the exception ever causes page-level
   horizontal scrolling, clipped content, or a keyboard trap, the affected region must revert to a
   contained non-scrolling layout until the defect is fixed.

## Consequences

- Page-level horizontal scrolling remains prohibited; only the recorded regions may scroll.
- Any new horizontal browsing region requires an amendment to this ADR or a new ADR.
- Responsive and manual checks must explicitly measure page `scrollWidth` against the viewport at the
  supported widths and at 200 percent zoom.
- The shared shell, header, and content width remain unchanged.

## References

- `specs/010-detail-page-redesign/spec.md` — FR-035 through FR-045, FR-082, SC-010, and Limitations.
- `specs/010-detail-page-redesign/contracts/interaction-contract.md` — carousel and responsive rules.
- `specs/010-detail-page-redesign/quickstart.md` — real-browser overflow verification.
