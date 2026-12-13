# Quickstart: Movie and TV Show Detail Pages UX/UI Redesign

**Feature**: `010-detail-page-redesign` | **Date**: 2026-12-06

This guide is the validation entry point for the redesign. It proves the approved specification and
the two UI contracts end to end. It does not restate implementation details; those live in
[plan.md](./plan.md), [data-model.md](./data-model.md), and the contracts.

## Prerequisites

- Node.js 22.12 or later.
- Repository dependencies installed in both applications.
- Provider traffic is mocked in tests; automated validation must never contact TMDB or YouTube.
- Capability flags are supplied by test fixtures. For a manual enabled-capability run, use the
  existing local environment configuration with availability, trailers, and personal lists enabled.
- No database or backend change is required by this feature. The existing frontend API configuration
  remains valid.

## Commands

Run from `frontend/`:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

Run the focused detail suites during development:

```bash
npx vitest run src/pages/title-detail src/widgets/title-detail src/entities/catalog/ui/detail src/shared/ui/Carousel.test.tsx src/shared/ui/ExpandableText.test.tsx
```

Start the application for manual checks:

```bash
npm run dev
```

Do not bypass hooks or CI. A skipped quality gate is not valid evidence.

---

## Automated acceptance scenarios

### A. Overview and hierarchy

1. Open a movie with complete metadata. Verify one `h1`, one Overview target, and that the poster,
   content type, title, date, runtime, rating with vote count, genres, and actions are inside the
   Overview before any secondary section.
2. Open a TV show. Verify first-air date and episode length are core facts, and that movie-only facts
   and collection membership are absent.
3. Open a title with sparse metadata. Verify missing facts are omitted with no empty labels,
   placeholders, or fabricated values.
4. Verify the synopsis is inside the Overview and no separate Synopsis heading, target, or navigation
   item exists.
5. Verify extended facts (status, TV counts, latest air date, networks) are present but subordinate,
   and provider details (popularity, provider note, TMDB attribution) remain last and visible.
6. Verify the trailer entry appears only when at least one eligible video is known and targets
   `videos`.

### B. Section navigation

1. With at least two rendered sections, verify the sticky navigation is present, visible at rest, and
   visible after scrolling.
2. Activate every item. Verify the correct section is reached, its heading is not obscured, focus is
   usable, the address is unchanged, and no history entry is added.
3. Scroll through the page. Verify exactly one item is current at every position and at the end.
4. Resolve a section empty. Verify its navigation item and target are removed and the page remains
   valid.
5. Fail a section. Verify its item remains and reaches the inline error and retry without retrying
   other sections.
6. Change language while at a section. Verify labels update and the active item and position remain
   valid.
7. Prefer reduced motion. Verify activation jumps without animation.
8. Verify fewer than two rendered sections hides the navigation completely.

### C. Carousels

1. Verify videos, cast, similar titles, and movie collection use one labeled region with a semantic
   list and one horizontal row on wide viewports.
2. Verify desktop previous/next controls have localized accessible names, visible focus, 44×44 hit
   areas, and disabled/inert ends.
3. Verify narrow viewports hide arrows and support natural touch scrolling.
4. Tab through every card. Verify off-screen cards scroll into view, focus is visible, and focus is
   not trapped.
5. Verify only the carousel scrolls horizontally; the page does not.
6. Verify long titles, Spanish labels, and failed images remain readable and operable.
7. Verify synopsis, facts, availability, crew, seasons, and episodes are not carousels.

### D. Videos and featured player

1. Open a title with zero, one, and several eligible videos. Verify the Videos section stays rendered
   for loading, no-video, stale, and error states while the capability is enabled.
2. Verify the featured area defaults to the highest-ranked video as selected but not playing, and
   that the cover uses the title's existing artwork.
3. Before any activation, verify zero iframes, zero platform requests, and zero platform-hosted
   images.
4. Verify the disclosure, terms and privacy links, and playback-mode statement are visible before the
   featured play control and adjacent to the carousel and its play actions.
5. Activate a specific card. Verify playback starts, exactly one iframe exists, and the change is
   announced once.
6. Activate another video quickly. Verify only the newest selection survives, the previous player
   unloads, and at most one iframe exists.
7. With more than six videos, verify the initial view is bounded and the in-place reveal adds the
   remaining eligible videos without a request.
8. Verify selected and playing are indicated in text or accessible state.
9. Verify no video, inventory failure, stale, unavailable, and width-too-small states remain distinct
   and the rest of the page remains usable.
10. Change language during playback. Verify Walplay labels update, playback is not interrupted, and
    inventory is not refetched.

### E. TV seasons and episodes

1. Open a show with many seasons. Verify the season control is a contained horizontal strip that does
   not wrap into many rows, and every season remains reachable.
2. Change season. Verify the existing address replacement, selected state, announcement, and episode
   refresh, and that the page does not jump to another section.
3. Verify every usable episode is present in provider order with available metadata.
4. Collapse and expand an episode overview from the keyboard. Verify only the preview text is present
   while collapsed, the full text is present when expanded, the control reports its state, and the
   visual and assistive presentations match.
5. Verify a movie renders no seasons or episodes.

### F. Accessibility, localization, and responsive structure

1. Run axe on movie, TV, empty, stale, error, not-found, and failed-section states. Verify no critical
   or serious violations.
2. Verify one `h1`, logical `h2`/`h3` order, labeled landmarks, labeled lists, and labeled carousels.
3. Verify every interactive control is keyboard operable with visible focus and no trap.
4. Verify all new copy exists in English and Spanish with no raw keys and provider titles unchanged.
5. Verify no page-level horizontal overflow and no clipped or overlapped essential content at 320,
   360, 768, 1024, and 1440 CSS pixels and at 200 % zoom in the automated structural checks.
6. Verify reduced motion suppresses smooth scrolling and decorative transitions without losing state.

---

## SC-002 baseline and measurement protocol

This is a manual real-browser measurement. It is not automated by this feature.

### Fixture

Use one TV show with:

- Complete metadata, including a long synopsis.
- Three regular seasons.
- Ten episodes in the selected season.
- Ten cast members and six crew members.
- Twelve similar titles.
- Availability enabled.
- At least eight eligible videos, so the six-video initial view and in-place expansion are exercised.

### Equivalence

The baseline and redesign use the same fixture data, capability flags, interface language (`en`),
browser, viewport (1440 by 900 CSS pixels), and 100 % zoom. No content may be removed, hidden,
clipped, or shortened to improve the measurement.

### Measurement

In the real browser:

1. Measure the vertical distance from the top of the page to the top of the Similar section heading.
2. Record the total document scroll height.
3. Record the browser name and version, the fixture definition, and the measurement method.
4. Repeat with the same method for the baseline and the redesign.

### Guardrails

Acceptance is valid only when all of the following hold:

- Body and caption typography, spacing, radii, contrast, and card readability remain at design-system
  values.
- No text is smaller than the design-system body or caption size.
- No line-height, letter-spacing, or padding is compressed below design-system values.
- All required sections and controls remain present and operable.
- No page-level horizontal scrolling exists.
- Each visual collection occupies one row.
- The sticky navigation and every section target work.

### Result

Acceptance is met when the redesigned distance is smaller than the baseline and all guardrails are
satisfied. The target is a reduction of at least 900 CSS pixels (one viewport height). If the target
cannot be reached without a guardrail violation, record the largest compliant reduction and the
reason for review. A positive reduction with all guardrails satisfied is sufficient for acceptance.

---

## Manual browser checklist

Run in a real browser because jsdom cannot prove these behaviors.

### Widths and zoom

Verify at 360, 768, 1024, and 1440 CSS pixels and at 200 % zoom:

- Sticky navigation remains usable; its measured height and scroll offsets stay correct when Spanish
  labels wrap or text is enlarged.
- No page-level horizontal scrolling outside carousels and the season strip.
- Carousels occupy one row and contain their own overflow.
- Arrow controls appear only at wide widths and meet the 44×44 hit area.
- Season controls meet the 44×44 hit area and adjacent controls do not overlap.
- No essential text or control is clipped or overlapped.
- Long and non-Latin titles remain readable.
- Touch scrolling and scroll snapping work without trapping focus.

### Keyboard and assistive technology

- Tab through the page in order, including the skip link, header, navigation, Overview actions,
  carousels, videos, seasons, episodes, and provider details.
- Activate every navigation item and verify focus, target, offset, and no address or history change.
- Collapse and expand the synopsis and an episode overview with Enter and Space.
- Verify off-screen carousel cards scroll into view when focused.
- Verify no keyboard trap.
- With a screen reader, verify:
  - One primary heading and logical section headings.
  - Labeled navigation, carousels, lists, and controls.
  - Exactly one current section is exposed.
  - Video selection, readiness, failure, expansion, season change, and loaded states announce once.
  - Collapsed text is not read as if visible.

### Reduced motion

- Set `prefers-reduced-motion: reduce`.
- Verify section navigation and carousel movement are immediate or non-animated.
- Verify no state or information is lost.

### Screenshots and recordings

Capture at desktop and mobile widths:

1. Overview with hero, core facts, genres, actions, and synopsis.
2. Sticky navigation at rest and after scrolling.
3. A carousel with controls and a focused card.
4. The featured video area before activation, including the disclosure.
5. The video carousel after in-place expansion.
6. The TV seasons strip and episode list, including a collapsed and expanded overview.

Do not fabricate screenshots or use mockups as evidence. If a capture is unavailable, leave it as a
placeholder and state what remains to be captured.

---

## Expected quality gates

- `npm run lint`, `npm run typecheck`, `npm run test`, and `npm run build` pass in `frontend/`.
- Existing detail tests pass after adaptation; no required behavior is deleted to make a test pass.
- New tests cover composition, navigation, carousel, disclosure, video, season, localization, and
  responsive structure.
- No unexpected test warnings.
- No new dependency, endpoint, provider, data field, persistence, or unrelated page change.
- No platform thumbnail request, multiple simultaneous players, player overlay, autoplay, or modal.
- English and Spanish resource parity holds.
- The manual real-browser evidence and the SC-002 measurement are recorded before acceptance.
