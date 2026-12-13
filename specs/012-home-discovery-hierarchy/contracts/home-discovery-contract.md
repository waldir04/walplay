# Contract: Home Discovery Region

**Feature**: `012-home-discovery-hierarchy` | **Type**: UI composition, state, accessibility, and flag contract

This contract defines the observable Home discovery behavior after Feature 012. It supersedes only
the Home composition/order and explanation mechanism of Feature 009 `contracts/area.md` while
recommendations are enabled. The recommendation capability, data, requests, storage, provider, and
truthfulness rules remain governed by Feature 009.

## 1. Composition

When `recommendationsEnabled` is true:

```text
HomePage
├── compact page header
│   ├── h1 (home.title)
│   └── p (app.tagline)
└── RecommendationRegion (one labelled <section>)
    ├── section header
    │   ├── h2: visible "Popular now"; accessible name "Popular now, {{mediaType}}"
    │   ├── circular information control (CircleIconControl + InfoIcon)
    │   ├── "See all" link (ready and stale only)
    │   ├── media-scope control (labelled group of two toggle buttons)
    │   └── provider-popularity basis sub-label (ready only)
    ├── loading: accessible loading label + skeleton + lower "Browse the catalog" link
    ├── ready/stale: card grid (semantic list) + lower "Browse the catalog" link
    │                + ProviderAttribution
    ├── empty: empty panel with Browse + Search (no lower link)
    ├── error: error panel with Retry + Browse (no lower link)
    └── polite live region (existing announcements)
```

When `recommendationsEnabled` is false:

```text
HomePage
├── compact page header (h1 + tagline)
└── existing "Start browsing" section (h2, description, "Browse the catalog" link)
```

Rules:

- The recommendation region MUST render immediately after the page header with no other content
  block between them.
- When enabled, the standalone "Start browsing" card MUST NOT render above the region.
- When enabled, no "Discover" wrapper heading, description, or equivalent introductory block renders.
- When enabled, Home renders exactly one content `h2` while the explanation dialog is closed. That
  `h2` belongs to the recommendation region.
- When disabled, the region renders nothing and makes no request; the full "Start browsing" card
  remains and opens the catalog.
- The page keeps exactly one `h1` and the existing tagline in both branches.

## 2. Heading and region contract

- The region is a `<section>` with `aria-labelledby` pointing at its `h2`.
- The `h2` visible text is exactly "Popular now" (localized); its accessible name is
  "Popular now, {{mediaType}}" (localized) and includes the active media type in loading, ready,
  stale, empty, and error states.
- There is no `h3` section heading and no second content `h2`.
- The region exposes `aria-busy="true"` while loading or retrying, as today.
- The card collection remains a semantic list with its existing accessible label.

## 3. Media-scope contract

- The Movies / TV shows control is a labelled group of two toggle buttons with `aria-pressed`.
- Each button's accessible name includes the media type it selects.
- Each button provides a 44×44 CSS px target, keyboard operation, and a visible focus indicator.
- The control is placed in the section header and remains component state only; it is not a route,
  stored preference, or new destination.
- Changing the scope does not move focus away from the activated control.
- While the explanation dialog is open, the control is part of the inert background and is not
  operable.

## 4. Explanation contract

- Exactly one circular information control is present adjacent to the `h2` in every state.
- Activating it opens a modal dialog with an accessible name and description.
- The dialog contains the complete existing explanation: provider-popularity basis, saved titles not
  used, no AI or machine learning and no separate visitor profile, guest scope, local-storage
  retention and loss, and the available controls. Copy is not shortened, reworded, or removed.
- The complete explanation is not permanently visible on Home when the dialog is closed.
- Opening the dialog moves focus into it. The dialog contains focus while open, supports Escape and
  an explicit close control, keeps the background inert and non-scrolling, contains its own scrolling,
  and restores focus to the information control when it closes.
- The dialog reuses the shared `Dialog` primitive (ADR-0009). No second disclosure mechanism is
  introduced, and no other surface is restructured.

## 5. Catalog entry contract

| State | Header "See all" | Lower "Browse the catalog" | Existing actions |
|---|---|---|---|
| loading | absent | present, opens `/browse` | none |
| ready (fresh) | present, opens the active scope's popular category | present, opens `/browse` | none |
| ready (stale) | present, opens the active scope's popular category | present, opens `/browse` | none |
| empty | absent | absent | Browse + Search |
| error | absent | absent | Retry + Browse |

- The header link uses the existing `categoryPath(mediaScope, 'popular')` addresses
  (`/browse/movies/popular` or `/browse/tv-shows/popular`).
- The lower link uses the existing `/browse` destination.
- No route, filter, or destination is added.
- The lower link is not duplicated in empty or error states.
- Both links are keyboard reachable with visible focus and an adequate target size.

## 6. Preserved behavior

- Provider attribution, the provider-popularity basis label, provider order, and the cap of up to 12
  cards remain.
- The stale label and last-updated time, the distinct empty and error states, the retry behavior, the
  disabled-while-retrying state, and the existing announcements remain.
- Already-saved titles continue to be excluded locally; the media scope continues to refetch.
- No personalized language, match score, quality claim, availability claim, "Watch now", "Play", or
  outbound provider destination is introduced.
- No new route, filter, storage, backend behavior, or provider call is introduced.

## 7. Accessibility and responsiveness

- The information control, scope buttons, header link, cards, lower catalog link, and state actions
  are keyboard reachable in logical order with visible focus.
- Cards remain a semantic list.
- Home does not scroll horizontally at 360, 768, 1024, or 1440 CSS px width, or at 200% zoom; the
  section header wraps without overflow.
- Initial page load does not steal focus.
- Motion is limited to existing 150 ms transitions and respects `prefers-reduced-motion`.

## 8. Localization

- The information control, dialog title, dialog description, close label, header link, and lower link
  are fully localized in English and Spanish with no raw translation keys and no English fallback in
  Spanish.
- The complete explanation body remains localized through the existing keys.

## 9. Supersession boundaries

- Superseded for Home while recommendations are enabled: Feature 009 area composition rules, area
  explanation mechanism, T018 details/summary, T022 Home placement, and the standalone-card
  placement obligation in Feature 002 T056/FR-074 and the Feature 001 Home contract.
- Not superseded: Feature 009 media-scope semantics, data/provider/state contracts, FR-060/FR-127
  reachability, Feature 001 one-`h1` and localization, and Feature 002 catalog routes.
