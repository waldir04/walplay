# Quickstart: Movie and TV Detail Pages UI Polish

**Feature**: `011-detail-page-polish` | **Date**: 2026-12-06

This guide is the validation entry point for Feature 011. It proves the approved specification and
the contracts end to end without restating implementation details. Detailed models and behavior live
in [data-model.md](./data-model.md), [detail-ui-contract.md](./contracts/detail-ui-contract.md), and
[credits-person-contract.md](./contracts/credits-person-contract.md).

## Prerequisites

- Node.js 22.12 or later.
- Repository dependencies installed in the root, `frontend/`, and `backend/` as applicable.
- Provider traffic is mocked in automated tests; tests must never contact TMDB, YouTube, or JustWatch.
- Manual enabled-capability runs use the existing local configuration with trailers, availability, and
  personal lists enabled.
- No database, migration, or new environment variable is required.
- A browser with DevTools network throttling and request-blocking support is required for manual image
  failure and privacy checks.

## Commands

Run the complete frontend quality gates from `frontend/`:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

Run the complete backend quality gates from `backend/` because the credits mapper and contract change:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

Run focused suites during development:

```bash
# Frontend
npx vitest run src/widgets/title-detail src/pages/title-detail \
  src/entities/catalog/ui/detail src/shared/ui

# Backend
npx vitest run src/providers/tmdb/tmdb.detail.mapper.credits.test.ts \
  src/routes/detail.routes.integration.test.ts
```

Start the applications for manual checks:

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

Do not bypass hooks or CI. A skipped quality gate is not valid evidence.

---

## Automated acceptance scenarios

### A. Sticky navigation

1. Render a detail page with at least four sections. Activate each item and assert the target becomes
   current immediately.
2. Simulate a smooth scroll passing intermediate section positions before the target; assert the
   clicked item never reverts to an intermediate section.
3. Simulate the settle event/timeout; assert the target remains current at rest.
4. Simulate manual scrolling (`wheel`/`touchstart`/scroll key plus scroll events); assert the observed
   section becomes current and no stale lock remains.
5. Scroll to the document end; assert the final rendered item is current, including a short final
   section.
6. Remove a rendered empty section; assert the current id moves to a remaining section.
7. Assert no URL fragment, history entry, or route state change. Assert reduced-motion activation is
   immediate and follows the same final-state rules.
8. Assert state updates are coalesced and do not announce on every scroll frame.
9. Change the measured navigation height (label wrap or enlarged text) or the viewport, and assert the
   scroll offset and current-section calculation recompute without a stale item.

### B. Overview actions and return link

1. Render a movie with personal lists and trailers enabled.
2. Assert watchlist, favorites, and trailer-entry controls are circular icon-only controls with
   localized accessible names, tooltips, 44×44 hit areas, visible focus, and selected/pressed states.
3. Toggle watchlist and favorites; assert saved state, pending state, failure feedback, and
   announcements still work.
4. Assert the trailer entry reaches the Videos section and moves focus there.
5. Assert "Back to catalog" (and "Back to search" when applicable) remains a text link with a
   left-arrow icon and is not icon-only.
6. Assert the guest-storage notice remains visible.

### C. Videos and disclosure

1. Render an inventory with more than six videos. Assert every video card is present on initial render,
   no "Show more videos"/"Show fewer videos" control exists, and no expansion announcement exists.
2. Assert the list uses the shared Carousel, previous/next controls disable at the boundaries, and the
   list can be traversed first-to-last.
3. Assert keyboard tabbing reaches every card and both carousel controls with visible focus; focused
   cards scroll into view.
4. Assert no iframe, player, media load, or third-party playback request exists while the list is
   displayed. Activate play and assert exactly one privacy-enhanced player loads.
5. Activate the external YouTube control; assert the exact authorized URL, `target="_blank"`,
   `rel="noopener noreferrer"`, and no detail-page navigation.
6. Assert the external control's accessible name includes the platform, YouTube, leaving-Walplay, and
   new-tab behavior; assert no separate per-video information control renders and the warning lives on
   the external link itself.
7. Assert the external control does not render when no external URL exists.
8. Open the section disclosure control; assert the complete YouTube disclosure, title, description,
   Terms/Privacy URLs, focus entry, Escape, close control, focus restoration, scroll containment, and
   background inertness.
9. Assert no permanent YouTube disclosure paragraph remains in the featured area or list.
10. Assert an empty inventory renders the existing empty state with no carousel controls.

### D. Selected states

1. Select a video; assert no visible "Selected" text, the accent border/background treatment, one
   `aria-current` on the card, a consistent `aria-pressed` on the play control, and that focus styling
   remains distinct. Repeat the selected-treatment check for the featured cover.
2. Select a season; assert no visible "Selected" text, the same treatment as the video card,
   `aria-pressed`, and unchanged episode loading and address behavior.
3. Assert selection still drives playback and single-player behavior.

### E. Provider badges and service marks

1. Render providers with logos, without logos, and with a failing logo. Assert 48–52 px circular
   containers, centered `object-contain`, no adjacent name, accessible name, tooltip, and a named
   fallback with no broken-image indicator.
2. Assert provider entries have no link/button role, no click action, and no pointer cursor.
3. Render an availability result with a source-supplied destination. Assert the TMDB logo mark links
   to exactly `destination.url` with `target="_blank"` and safe `rel`, and its accessible name and
   tooltip carry the leaving-Walplay/new-tab warning. Assert no separate adjacent information control
   is rendered.
4. Render a result without a destination, with a malformed URL, or with a non-TMDB host. Assert no mark
   and no constructed URL.
5. Force the TMDB asset to fail; assert the accessible "TMDB" fallback and no wrong-service logo.
6. Assert the page-level `ProviderAttribution` remains a non-linked logo plus statement.
7. Assert the JustWatch attribution remains localized text, is not a link/button, has no logo, and the
   complete disclaimer is available through its dialog in English and Spanish.

### F. Cast and crew profiles

1. Render cast and crew entries with valid `personId`. Assert portrait, name, and external-link icon
   share the same TMDB person URL, open in a new tab with safe `rel`, and have visible focus.
2. Assert the external icon has a localized "View profile on TMDB" tooltip and new-tab accessible
   name; character/job/role text is not interactive.
3. Render entries with missing, zero, negative, non-integer, and malformed identifiers. Assert no link,
   no icon, the existing portrait fallback, and that the credits payload still renders (an invalid
   present value is normalized to unavailable rather than failing the surface).
4. Assert a portrait without an identifier is not clickable and a valid identifier without a portrait
   still links the name and icon.
5. Assert no profile URL is derived from a name and no new provider request occurs.

### G. Image fallbacks

For each category — poster, related/collection poster, backdrop, video artwork, episode still, cast
portrait, crew portrait, provider logo, TMDB mark — force the image to fail and assert:

1. No broken-image icon appears.
2. The container keeps its aspect ratio and dimensions.
3. A consistent fallback renders without layout shift.
4. Existing `object-fit`, `srcSet`, `sizes`, lazy loading, and decoding are preserved for successful
   images.
5. Decorative fallbacks do not create duplicate announcements; meaningful fallbacks preserve their
   accessible names.

### H. Accessibility and localization

1. Run axe on the modified detail surfaces, navigation, action controls, video cards, provider
   badges, TMDB mark, JustWatch text, person links, dialogs, and season controls.
2. Keyboard-walk the full detail journey: one `h1`, logical order, visible focus at every step, no
   keyboard trap, Escape closes tooltips/dialogs, focus returns to the trigger.
3. Run the disclosure, tooltip, accessible-name, fallback, selected-state, service-mark, and
   person-link tests under `en` and `es`.
4. Switch language while a dialog, tooltip, or selection is active; assert no stale text.
5. Assert no raw translation key renders and English/Spanish resources stay at parity.

### I. Responsive and layout

1. Assert the documented class/layout expectations at 360, 768, 1024, and 1440 px and at 200% zoom.
2. Assert no page-level horizontal scrolling, clipped controls, or overlapping content.
3. Assert the video list scrolls horizontally only inside its container.
4. Assert dialog content scrolls inside the dialog without moving the page background.
5. Assert the navigation offset and active tracking remain correct when labels wrap or the viewport
   resizes.

### J. Regression

Rerun the existing detail navigation, keyboard, motion, responsive, trailer privacy/selection/
activation, availability, personal-list, season, related, locale, and a11y suites. Rerun backend
detail contract, mapper, service, and route integration suites.

---

## Manual browser checklist

### Navigation

- Click every navigation item and confirm the highlight follows the target during and after smooth
  scrolling; repeat with reduced motion.
- Manually scroll from top to bottom and back; confirm exactly one current item, no flicker, and the
  final item at the document end.
- Interrupt a click-initiated smooth scroll with a wheel or touch gesture; confirm the highlight
  reflects the real position without a stale lock.

### Controls and tooltips

- Hover and keyboard-focus every icon control, provider badge, and external indicator; confirm tooltip
  placement, no clipping at viewport edges, Escape dismissal, and no tooltip over an open dialog.
- Confirm every icon-only control has a visible focus indicator distinct from selected styling.
- Confirm "Back to catalog"/"Back to search" remains a text link with a left arrow.

### Dialogs

- Open both dialogs at 360 px and 1440 px; confirm focus entry, Tab containment, Escape, close button,
  background inertness, long-content scrolling, and focus restoration.
- Confirm the YouTube dialog links open the existing Terms and Privacy destinations in a new tab.
- Confirm the JustWatch dialog content in English and Spanish.
- Confirm no permanent YouTube disclosure or JustWatch disclaimer paragraph remains on the page
  surface while both complete disclosures remain reachable.

### Videos

- On a title with more than six videos, confirm every video is visible in the initial list, no
  "Show more videos"/"Show fewer videos" control exists, and each video is reachable with the
  previous/next controls.
- On a touch device, swipe the video list from first to last; confirm native scrolling, no accidental
  activation, and no dropped cards.
- With a keyboard, tab into the list; confirm every card and both carousel controls are reachable,
  focused cards scroll into view, and controls disable at the boundaries.
- With the network panel open, load a Videos section and confirm no iframe, media, or third-party
  playback request occurs until explicit play activation.
- Confirm a title with no videos shows the existing empty state and no carousel navigation controls.
- Confirm the selected video's treatment and accessible state remain intact.

### Service marks

- Confirm the TMDB availability mark uses the TMDB logo, links to exactly the source-supplied
  destination, opens in a new tab, and carries the leaving/new-tab warning without a separate
  information control.
- Confirm a title/region with no source-supplied destination shows no TMDB availability mark and no
  constructed URL.
- Confirm the page-level TMDB attribution remains a non-linked logo plus statement.
- Confirm the JustWatch text attribution remains, is not clickable, uses no logo, and does not imply a
  destination.
- Confirm the JustWatch text and TMDB mark are never interchanged and never describe each other's
  service.

### Cast and crew

- Open an entry with a valid identifier; confirm portrait, name, and external-link icon all open the
  same TMDB profile in a new tab.
- Confirm an entry without a valid identifier has no link and no icon and the portrait fallback remains.

### Images and responsive

- Force image failures with DevTools for every category; confirm no broken icons, no layout shift, and
  consistent fallback visuals, including a failed video card artwork that stays in the list.
- Confirm no horizontal page scroll at supported widths and at 200% zoom.
- Keyboard-only walkthrough of the full detail journey with visible focus and logical order.
- Screen-reader spot check of navigation current state, selected video/season, provider names,
  external-link warnings, dialog announcements, and image fallback behavior.

---

## Expected quality gates

- `frontend` `lint`, `typecheck`, `test`, and `build` pass with no unexpected warnings.
- `backend` `lint`, `typecheck`, `test`, and `build` pass with no unexpected warnings.
- No `any`, unjustified type assertion, or unjustified suppression is introduced.
- Provider traffic remains mocked; no test contacts a real external service.
- The feature adds no runtime dependency and no new network request.
- Manual evidence is recorded for sticky offsets, touch scrolling, hit areas, tooltip clipping, dialog
  scrolling, and 200% zoom; jsdom results alone are not treated as proof of layout behavior.
