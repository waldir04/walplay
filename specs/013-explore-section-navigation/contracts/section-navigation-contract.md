# Contract: Explore Section Navigation

**Feature**: `013-explore-section-navigation`
**Applies to**: Browse landing only (`/browse/movies`, `/browse/tv-shows`)

## Visibility

| Condition | Navigation |
|---|---|
| Capabilities pending | Not rendered |
| Capabilities failed | Not rendered |
| All sections failed / page-level error | Not rendered |
| Fewer than two rendered sections | Not rendered |
| Two or more rendered sections | Rendered |
| Section preview loading | Rendered; item present; target is the loading container |
| Section preview empty | Rendered; item present; target is the empty container |
| Section preview inline error | Rendered; item present; target is the inline error and retry |
| Unsupported section | Omitted entirely |

## Structure

- One `<nav>` landmark with a localized accessible name from `catalog.navigation.label`.
- The landmark is distinct from the primary application navigation.
- One semantic list; one list item per rendered section, in section order.
- One anchor per item with `href="#<section-id>"`.
- Exactly one item exposes the accessible current state; color or position alone is not sufficient.
- No tablist, tab, menu, dialog, or content-switching role.

## Activation

| Step | Required behavior |
|---|---|
| Pointer or keyboard activation | Prevent default anchor navigation |
| Scroll | Move to the section container using `scrollIntoView({ block: 'start' })`; smooth unless reduced motion |
| Offset | The section heading is not obscured; `scroll-margin-top` uses the measured navigation height plus section spacing |
| Focus | Move focus to the section container without scrolling away from the target |
| Address | Unchanged |
| History | No entry added |
| Visibility | No section hidden, replaced, or toggled |
| Missing target | Tolerated; no exception |

## Active tracking

- The current item is the last section whose top is at or above the measured navigation threshold, except at the document end, where the last rendered section is current.
- The current state updates without visible jitter.
- React state is written only when the active id changes.
- No live region announces current-section changes on every scroll frame.
- A pending activation survives intermediate section crossings until settle (`scrollend` or the bounded settle window), and is cancelled by manual wheel, touch, or keyboard scroll input.

## Return to top

| Condition | Control |
|---|---|
| Page at the top | Hidden |
| Page scrolled but navigation not yet pinned | Hidden |
| Page scrolled and navigation pinned | Visible |
| Navigation not rendered (capabilities, all-failed, fewer than two sections) | Hidden |

- One icon-only button with a localized accessible name from `catalog.actions.backToTop`.
- Fixed at the bottom-right, 44 by 44 CSS px, circular, semantic tokens, visible focus.
- Activation scrolls to the top and moves focus to the page heading (`page-heading`).
- Activation never changes the address or history.
- Reduced motion makes the return immediate or non-animated.
- The control never steals focus when it appears.
- The control is rendered on the Browse landing and detail pages wherever the shared section navigation is rendered. It is not rendered on category list pages, Home, Search, Saved, or Settings.

## Items and media type

- Items derive only from the sections rendered for the active media type, in provider order.
- A media-type switch updates items without a page reload.
- After a switch, the current section resets to the first rendered section; no stale item or current state remains.
- If the new type has fewer than two rendered sections, the navigation is hidden.

## Accessibility

- Keyboard reachable in logical order; visible focus indicator; no keyboard trap.
- Each item has at least a 44 by 44 CSS px hit area.
- The page keeps exactly one h1 and a logical heading hierarchy.
- Section containers are labelled regions.
- Initial load does not steal focus.
- The skip link, page-heading focus behavior, route announcements, and document title are unaffected.
- `prefers-reduced-motion: reduce` makes activation immediate or non-animated.

## Responsive and overflow

- The navigation sits below the page header at rest and sticks to the top after the header scrolls away.
- On narrow viewports the item list is a single horizontally scrollable strip with overscroll containment.
- The navigation strip must not cause page-level horizontal scrolling.
- The landing must not scroll horizontally at 360, 768, 1024, or 1440 CSS px or at 200% zoom.
- Long localized labels and enlarged text may wrap or scroll inside the navigation; the measured offset must still keep headings clear.

## Localization

- Item labels reuse `catalog.sections.trending|popular|topRated`.
- Landmark name uses `catalog.navigation.label`.
- English and Spanish are required; no raw keys and no untranslated fallback.

## Preservation

- The page header, Movies/TV switch, section presence and order, previews, `See all` links, loading/empty/error/stale states, retry, provider attribution, and card behavior are unchanged.
- No route, filter, query parameter, data, provider call, backend, storage, recommendation, or personalization change.
- Detail page navigation behavior is unchanged.
