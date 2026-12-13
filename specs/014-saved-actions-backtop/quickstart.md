# Quickstart: Saved Actions and Back-to-Top

**Feature**: `014-saved-actions-backtop`

Validation guide only. Implementation detail lives in [plan.md](./plan.md) and the contracts under [contracts/](./contracts/). Data shapes are in [data-model.md](./data-model.md).

## Prerequisites

- Node.js >= 22.12
- Dependencies installed in `frontend/`
- A way to seed saved titles for Saved Watchlist and Favorites (existing test fixtures or manual use of the Save control on a detail page)

## Automated validation

```bash
cd frontend
npm run lint
npm run typecheck
npm run test
npm run build
```

Expected: zero failures, zero lint warnings, no unexpected `console.warn` / `console.error` output.

Targeted runs while developing:

```bash
cd frontend
npx vitest run src/features/toggle-saved-title/ui/SavedEntryActions.test.tsx
npx vitest run src/features/toggle-saved-title/ui/SaveToListIconControl.test.tsx
npx vitest run src/widgets/saved-collection/ui/SavedCollectionManage.test.tsx
npx vitest run src/pages/saved/ui/SavedPage.keyboard.test.tsx
npx vitest run src/pages/saved/ui/SavedPage.a11y.test.tsx
npx vitest run src/pages/saved/ui/SavedPage.locale.test.tsx
npx vitest run src/pages/catalog-category/ui/CatalogCategoryPage.test.tsx
npx vitest run src/pages/catalog-category/ui/CatalogCategoryPage.a11y.test.tsx
npx vitest run src/shared/lib/useBackToTopVisibility.test.tsx
```

## Manual browser validation

Start the app (`cd frontend && npm run dev`) and verify at 360, 768, 1024, and 1440 CSS px width and at 200% zoom, in English and Spanish, with reduced motion enabled.

### 1. Saved membership controls

Open `/saved/watchlist` with at least one entry.

1. The entry shows a selected bookmark (remove from watchlist) and a heart (add to favorites). No visible "Remove" text button remains.
2. Hover/focus the bookmark: the tooltip says "Remove from watchlist" / "Quitar de la lista para ver"; the accessible name says "Remove {title} from watchlist".
3. Activate the heart: the title is added to Favorites, the heart fills, and exactly one announcement plays. The entry stays on Saved.
4. Activate the bookmark: the title leaves Watchlist, focus moves to the next entry's current-collection icon (or the page heading when empty), and exactly one announcement plays.
5. Repeat on `/saved/favorites`; the mapping is reversed.
6. Keyboard-only: every control is reachable, has visible focus, and is 44×44 CSS px.
7. Pending: activate repeatedly; only one mutation and one announcement occur; the control is busy and disabled meanwhile.
8. Degraded entry: both controls remain. Unreadable entry: only the current-collection removal control appears.

### 2. Bulk destructive actions

Open the manage area on Saved at a width below `sm`.

1. The initial pair ("Delete watchlist/favorites" and "Delete all saved titles") is stacked, equal width, and each spans the content width.
2. Choose one: the confirmation and cancel pair follows the same equal-width, full-width, stacked rule.
3. At or above `sm`, the buttons sit in a row and copy, order, confirmation, cancel, and deletion are unchanged.
4. Repeat for the other collection; behavior is symmetric.
5. Spanish labels wrap without clipping and without horizontal overflow.

### 3. Back-to-top

For each of `/browse/movies/popular`, `/browse/tv-shows/top-rated`, a `/search?q=...` valid query, and `/saved/watchlist`:

1. At the top and just below one viewport of scroll: no control.
2. At or just above one viewport of scroll: exactly one floating control appears bottom-right.
3. Activate by pointer and by keyboard: the page returns to the top, focus moves to the page heading, the control hides, and the address/history are unchanged.
4. Enable reduced motion: the return is immediate or non-animated.
5. Search guidance (no valid query): no control renders at any scroll position.
6. Resize across the threshold: visibility matches the new viewport height.
7. On `/browse/movies` and a title detail page: the existing pinned-navigation visibility rule is unchanged.
8. Confirm the control does not cover the manage area, does not cause horizontal scrolling, and updates its name when the language changes.

### 4. Preservation

- Catalog, discovery, and search result cards expose no save controls.
- Saved data, storage notice, collection navigation, "Show more", counts, and empty/loading/error/recovery states are unchanged.
- One page-level `h1` per surface; no raw translation keys in either language.

## Automated accessibility

- `vitest-axe` assertions run in the Saved and category a11y suites.
- Automated tools are supportive, not sufficient; complete the keyboard, screen-reader, zoom, and reduced-motion manual checks above.

## Evidence to capture

Screenshots or recordings for:

- Both Saved collections showing the icon membership controls.
- The manage area at mobile and desktop widths in initial and confirmation states.
- Back-to-top on category, valid search, and Saved at the visible threshold.

jsdom cannot prove real fixed positioning, rendered equal widths, actual hit-area dimensions, tooltip placement, touch behavior, or zoom; those require the real-browser checks above.
