# Quickstart: Home Discovery Hierarchy

**Feature**: `012-home-discovery-hierarchy` | **Date**: 2026-12-06

This guide is the validation entry point for Feature 012. It proves the approved specification and
the contracts end to end. Detailed models and behavior live in
[data-model.md](./data-model.md), [contracts/home-discovery-contract.md](./contracts/home-discovery-contract.md),
and [contracts/i18n-resources.md](./contracts/i18n-resources.md).

## Prerequisites

- Node.js 22.12 or later; dependencies installed in `frontend/`.
- Provider traffic is mocked in automated tests; tests must never contact TMDB.
- No database, migration, backend change, or new environment variable is required.
- The existing `VITE_RECOMMENDATIONS_ENABLED` flag controls the enabled/disabled composition.
- A browser with DevTools (responsive widths, 200% zoom, keyboard navigation) is required for the
  manual checks.

## Commands

Run the complete frontend quality gates from `frontend/`:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

Run focused suites during development:

```bash
npx vitest run src/pages/home src/widgets/recommendation-area \
  src/shared/i18n/recommendationResources.test.ts src/shared/ui/Dialog.test.tsx
```

## Automated validation scenarios

The suites must prove:

1. **Enabled composition** — with the flag on, the page header renders one `h1` and the tagline, and
   the next content block is the recommendation region. No "Start browsing" `h2` or card appears
   between the header and the region.
2. **Disabled composition** — with the flag off, no region, information control, media-scope
   control, attribution, or popular request renders; the "Start browsing" section remains and links
   to `/browse`.
3. **Heading hierarchy** — with the dialog closed and enabled, exactly one content `h2` exists,
   visible text is "Popular now"/"Popular ahora", the accessible name includes the active media type,
   and no `h3` section heading exists.
4. **Scope control** — the Movies / TV shows group is in the section header, has `aria-pressed`
   state, changes the heading's accessible name, and does not move focus on change.
5. **Explanation control** — exactly one circular information control is present in loading, ready,
   stale, empty, and error states; the complete explanation is absent from the page until it opens.
6. **Dialog behavior** — activation opens a named and described dialog; focus enters the dialog;
   Tab and Shift+Tab stay contained; Escape and the close control close it; focus returns to the
   information control; the background (including the scope control) is inert and does not scroll.
7. **Catalog link visibility** — ready and stale show the header popular link (correct
   `/browse/movies/popular` or `/browse/tv-shows/popular`) and the lower `/browse` link; loading shows
   only the lower link; empty and error show neither lower link and keep their existing actions.
8. **Preserved states** — stale label/time, distinct empty/error copy, disabled retry, announcements,
   provider attribution, the 12-card cap, and saved-title exclusion still behave as before.
9. **Localization** — English and Spanish render every new label and the dialog without raw keys or
   English fallback, and the explanation truthfulness assertions still pass.
10. **Accessibility** — axe has no violations in ready, loading, empty, and error; focus order is
    logical; no state relies on color or icon alone.

## Manual validation scenarios

Use the enabled flag and DevTools network throttling/request blocking as needed.

1. **First viewport (SC-001)** — at 360×640 and at desktop width, confirm the compact header and the
   "Popular now" heading with at least the first recommendation card are visible without scrolling.
2. **Compaction (FR-002, SC-002)** — confirm no "Start browsing" card and no "Discover" heading or
   description appear above the region, and the header uses less vertical space than before.
3. **Modal inertness (SC-004)** — open the explanation with a short viewport; confirm the background
   does not scroll, the scope control cannot be activated, focus stays in the dialog, and Escape and
   the explicit close return focus to the information control.
4. **Long explanation / short viewport** — confirm the dialog scrolls internally without page scroll.
5. **Catalog links (SC-005, SC-006)** — verify the header link opens the active scope's popular
   category; verify the lower link opens `/browse` in ready, stale, and loading; verify empty and error
   show no duplicate lower link.
6. **Disabled mode (SC-007)** — disable the flag; confirm no region or popular request and a working
   "Start browsing" card.
7. **Responsive and zoom (SC-008)** — at 360, 768, 1024, and 1440 CSS px and at 200% zoom, confirm the
   section header wraps without horizontal scrolling and all controls remain operable.
8. **Language (SC-010)** — switch to Spanish; confirm every new label and the dialog are translated
   with no raw keys or English fallback.

## Expected outcomes

- All automated suites pass with no unexpected warnings or errors, including axe checks.
- `lint`, `typecheck`, `test`, and `build` pass.
- Every manual scenario above matches the specification's success criteria.
- No request, route, provider call, storage write, dependency, or backend change is introduced.
