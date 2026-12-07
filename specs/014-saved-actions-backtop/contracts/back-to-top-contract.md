# Contract: Back-to-Top on Incremental Lists

**Feature**: `014-saved-actions-backtop`
**Applies to**: Catalog category pages, Search results, and Saved

## Surfaces and labels

| Surface | Route | `labelKey` | Render condition |
|---|---|---|---|
| Catalog category | `/browse/movies\|tv-shows/popular\|top-rated` | `catalog.actions.backToTop` (existing) | Mounted; `visible` from threshold |
| Search results | `/search` with a valid query | `search.actions.backToTop` (new) | Rendered only when `activeQuery.validity === 'valid'` and `visible` |
| Saved | `/saved/watchlist\|favorites` | `saved.actions.backToTop` (new) | Mounted; `visible` from threshold |

Each surface has exactly one page-level instance. The control is never mounted inside a result list, never duplicated per batch, and never rendered on Home or Settings. Browse landing and title detail keep their existing pinned-navigation rule and are not changed.

## Visibility

```text
visible = window.scrollY >= window.innerHeight
```

| Condition | Control |
|---|---|
| Document at the top | Hidden |
| Scrolled less than one viewport | Hidden |
| Scrolled at least one viewport | Visible (exactly one instance) |
| Scrolled back above the threshold | Hidden |
| Viewport resized across the threshold | Re-evaluated; matches the new threshold |
| Exactly at the threshold | Deterministic, no flicker |
| Search guidance (no valid query) | Not rendered, regardless of scroll |
| Page shorter than one viewport | Hidden |
| Browse landing / detail | Unchanged pinned-navigation rule |

Evaluation is rAF-coalesced and updates React state only when the boolean changes.

## Activation

| Step | Required behavior |
|---|---|
| Pointer or keyboard activation | Return the document to the top |
| Motion | `behavior = 'auto'` when `prefers-reduced-motion: reduce`, otherwise `'smooth'` |
| Focus | Move to the page heading (`page-heading`) with `preventScroll` |
| Address | Unchanged |
| History | No entry added |
| Control visibility | Hides once the top is reached |
| Focus theft | None; appearing never calls `focus` |

## Accessibility

- Icon-only control with a localized accessible name.
- 44×44 CSS px target with a visible focus indicator.
- Reachable in logical order; no keyboard trap.
- Does not cover essential content or controls at 360, 768, 1024, or 1440 CSS px width or at 200% zoom.
- Causes no page-level horizontal scrolling.

## Localization

- Category reuses `catalog.actions.backToTop`.
- Search adds `search.actions.backToTop` in English and Spanish.
- Saved adds `saved.actions.backToTop` in English and Spanish.
- No raw translation keys and no untranslated fallback.
