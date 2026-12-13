# Quickstart: Explore Section Navigation

**Feature**: `013-explore-section-navigation`

## Prerequisites

- Node.js >= 22.12
- Dependencies installed in `frontend/`
- A running backend/catalog mock as required by the existing Browse page setup

## Automated validation

```bash
cd frontend
npm run lint
npm run typecheck
npm run test
npm run build
```

Targeted runs while developing:

```bash
cd frontend
npx vitest run src/pages/browse/ui/BrowsePage.sections.test.tsx
npx vitest run src/pages/browse/ui/BrowsePage.a11y.test.tsx
npx vitest run src/shared/ui/BackToTopButton.test.tsx
npx vitest run src/widgets/title-detail/model/useSectionNavigation.test.tsx
npx vitest run src/widgets/title-detail/ui/SectionNav.test.tsx
npx vitest run src/pages/title-detail/ui/TitleDetailPage.navigation.test.tsx
```

Expected: zero failures and no unexpected `console.warn`/`console.error` output.

## Manual browser validation

Start the app as usual (`cd frontend && npm run dev`) and open:

- `/browse/movies`
- `/browse/tv-shows`
- Any detail page with at least two navigable sections, for example `/browse/movies/title/<id>`

### 1. Visibility

- With two or more supported sections, a labeled secondary navigation appears below the page header.
- With fewer than two supported sections, no navigation and no empty region appear.
- Force a capabilities failure: only the page-level error appears; no navigation.
- Force every section to fail: only the page-level error appears; no navigation.

### 2. Activation

- Activate every item by pointer and by keyboard.
- The page reaches the correct section; the heading is not hidden under the sticky bar.
- Focus lands on the section container; the next Tab moves predictably.
- The address does not change and Back does not step through section history.

### 3. Active tracking

- Scroll slowly from top to bottom; exactly one item is current at each settled position.
- At the document end, the last item is current.
- No flicker between items; no screen-reader announcement storm.

### 4. Return to top

- At the top of the landing or a detail page, no floating control is visible.
- Scroll until the section navigation is pinned: one circular icon-only control appears at the bottom-right.
- Activate it by pointer and by keyboard: the page returns to the top, focus moves to the page heading, the address and history are unchanged, and the control hides.
- Repeat the check on a detail page; focus must return to the detail page heading.
- With reduced motion enabled, the return is immediate or non-animated.
- Hide the navigation (fewer than two sections, capabilities failure, or the all-failed page error): the control is not visible even after scrolling.
- At 200% zoom and at 360 CSS px width, the control remains reachable and does not cover essential controls.

### 5. Section states

- Make one section slow: its item exists and reaches the loading container.
- Make one section empty: its item exists and reaches the empty state with retry/switch.
- Make one section fail: its item exists and reaches the inline error and retry.
- Confirm activating a failed section does not retry other sections.

### 6. Media type

- Switch Movies to TV shows; items update to the TV sections.
- The current section resets to the first rendered section; no previous-type current state remains.
- Switch rapidly; the final type wins.
- Use a media type with fewer than two supported sections; the navigation hides.

### 7. Accessibility

- Keyboard only: all items reachable, visible focus, no trap, no focus steal on load.
- Screen reader: the landmark name is announced, the items form a list, and the current item is identifiable.
- Item hit areas are at least 44 by 44 CSS px.
- Reduced motion: activation is immediate or non-animated.
- Skip link, page heading focus, route announcement, and document title still work.

### 8. Responsive and zoom

At 360, 768, 1024, and 1440 CSS px width, and at 200% zoom:

- The navigation strip scrolls horizontally inside itself and every item remains reachable.
- The page does not scroll horizontally: compare `document.documentElement.scrollWidth` with `window.innerWidth`.
- Headings are not obscured after activation.
- Long Spanish labels wrap or scroll without clipping or overlap.

### 9. Localization

- Switch to Spanish: item labels are Tendencias / Popular / Mejor valoradas; the landmark name is localized.
- No raw translation keys or English fallback text appear in the navigation.

## Evidence to capture

- Screenshots of the landing navigation at mobile and desktop widths.
- The sticky state while scrolled.
- The contained horizontal strip.
- The current-section indication.
- `scrollWidth` vs `innerWidth` at each required width and at 200% zoom.
